import Anthropic from "@anthropic-ai/sdk";
import { OVERHEAD_TOKENS, boundTokens, boundUsd, requestBytes } from "./budget-estimate";
import { costUsd } from "./prices";
import { buildAnswerParams, effectiveEffort, titleOf, toAnswer } from "./answer";
import { retrieve as defaultRetrieve } from "./retrieve";
import type { Answer, RunConfig } from "./types";
import type { Refusal } from "./budget";
import type { Env } from "./worker";

type StreamAnswer = (params: Anthropic.MessageStreamParams, onText: (t: string) => void, signal: AbortSignal) => Promise<Anthropic.Message>;
export interface AskDeps {
  retrieve?: typeof defaultRetrieve;
  streamAnswer?: StreamAnswer;
  limiter?: { limit(o: { key: string }): Promise<{ success: boolean }> };
  budget?: {
    reserve(ip: string, usd: number): Promise<{ ok: true; id: string } | { ok: false; reason: Refusal }>;
    settle(id: string, usd: number): Promise<void>;
  };
}

const MAX_BODY_CHARS = 4096;
const GENERIC_ERROR = "Something went wrong answering that. Please try again.";
const BURST_MESSAGE = "Too many questions at once. Please wait a minute and try again.";
const REFUSALS: Record<Refusal, string> = {
  visitor_limit: "You've reached 10 questions this hour. Please come back later.",
  daily_cap: "The demo has reached today's spending limit. It resets at midnight UTC. The evaluation results on this page still work.",
};

/** Integer string 0-20 -> that number; anything else -> 8. */
export function parseK(raw: string | undefined): number {
  if (raw === undefined || !/^\d{1,2}$/.test(raw)) return 8;
  const n = Number(raw);
  return n <= 20 ? n : 8;
}

/** Reciprocal-rank-fusion constant: an integer 1-200, otherwise 60. */
export function parseRrfK(raw: string | undefined): number {
  if (raw === undefined || !/^\d{1,3}$/.test(raw)) return 60;
  const n = Number(raw);
  return n >= 1 && n <= 200 ? n : 60;
}

/** The run settings, read from Wrangler vars. Recorded on every answer. */
export function parseConfig(env: Pick<Env, "RETRIEVAL_K" | "RETRIEVAL_MODE" | "RETRIEVAL_DEDUPE" | "RETRIEVAL_RRF_K" | "ANSWER_EFFORT" | "DOCS_COMMIT">): RunConfig {
  return {
    k: parseK(env.RETRIEVAL_K),
    mode: env.RETRIEVAL_MODE === "hybrid" ? "hybrid" : "vector",
    dedupe: env.RETRIEVAL_DEDUPE === "true",
    effort: effectiveEffort(env.ANSWER_EFFORT),
    rrfK: parseRrfK(env.RETRIEVAL_RRF_K),
    ...(env.DOCS_COMMIT ? { docs: env.DOCS_COMMIT } : {}),
  };
}

/** No automatic retries: a retry after a lost response would bill twice under one reservation. */
export function makeAnthropic(apiKey: string): Anthropic {
  return new Anthropic({ apiKey, maxRetries: 0 });
}

function badRequest(error: string): Response {
  return Response.json({ error }, { status: 400 });
}

