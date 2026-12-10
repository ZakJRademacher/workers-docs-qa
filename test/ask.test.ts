import Anthropic from "@anthropic-ai/sdk";
import { describe, expect, it, vi } from "vitest";
import { handleAsk, makeAnthropic, parseK } from "../src/ask";
import { buildAnswerParams } from "../src/answer";
import { boundUsd, requestBytes } from "../src/budget-estimate";
import { costUsd } from "../src/prices";
import type { Chunk } from "../src/types";

const chunk: Chunk = { id: "c1", url: "https://x/a/", pageTitle: "Page", headingPath: ["H"], anchor: "h", text: "Ten ms" };
const okBudget = () => ({ reserve: vi.fn(async () => ({ ok: true as const, id: "r1" })), settle: vi.fn(async () => {}) });
const env: any = {
  ANTHROPIC_API_KEY: "test", ANSWER_MODEL: "claude-haiku-5-5", ANSWER_EFFORT: "low",
  ASK_LIMITER: { limit: async () => ({ success: true }) },
  BUDGET: { getByName: () => okBudget() },
};

const req = (body: unknown) =>
  new Request("https://x/api/ask", { method: "POST", body: typeof body === "string" ? body : JSON.stringify(body), headers: { "content-type": "application/json" } });

function message(over: any = {}): any {
  return {
    model: "claude-test", stop_reason: "end_turn", usage: { input_tokens: 5, output_tokens: 7 },
    content: [{ type: "text", text: "Ten ms", citations: [{ type: "char_location", document_index: 0, cited_text: "Ten ms" }] }],
    ...over,
  };
}

async function events(res: Response) {
  const text = await new Response(res.body).text();
  return text.split("\n\n").filter(Boolean).map((block) => {
    const [e, d] = block.split("\n");
    return { event: e.replace("event: ", ""), data: JSON.parse(d.replace("data: ", "")) };
  });
}

describe("makeAnthropic", () => {
  it("never retries: a retry after a lost response could bill twice under one reservation", () => {
    expect(makeAnthropic("k").maxRetries).toBe(0);
  });
});

describe("parseK", () => {
  it.each([["0", 0], ["8", 8], ["20", 20], ["3", 3], [undefined, 8], ["", 8], ["3.5", 8], ["-1", 8], ["21", 8], ["abc", 8], [" 5", 8]])(
    "parseK(%j) = %s", (raw, k) => expect(parseK(raw as string | undefined)).toBe(k));
});

