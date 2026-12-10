import Anthropic from "@anthropic-ai/sdk";
import { buildAnswerParams, effectiveEffort, titleOf, toAnswer } from "./answer";
import { retrieve as defaultRetrieve } from "./retrieve";
import type { Answer, RunConfig } from "./types";
import type { Env } from "./worker";

type StreamAnswer = (params: Anthropic.MessageStreamParams, onText: (t: string) => void, signal: AbortSignal) => Promise<Anthropic.Message>;
export interface AskDeps { retrieve: typeof defaultRetrieve; streamAnswer: StreamAnswer }

const GENERIC_ERROR = "Something went wrong answering that. Please try again.";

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
export function parseConfig(env: Pick<Env, "RETRIEVAL_K" | "RETRIEVAL_MODE" | "RETRIEVAL_DEDUPE" | "RETRIEVAL_RRF_K" | "ANSWER_EFFORT">): RunConfig {
  return {
    k: parseK(env.RETRIEVAL_K),
    mode: env.RETRIEVAL_MODE === "hybrid" ? "hybrid" : "vector",
    dedupe: env.RETRIEVAL_DEDUPE === "true",
    effort: effectiveEffort(env.ANSWER_EFFORT),
    rrfK: parseRrfK(env.RETRIEVAL_RRF_K),
  };
}

function badRequest(error: string): Response {
  return Response.json({ error }, { status: 400 });
}

export async function handleAsk(request: Request, env: Env, deps?: AskDeps): Promise<Response> {
  const start = Date.now();
  const retrieve = deps?.retrieve ?? defaultRetrieve;
  const streamAnswer: StreamAnswer =
    deps?.streamAnswer ??
    ((params, onText, signal) =>
      new Anthropic({ apiKey: env.ANTHROPIC_API_KEY }).messages.stream(params, { signal }).on("text", onText).finalMessage());

  let body: unknown;
  try {
    body = await request.json();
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
    try {
      const config = parseConfig(env);
      const chunks = config.k === 0 ? [] : await retrieve(env, question, config);
      const params = buildAnswerParams(question, chunks, env.ANSWER_MODEL || "claude-haiku-5-5", env.ANSWER_EFFORT || "low");
      let firstTokenAt: number | undefined;
      const pending: Promise<void>[] = [];
      const message = await streamAnswer(params, (text) => {
        firstTokenAt ??= Date.now();
        const p = send("delta", { text });
        p.catch(() => {});
        pending.push(p);
      }, controller.signal);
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
      try { await send("error", { message: GENERIC_ERROR }); } catch { /* client gone */ }
    } finally {
      try { await writer.close(); } catch { /* already closed */ }
    }
  };
  void run();

  return new Response(readable, {
    headers: { "content-type": "text/event-stream", "cache-control": "no-store" },
  });
}