export async function handleAsk(request: Request, env: Env, deps?: AskDeps, ctx?: { waitUntil(p: Promise<unknown>): void }): Promise<Response> {
  const start = Date.now();
  const ip = request.headers.get("CF-Connecting-IP") ?? "local";

  // Cross-site guard, before anything counts or costs. Browsers send text/plain or untyped POSTs to other
  // sites without a preflight; requiring JSON forces one, and this Worker never grants it. A foreign Origin
  // is refused outright as a second lock. Scripts can still call the API: the visitor and daily limits cover them.
  const type = (request.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
  if (type !== "application/json") return Response.json({ error: "Please send a JSON body with a question." }, { status: 415 });
  const origin = request.headers.get("origin");
  if (origin !== null && origin !== new URL(request.url).origin) return Response.json({ error: "Forbidden" }, { status: 403 });

  // Burst limit first, before the body is read. Fail closed: a broken limiter counts as "no".
  let allowed = false;
  try {
    allowed = (await (deps?.limiter ?? env.ASK_LIMITER).limit({ key: ip })).success;
  } catch (err) {
    console.error(err);
  }
  if (!allowed) return Response.json({ error: BURST_MESSAGE }, { status: 429 });

  const retrieve = deps?.retrieve ?? defaultRetrieve;
  const getBudget = () => deps?.budget ?? env.BUDGET.getByName("global");
  const streamAnswer: StreamAnswer =
    deps?.streamAnswer ??
    ((params, onText, signal) =>
      makeAnthropic(env.ANTHROPIC_API_KEY).messages.stream(params, { signal }).on("text", onText).finalMessage());

  // Cap the body before parsing it: a declared length first, then the text actually read.
  const tooBig = () => Response.json({ error: "Questions are limited to 500 characters." }, { status: 413 });
  const declared = Number(request.headers.get("content-length"));
  if (request.headers.has("content-length") && declared > MAX_BODY_CHARS) return tooBig();
  const text = await request.text();
  if (text.length > MAX_BODY_CHARS) return tooBig();
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return badRequest("Please send a JSON body with a question.");
  }
  const raw = (body as { question?: unknown } | null)?.question;
  if (typeof raw !== "string") return badRequest("Please enter a question.");
  const question = raw.trim();
  if (question.length === 0) return badRequest("Please enter a question.");
  if (question.length > 500) return badRequest("Questions are limited to 500 characters.");

  const { readable, writable } = new TransformStream<Uint8Array, Uint8Array>();
  const writer = writable.getWriter();
  const controller = new AbortController();
  if (request.signal) {
    if (request.signal.aborted) controller.abort();
    else request.signal.addEventListener("abort", () => controller.abort(), { once: true });
  }
  const enc = new TextEncoder();
  const send = (event: string, data: unknown) => {
    const p = writer.write(enc.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
    p.catch(() => controller.abort()); // a failed write means the client is gone
    return p;
  };

  const run = async () => {
    let budget: ReturnType<typeof getBudget> | undefined;
    let reservation: { id: string; usd: number } | undefined;
    let settleAtZero = false;
    let settling: Promise<void> | undefined;
    // Settle exactly once, as soon as the amount is known. The visitor's stream is never waited on.
    const startSettle = (usd: number) => {
      if (settling || !budget || !reservation) return;
      settling = budget.settle(reservation.id, usd).catch((err) => console.error(err));
      ctx?.waitUntil(settling); // survives even if run() is stuck on a slow reader
    };
    try {
      const config = parseConfig(env);
      const model = env.ANSWER_MODEL || "claude-haiku-5-5";
      const effort = env.ANSWER_EFFORT || "low";
      // Reserve an upper bound first: a refused visitor never reaches Workers AI, Vectorize, D1 or Claude.
      const base = buildAnswerParams(question, [], model, effort);
      const baseBytes = requestBytes(base);
      const usd = boundUsd(model, baseBytes, config.k, base.max_tokens); // throws on an unknown model: no price, no call
      budget = getBudget();
      const granted = await budget.reserve(ip, usd);
      if (!granted.ok) {
        await send("error", { message: REFUSALS[granted.reason] });
        return;
      }
      reservation = { id: granted.id, usd };
      settleAtZero = true; // nothing is billed until Claude is called
      const chunks = config.k === 0 ? [] : await retrieve(env, question, config);
      const params = buildAnswerParams(question, chunks, model, effort);
      if (requestBytes(params) + OVERHEAD_TOKENS > boundTokens(baseBytes, config.k)) {
        // A chunk bigger than the bound the reservation assumed: refuse rather than risk costing more than reserved.
        console.error("retrieved chunks exceed the reserved bound");
        startSettle(0);
        await send("error", { message: GENERIC_ERROR });
        return;
      }
      settleAtZero = false;
      let firstTokenAt: number | undefined;
      const pending: Promise<void>[] = [];
      let message: Anthropic.Message;
      try {
        message = await streamAnswer(params, (text) => {
          firstTokenAt ??= Date.now();
          const p = send("delta", { text });
          p.catch(() => {});
          pending.push(p);
        }, controller.signal);
      } catch (err) {
        // Refused by the API (it carries an HTTP status) before any text: nothing was generated or billed. Anything else keeps the whole reservation.
        const refusedEarly = err instanceof Anthropic.APIError && typeof err.status === "number" && firstTokenAt === undefined;
        startSettle(refusedEarly ? 0 : reservation.usd);
        throw err;
      }
      let actual = reservation.usd; // no price for the returned model: keep the whole reservation
      try { actual = costUsd(message.model, message.usage); } catch (err) { console.error(err); }
      startSettle(actual);
      await Promise.all(pending);
      if (message.stop_reason === "refusal") {
        await send("error", { message: "Claude declined to answer this one." });
        return;
      }
      const totalMs = Date.now() - start;
      const answer: Answer = {
        ...toAnswer(message, chunks),
        retrieved: chunks.map((c) => ({ id: c.id, url: c.url, title: titleOf(c) })),
        model: message.model,
        stopReason: message.stop_reason ?? "",
        usage: { input_tokens: message.usage.input_tokens, output_tokens: message.usage.output_tokens },
        firstTokenMs: firstTokenAt === undefined ? totalMs : firstTokenAt - start,
        totalMs,
        config,
      };
      await send("done", answer);
    } catch (err) {
      console.error(err);
      if (reservation) startSettle(settleAtZero ? 0 : reservation.usd); // before the write, which may never finish
      try { await send("error", { message: GENERIC_ERROR }); } catch { /* client gone */ }
    } finally {
      // Anything not settled above (refusal-free early exits, retrieval failure, oversized chunk) settles here.
      if (reservation) startSettle(settleAtZero ? 0 : reservation.usd);
      // Close the stream without making the settle wait on it, then wait for the settle so waitUntil covers it.
      const closing = writer.close().catch(() => { /* already closed */ });
      await settling;
      void closing;
    }
  };
  if (ctx) ctx.waitUntil(run());
  else void run();

  return new Response(readable, {
    headers: { "content-type": "text/event-stream", "cache-control": "no-store" },
  });
}
