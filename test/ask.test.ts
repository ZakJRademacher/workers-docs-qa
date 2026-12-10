import { describe, expect, it, vi } from "vitest";
import { handleAsk, parseK } from "../src/ask";
import type { Chunk } from "../src/types";

const chunk: Chunk = { id: "c1", url: "https://x/a/", pageTitle: "Page", headingPath: ["H"], anchor: "h", text: "Ten ms" };
const env: any = { ANTHROPIC_API_KEY: "test", ANSWER_MODEL: "m", ANSWER_EFFORT: "low" };

const req = (body: unknown) =>
  new Request("https://x/api/ask", { method: "POST", body: typeof body === "string" ? body : JSON.stringify(body) });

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
      new Request("https://x/api/ask", { method: "POST", body: JSON.stringify({ question: "q" }), signal: ac.signal }),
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
});