describe("handleAsk", () => {
  it.each([[{ question: "   " }, "Please enter a question."], [{ question: "x".repeat(501) }, "Questions are limited to 500 characters."],
    [{ question: 5 }, undefined], ["not json", undefined]])("rejects invalid input %#", async (body, msg) => {
    const retrieve = vi.fn();
    const res = await handleAsk(req(body), env, { retrieve, streamAnswer: vi.fn() });
    expect(res.status).toBe(400);
    const j: any = await res.json();
    expect(typeof j.error).toBe("string");
    if (msg) expect(j.error).toBe(msg);
    expect(retrieve).not.toHaveBeenCalled();
  });

  describe("cross-site guard", () => {
    // Browsers send text/plain (and body-without-type) POSTs to other sites without asking first.
    // Requiring JSON forces a preflight, which this Worker never grants, so other sites cannot spend the budget.
    const raw = (headers: Record<string, string>) =>
      new Request("https://x/api/ask", { method: "POST", body: JSON.stringify({ question: "q" }), headers });
    const deps = () => ({ retrieve: vi.fn(async () => [chunk]), streamAnswer: vi.fn(async () => message()),
      limiter: { limit: vi.fn(async () => ({ success: true })) }, budget: okBudget() });

    it.each([[{ "content-type": "text/plain;charset=UTF-8" }], [{}], [{ "content-type": "application/x-www-form-urlencoded" }]])(
      "415 for a non-JSON body %#, before the limiter or any work", async (headers) => {
        const d = deps();
        const res = await handleAsk(raw(headers), env, d);
        expect(res.status).toBe(415);
        expect(await res.json()).toEqual({ error: "Please send a JSON body with a question." });
        expect(d.limiter.limit).not.toHaveBeenCalled();
        expect(d.budget.reserve).not.toHaveBeenCalled();
      });

    it("403 for a POST from another site, before the limiter", async () => {
      const d = deps();
      const res = await handleAsk(raw({ "content-type": "application/json", origin: "https://evil.example" }), env, d);
      expect(res.status).toBe(403);
      expect(d.limiter.limit).not.toHaveBeenCalled();
    });

    it.each([[{ "content-type": "application/json; charset=utf-8", origin: "https://x" }], [{ "content-type": "Application/JSON" }]])(
      "accepts same-site or no-Origin JSON %#", async (headers) => {
        const res = await handleAsk(raw(headers), env, deps());
        expect(res.status).toBe(200);
        expect(res.headers.get("content-type")).toContain("text/event-stream");
      });
  });

  describe("request size cap", () => {
    const TOO_BIG = "Questions are limited to 500 characters.";
    it("413 on a large content-length, before reading, retrieving or reserving", async () => {
      const retrieve = vi.fn();
      const budget = okBudget();
      const r = new Request("https://x/api/ask", { method: "POST", body: JSON.stringify({ question: "q" }), headers: { "content-length": "5000", "content-type": "application/json" } });
      const res = await handleAsk(r, env, { retrieve, streamAnswer: vi.fn(), budget });
      expect(res.status).toBe(413);
      expect(await res.json()).toEqual({ error: TOO_BIG });
      expect(retrieve).not.toHaveBeenCalled();
      expect(budget.reserve).not.toHaveBeenCalled();
    });
    it("413 on a 5,000-character body with no content-length header", async () => {
      const retrieve = vi.fn();
      const budget = okBudget();
      const res = await handleAsk(req({ question: "x".repeat(5000) }), env, { retrieve, streamAnswer: vi.fn(), budget });
      expect(res.status).toBe(413);
      expect(await res.json()).toEqual({ error: TOO_BIG });
      expect(retrieve).not.toHaveBeenCalled();
      expect(budget.reserve).not.toHaveBeenCalled();
    });
  });

  it("streams deltas then done", async () => {
    const res = await handleAsk(req({ question: "How fast?" }), env, {
      retrieve: async () => [chunk],
      streamAnswer: async (_p, onText) => { onText("Ten "); onText("ms"); return message(); },
    });
    expect(res.headers.get("content-type")).toContain("text/event-stream");
    expect(res.headers.get("cache-control")).toBe("no-store");
    const ev = await events(res);
    expect(ev.map((e) => e.event)).toEqual(["delta", "delta", "done"]);
    expect(ev[0].data).toEqual({ text: "Ten " });
    const done = ev[2].data;
    expect(done.model).toBe("claude-test");
    expect(done.stopReason).toBe("end_turn");
    expect(done.usage).toEqual({ input_tokens: 5, output_tokens: 7 });
    expect(done.sources).toHaveLength(1);
    expect(done.firstTokenMs).toBeLessThanOrEqual(done.totalMs);
  });

  it("reports every retrieved chunk, in rank order, in done", async () => {
    const c2: Chunk = { id: "c2", url: "https://x/b/#s", pageTitle: "Other", headingPath: ["A", "B"], anchor: "s", text: "More" };
    const res = await handleAsk(req({ question: "q" }), env, {
      retrieve: async () => [chunk, c2],
      streamAnswer: async () => message(),
    });
    const done = (await events(res)).at(-1)!.data;
    expect(done.retrieved).toEqual([
      { id: "c1", url: "https://x/a/", title: "Page › H" },
      { id: "c2", url: "https://x/b/#s", title: "Other › A › B" },
    ]);
  });

  it("ignores a config field in the request body", async () => {
    const retrieve = vi.fn(async () => [chunk]);
    const res = await handleAsk(req({ question: "q", config: { k: 3, mode: "hybrid", dedupe: true } }), env, { retrieve, streamAnswer: async () => message() });
    expect(retrieve).toHaveBeenCalledWith(expect.anything(), "q", { k: 8, mode: "vector", dedupe: false, effort: "low", rrfK: 60 });
    expect((await events(res)).find((e) => e.event === "done")!.data.config).toEqual({ k: 8, mode: "vector", dedupe: false, effort: "low", rrfK: 60 });
  });
  it("RETRIEVAL_K=0 skips retrieve and sends Claude no documents", async () => {
    const retrieve = vi.fn();
    let params: any;
    const res = await handleAsk(req({ question: "q" }), { ...env, RETRIEVAL_K: "0" }, {
      retrieve,
      streamAnswer: async (p) => { params = p; return message({ content: [{ type: "text", text: "no" }] }); },
    });
    const done = (await events(res)).at(-1)!.data;
    expect(retrieve).not.toHaveBeenCalled();
    expect(done.retrieved).toEqual([]);
    expect(params.messages[0].content).toEqual([{ type: "text", text: "q" }]);
  });

  it.each([["5", 5], ["abc", 8], [undefined, 8]])("RETRIEVAL_K=%s calls retrieve with k=%s", async (raw, k) => {
    const retrieve = vi.fn(async () => [chunk]);
    const res = await handleAsk(req({ question: "q" }), { ...env, RETRIEVAL_K: raw }, { retrieve, streamAnswer: async () => message() });
    await events(res);
    expect(retrieve).toHaveBeenCalledWith(expect.anything(), "q", expect.objectContaining({ k }));
  });

  it("emits error after a throw mid-stream", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const res = await handleAsk(req({ question: "q" }), env, {
      retrieve: async () => [chunk],
      streamAnswer: async (_p, onText) => { onText("Ten "); throw new Error("secret internals"); },
    });
    const ev = await events(res);
    expect(ev.map((e) => e.event)).toEqual(["delta", "error"]);
    expect(ev[1].data.message).toBe("Something went wrong answering that. Please try again.");
    spy.mockRestore();
  });

  it("emits error when retrieve throws", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const res = await handleAsk(req({ question: "q" }), env, {
      retrieve: async () => { throw new Error("vectorize down"); },
      streamAnswer: vi.fn(),
    });
    expect(res.status).toBe(200);
    const ev = await events(res);
    expect(ev.map((e) => e.event)).toEqual(["error"]);
    expect(JSON.stringify(ev)).not.toContain("vectorize");
    spy.mockRestore();
  });

  it("emits error on refusal", async () => {
    const res = await handleAsk(req({ question: "q" }), env, {
      retrieve: async () => [chunk],
      streamAnswer: async () => message({ stop_reason: "refusal" }),
    });
    const ev = await events(res);
    expect(ev.map((e) => e.event)).toEqual(["error"]);
    expect(ev[0].data.message).toBe("Claude declined to answer this one.");
  });

  it("aborts the Claude request when the client disconnects, and still closes", async () => {
    const ac = new AbortController();
    let seen: AbortSignal | undefined;
    const res = await handleAsk(
      new Request("https://x/api/ask", { method: "POST", body: JSON.stringify({ question: "q" }), headers: { "content-type": "application/json" }, signal: ac.signal }),
      env,
      {
        retrieve: async () => [chunk],
        streamAnswer: async (_p, _t, signal) => {
          seen = signal;
          ac.abort();
          await new Promise((r) => setTimeout(r, 0));
          return message();
        },
      },
    );
    await events(res).catch(() => {});
    expect(seen?.aborted).toBe(true);
  });

  it("treats a failed delta write as a disconnect without unhandled rejections", async () => {
    let seen: AbortSignal | undefined;
    const res = await handleAsk(req({ question: "q" }), env, {
      retrieve: async () => [chunk],
      streamAnswer: async (_p, onText, signal) => {
        seen = signal;
        await new Promise((r) => setTimeout(r, 5));
        await res.body!.cancel();
        onText("a");
        onText("b");
        await new Promise((r) => setTimeout(r, 10));
        return message();
      },
    });
    await new Promise((r) => setTimeout(r, 50));
    expect(seen?.aborted).toBe(true);
  });

  describe("cost protection", () => {
    const BURST = "Too many questions at once. Please wait a minute and try again.";
    const VISITOR = "You've reached 10 questions this hour. Please come back later.";
    const CAP = "The demo has reached today's spending limit. It resets at midnight UTC. The evaluation results on this page still work.";
    const reqIp = (body: unknown, ip?: string) =>
      new Request("https://x/api/ask", { method: "POST", body: typeof body === "string" ? body : JSON.stringify(body), headers: ip ? { "CF-Connecting-IP": ip, "content-type": "application/json" } : { "content-type": "application/json" } });

    it("burst limit: 429 with the copy, before reading the body or doing any work", async () => {
      const retrieve = vi.fn();
      const streamAnswer = vi.fn();
      const limiter = { limit: vi.fn(async () => ({ success: false })) };
      const res = await handleAsk(req("not json"), env, { retrieve, streamAnswer, limiter, budget: okBudget() });
      expect(res.status).toBe(429);
      expect(await res.json()).toEqual({ error: BURST });
      expect(retrieve).not.toHaveBeenCalled();
      expect(streamAnswer).not.toHaveBeenCalled();
    });

    it("fails closed when the limiter throws", async () => {
      const streamAnswer = vi.fn();
      const limiter = { limit: async () => { throw new Error("down"); } };
      const res = await handleAsk(req({ question: "q" }), env, { retrieve: async () => [chunk], streamAnswer, limiter, budget: okBudget() });
      expect(res.status).toBe(429);
      expect(streamAnswer).not.toHaveBeenCalled();
    });

    it.each([["daily_cap", CAP], ["visitor_limit", VISITOR]] as const)("budget refusal %s sends the copy and never calls Claude", async (reason, copy) => {
      const streamAnswer = vi.fn();
      const budget = { reserve: vi.fn(async () => ({ ok: false as const, reason })), settle: vi.fn(async () => {}) };
      const res = await handleAsk(req({ question: "q" }), env, { retrieve: async () => [chunk], streamAnswer, budget });
      const ev = await events(res);
      expect(ev).toEqual([{ event: "error", data: { message: copy } }]);
      expect(streamAnswer).not.toHaveBeenCalled();
      expect(budget.settle).not.toHaveBeenCalled();
    });

    it.each(["daily_cap", "visitor_limit"] as const)("a %s refusal never runs retrieval", async (reason) => {
      const retrieve = vi.fn(async () => [chunk]);
      const budget = { reserve: vi.fn(async () => ({ ok: false as const, reason })), settle: vi.fn(async () => {}) };
      await events(await handleAsk(req({ question: "q" }), env, { retrieve, streamAnswer: vi.fn(), budget }));
      expect(retrieve).not.toHaveBeenCalled();
    });

    it("reserves the upper bound computed before retrieval", async () => {
      const budget = okBudget();
      await events(await handleAsk(req({ question: "q" }), { ...env, RETRIEVAL_K: "10" }, { retrieve: async () => [chunk], streamAnswer: async () => message(), budget }));
      const base = buildAnswerParams("q", [], "claude-haiku-5-5", "low");
      const expected = boundUsd("claude-haiku-5-5", requestBytes(base), 10, 4000);
      expect((budget.reserve.mock.calls[0] as unknown as [string, number])[1]).toBeCloseTo(expected, 12);
    });

    it("reserve is called before retrieve", async () => {
      const order: string[] = [];
      const budget = { reserve: vi.fn(async () => { order.push("reserve"); return { ok: true as const, id: "r1" }; }), settle: vi.fn(async () => {}) };
      await events(await handleAsk(req({ question: "q" }), env, { retrieve: async () => { order.push("retrieve"); return [chunk]; }, streamAnswer: async () => message(), budget }));
      expect(order).toEqual(["reserve", "retrieve"]);
    });

    it("an oversized retrieved chunk: generic error, no Claude call, settled once at 0", async () => {
      const spy = vi.spyOn(console, "error").mockImplementation(() => {});
      const streamAnswer = vi.fn();
      const budget = okBudget();
      const big: Chunk = { ...chunk, text: "x".repeat(20_000) };
      const ev = await events(await handleAsk(req({ question: "q" }), { ...env, RETRIEVAL_K: "1" }, { retrieve: async () => [big], streamAnswer, budget }));
      await new Promise((r) => setTimeout(r, 0));
      expect(ev).toEqual([{ event: "error", data: { message: "Something went wrong answering that. Please try again." } }]);
      expect(streamAnswer).not.toHaveBeenCalled();
      expect(budget.settle).toHaveBeenCalledTimes(1);
      expect(budget.settle).toHaveBeenCalledWith("r1", 0);
      spy.mockRestore();
    });

    it("settles at 0 when retrieval fails, since Claude was never called", async () => {
      const spy = vi.spyOn(console, "error").mockImplementation(() => {});
      const budget = okBudget();
      await events(await handleAsk(req({ question: "q" }), env, { retrieve: async () => { throw new Error("down"); }, streamAnswer: vi.fn(), budget }));
      await new Promise((r) => setTimeout(r, 0));
      expect(budget.settle).toHaveBeenCalledTimes(1);
      expect(budget.settle).toHaveBeenCalledWith("r1", 0);
      spy.mockRestore();
    });

    it("settles once with the real cost, using the reserved id", async () => {
      const budget = okBudget();
      const msg = message({ model: "claude-haiku-5-5-20261201" });
      const res = await handleAsk(req({ question: "q" }), env, { retrieve: async () => [chunk], streamAnswer: async () => msg, budget });
      await events(res);
      await new Promise((r) => setTimeout(r, 0)); // settle runs just after the stream closes
      expect(budget.reserve).toHaveBeenCalledTimes(1);
      expect(budget.settle).toHaveBeenCalledTimes(1);
      expect(budget.settle).toHaveBeenCalledWith("r1", costUsd("claude-haiku-5-5-20261201", msg.usage));
    });

    it("settles as soon as the answer resolves, even if the visitor never reads the stream", async () => {
      const budget = okBudget();
      const msg = message({ model: "claude-haiku-5-5" });
      // Nobody reads the response body and 2 MB of deltas back up the stream, so SSE writes and close never finish.
      const res = await handleAsk(req({ question: "q" }), env, {
        retrieve: async () => [chunk],
        streamAnswer: async (_p, onText) => { for (let i = 0; i < 20; i++) onText("y".repeat(100_000)); return msg; },
        budget,
      });
      void res;
      await new Promise((r) => setTimeout(r, 20));
      expect(budget.settle).toHaveBeenCalledTimes(1);
      expect(budget.settle).toHaveBeenCalledWith("r1", costUsd("claude-haiku-5-5", msg.usage));
    });

    it("registers the settle promise with ctx.waitUntil", async () => {
      const waited: Promise<unknown>[] = [];
      const ctx = { waitUntil: (p: Promise<unknown>) => { waited.push(p); } };
      const budget = okBudget();
      await events(await handleAsk(req({ question: "q" }), env, { retrieve: async () => [chunk], streamAnswer: async () => message({ model: "claude-haiku-5-5" }), budget }, ctx));
      expect(waited).toHaveLength(2); // run() and the settle
      await Promise.all(waited);
      expect(budget.settle).toHaveBeenCalledTimes(1);
    });

    describe("API errors that carry a status", () => {
      const apiErr = () => new Anthropic.APIError(529, { error: { message: "overloaded" } }, "overloaded", new Headers());
      const reservedOf = (b: ReturnType<typeof okBudget>) => (b.reserve.mock.calls[0] as unknown as [string, number])[1];
      it("before any text: settles at 0", async () => {
        const spy = vi.spyOn(console, "error").mockImplementation(() => {});
        const budget = okBudget();
        await events(await handleAsk(req({ question: "q" }), env, { retrieve: async () => [chunk], streamAnswer: async () => { throw apiErr(); }, budget }));
        await new Promise((r) => setTimeout(r, 0));
        expect(budget.settle).toHaveBeenCalledTimes(1);
        expect(budget.settle).toHaveBeenCalledWith("r1", 0);
        spy.mockRestore();
      });
      it("after a delta: settles the full reservation", async () => {
        const spy = vi.spyOn(console, "error").mockImplementation(() => {});
        const budget = okBudget();
        await events(await handleAsk(req({ question: "q" }), env, { retrieve: async () => [chunk], streamAnswer: async (_p, onText) => { onText("a"); throw apiErr(); }, budget }));
        await new Promise((r) => setTimeout(r, 0));
        expect(budget.settle).toHaveBeenCalledWith("r1", reservedOf(budget));
        spy.mockRestore();
      });
      it("a plain Error before any text: settles the full reservation", async () => {
        const spy = vi.spyOn(console, "error").mockImplementation(() => {});
        const budget = okBudget();
        await events(await handleAsk(req({ question: "q" }), env, { retrieve: async () => [chunk], streamAnswer: async () => { throw new Error("boom"); }, budget }));
        await new Promise((r) => setTimeout(r, 0));
        expect(budget.settle).toHaveBeenCalledWith("r1", reservedOf(budget));
        spy.mockRestore();
      });
    });

    it("settles with the full reservation when the stream throws, and sends the generic error", async () => {
      const spy = vi.spyOn(console, "error").mockImplementation(() => {});
      const budget = okBudget();
      const res = await handleAsk(req({ question: "q" }), env, {
        retrieve: async () => [chunk], streamAnswer: async () => { throw new Error("boom"); }, budget,
      });
      const ev = await events(res);
      await new Promise((r) => setTimeout(r, 0));
      expect(ev).toEqual([{ event: "error", data: { message: "Something went wrong answering that. Please try again." } }]);
      const reserved = (budget.reserve.mock.calls[0] as unknown as [string, number])[1];
      expect(reserved).toBeGreaterThan(0);
      expect(budget.settle).toHaveBeenCalledTimes(1);
      expect(budget.settle).toHaveBeenCalledWith("r1", reserved);
      spy.mockRestore();
    });

    it("a settle failure is logged and never reaches the visitor", async () => {
      const spy = vi.spyOn(console, "error").mockImplementation(() => {});
      const budget = { reserve: okBudget().reserve, settle: vi.fn(async () => { throw new Error("do down"); }) };
      const res = await handleAsk(req({ question: "q" }), env, {
        retrieve: async () => [chunk], streamAnswer: async () => message({ model: "claude-haiku-5-5" }), budget,
      });
      const ev = await events(res);
      await new Promise((r) => setTimeout(r, 0));
      expect(ev.at(-1)!.event).toBe("done");
      expect(spy).toHaveBeenCalled();
      spy.mockRestore();
    });

    it("an unpriced answer model fails closed: generic error, no reserve, no Claude", async () => {
      const spy = vi.spyOn(console, "error").mockImplementation(() => {});
      const streamAnswer = vi.fn();
      const budget = okBudget();
      const res = await handleAsk(req({ question: "q" }), { ...env, ANSWER_MODEL: "nope" }, { retrieve: async () => [chunk], streamAnswer, budget });
      const ev = await events(res);
      expect(ev.map((e) => e.event)).toEqual(["error"]);
      expect(ev[0].data.message).toBe("Something went wrong answering that. Please try again.");
      expect(budget.reserve).not.toHaveBeenCalled();
      expect(streamAnswer).not.toHaveBeenCalled();
      spy.mockRestore();
    });

    it("a budget error fails closed: generic error, no Claude", async () => {
      const spy = vi.spyOn(console, "error").mockImplementation(() => {});
      const streamAnswer = vi.fn();
      const budget = { reserve: vi.fn(async () => { throw new Error("DO unreachable"); }), settle: vi.fn(async () => {}) };
      const res = await handleAsk(req({ question: "q" }), env, { retrieve: async () => [chunk], streamAnswer, budget });
      const ev = await events(res);
      expect(ev.map((e) => e.event)).toEqual(["error"]);
      expect(streamAnswer).not.toHaveBeenCalled();
      expect(budget.settle).not.toHaveBeenCalled();
      spy.mockRestore();
    });

    it("settles with exactly the reserved amount when the client aborts mid-stream", async () => {
      const spy = vi.spyOn(console, "error").mockImplementation(() => {});
      const ac = new AbortController();
      const budget = okBudget();
      const res = await handleAsk(
        new Request("https://x/api/ask", { method: "POST", body: JSON.stringify({ question: "q" }), headers: { "content-type": "application/json" }, signal: ac.signal }),
        env,
        {
          retrieve: async () => [chunk],
          streamAnswer: (_p, onText, signal) => new Promise((_ok, fail) => {
            onText("Ten ");
            signal.addEventListener("abort", () => fail(new Error("aborted")));
            ac.abort();
          }),
          budget,
        },
      );
      await events(res).catch(() => {});
      await new Promise((r) => setTimeout(r, 10));
      const reserved = (budget.reserve.mock.calls[0] as unknown as [string, number])[1];
      expect(budget.settle).toHaveBeenCalledTimes(1);
      expect(budget.settle).toHaveBeenCalledWith("r1", reserved);
      spy.mockRestore();
    });

    it("the k=0 path also reserves", async () => {
      const budget = okBudget();
      const res = await handleAsk(req({ question: "q" }), { ...env, RETRIEVAL_K: "0" }, { retrieve: vi.fn(), streamAnswer: async () => message(), budget });
      await events(res);
      expect(budget.reserve).toHaveBeenCalledTimes(1);
    });

    it("uses CF-Connecting-IP as the key, or 'local' without it", async () => {
      for (const [ip, key] of [["1.2.3.4", "1.2.3.4"], [undefined, "local"]] as const) {
        const limiter = { limit: vi.fn(async (_o: { key: string }) => ({ success: true })) };
        const budget = okBudget();
        const res = await handleAsk(reqIp({ question: "q" }, ip), env, { retrieve: async () => [chunk], streamAnswer: async () => message(), limiter, budget });
        await events(res);
        expect(limiter.limit).toHaveBeenCalledWith({ key });
        expect((budget.reserve.mock.calls[0] as unknown as [string, number])[0]).toBe(key);
      }
    });

    it("starts the work under ctx.waitUntil when given", async () => {
      const waited: Promise<unknown>[] = [];
      const ctx = { waitUntil: (p: Promise<unknown>) => { waited.push(p); } };
      const res = await handleAsk(req({ question: "q" }), env, { retrieve: async () => [chunk], streamAnswer: async () => message() }, ctx);
      await events(res);
      expect(waited).toHaveLength(2); // run() and its settle
      await Promise.all(waited);
    });
  });
});
