import type { Answer, RunConfig } from "../src/types";
import type { EvalCase } from "./cases";
import { costUsd } from "./prices";
import { BUDGET_USD } from "./spend";

// ---- SSE parsing (chunk-safe) ----
export interface SseEvent { event: string; data: any }

export class SseParser {
  private buf = "";
  feed(chunk: string): SseEvent[] {
    this.buf += chunk;
    const out: SseEvent[] = [];
    this.buf = this.buf.replace(/\r\n/g, "\n");
    // A trailing lone "\r" may be half of a CRLF; keep it for the next chunk.
    let idx: number;
    while ((idx = this.buf.indexOf("\n\n")) >= 0) {
      const block = this.buf.slice(0, idx);
      this.buf = this.buf.slice(idx + 2);
      let event = "message";
      const data: string[] = [];
      for (const line of block.split("\n")) {
        if (line.startsWith("event:")) event = line.slice(6).trim();
        else if (line.startsWith("data:")) data.push(line.slice(5).replace(/^ /, ""));
      }
      if (data.length) out.push({ event, data: JSON.parse(data.join("\n")) });
    }
    return out;
  }
}

// ---- resume ----
export const rowKey = (id: string, rep: number): string => `${id}:${rep}`;

export interface Task { case: EvalCase; rep: number }

/** Cases in file order, reps 0..R-1, skipping pairs that already have a result row. Pairs only in errors.jsonl are retried. */
export function selectPending(cases: EvalCase[], reps: number, done: Set<string>): Task[] {
  const out: Task[] = [];
  for (const c of cases) for (let rep = 0; rep < reps; rep++) if (!done.has(rowKey(c.id, rep))) out.push({ case: c, rep });
  return out;
}

// ---- run config ----
/** True when an answer's config differs from the run's first one. No first config yet -> false. A missing config on the answer counts as a difference. */
export function configMismatch(first: RunConfig | undefined, got: RunConfig | undefined): boolean {
  if (!first) return false;
  if (!got) return true;
  return first.k !== got.k || first.mode !== got.mode || first.dedupe !== got.dedupe || first.effort !== got.effort || (first.rrfK ?? 60) !== (got.rrfK ?? 60) || first.docs !== got.docs;
}

// ---- cost ----
const ANSWER_IN = 6500, ANSWER_OUT = 700, JUDGE_IN = 1300, JUDGE_OUT = 150;

export function estimateCost(nCases: number, reps: number, model: string): number {
  const perQuestion =
    costUsd(model, { input_tokens: ANSWER_IN, output_tokens: ANSWER_OUT }) +
    costUsd("claude-sonnet-5-5", { input_tokens: JUDGE_IN, output_tokens: JUDGE_OUT });
  return nCases * reps * perQuestion;
}

/** Estimated cost of a failed answer request: the Worker may have called the model on every attempt (retries + 1), and no usage came back. Over-counting is acceptable; under-counting is not. */
export function failedAttemptCost(model: string, retries: number): number {
  return (retries + 1) * costUsd(model, { input_tokens: ANSWER_IN, output_tokens: ANSWER_OUT });
}

export function checkBudget(projection: number, spent: number, cap = BUDGET_USD): { ok: boolean; message: string } {
  const total = projection + spent;
  return total > cap
    ? { ok: false, message: `refusing to start: projection $${projection.toFixed(2)} + spent $${spent.toFixed(2)} = $${total.toFixed(2)} exceeds the $${cap} budget` }
    : { ok: true, message: "within budget" };
}

/** True when starting one more row could take the ledger past the cap: spent at start + measured so far + the rows already in flight + this row, each at its estimate. */
export function wouldPassCap(spentAtStart: number, measured: number, inFlight: number, perRow: number, cap: number): boolean {
  return spentAtStart + measured + (inFlight + 1) * perRow > cap;
}

// ---- model check ----
export function modelMatches(actual: string, expected: string): boolean {
  return actual === expected || new RegExp(`^${expected.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}-\\d{8}$`).test(actual);
}

// ---- network client ----
export type FailClass = "timeout" | "http" | "sse_error";
export class AskError extends Error {
  constructor(public cls: FailClass, message: string, public retries = 0) { super(message); }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Evals run only against local wrangler dev, which passes CF-Connecting-IP through (Cloudflare refuses it in production).
// A fresh test-range address per request keeps the per-visitor burst and hourly limits from throttling the run.
let evalIp = 0;
const nextEvalIp = () => `198.18.${Math.floor(evalIp / 250) % 250}.${(evalIp++ % 250) + 1}`;

/** POST /api/ask and read the SSE stream. Retries 429/5xx up to 3 tries with jittered backoff. The signal bounds the whole call. */
export async function askStream(
  url: string, question: string, signal: AbortSignal,
): Promise<{ answer: Answer; retries: number }> {
  let retries = 0;
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(`${url}/api/ask`, {
        method: "POST", headers: { "content-type": "application/json", "CF-Connecting-IP": nextEvalIp() }, body: JSON.stringify({ question }), signal,
      });
      if (res.status === 429 || res.status >= 500) {
        const body = await res.text();
        if (attempt < 3) { retries++; await sleep(500 * 2 ** (attempt - 1) * (0.5 + Math.random())); continue; }
        throw new AskError("http", `HTTP ${res.status}: ${body.slice(0, 200)}`, retries);
      }
      if (!res.ok) throw new AskError("http", `HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`, retries);
      const parser = new SseParser();
      const dec = new TextDecoder();
      let done: Answer | undefined;
      for await (const chunk of res.body as unknown as AsyncIterable<Uint8Array>) {
        for (const ev of parser.feed(dec.decode(chunk, { stream: true }))) {
          if (ev.event === "error") throw new AskError("sse_error", String(ev.data?.message ?? "error event"), retries);
          if (ev.event === "done") done = ev.data as Answer;
        }
      }
      if (!done) throw new AskError("sse_error", "stream ended without a done event", retries);
      return { answer: done, retries };
    } catch (err) {
      if (err instanceof AskError) throw err;
      if (signal.aborted || (err as Error).name === "AbortError" || (err as Error).name === "TimeoutError")
        throw new AskError("timeout", "per-case time limit reached", retries);
      if (attempt < 3) { retries++; await sleep(500 * 2 ** (attempt - 1) * (0.5 + Math.random())); continue; }
      throw new AskError("http", `network error: ${(err as Error).message}`, retries);
    }
  }
}

// ---- harness-check modes ----
export type SyntheticMode = "oracle" | "null";
export const DECLINE_PHRASE = "The Workers docs I searched don't cover that.";

/** A made-up answer for --oracle (the expected answer, with the expected sources) or --null (nothing). No app call. */
export function syntheticAnswer(c: EvalCase, mode: SyntheticMode): Answer {
  const base = { model: "none", stopReason: "end_turn", usage: { input_tokens: 0, output_tokens: 0 }, firstTokenMs: 0, totalMs: 0, config: { k: 8, mode: "vector" as const, dedupe: false, effort: "low", rrfK: 60 } };
  if (mode === "null") return { parts: [], sources: [], retrieved: [], ...base };
  const text = c.should_decline ? DECLINE_PHRASE : c.expected_answer;
  const sources = c.expected_sources.map((url, i) => ({ n: i + 1, url, title: url, quotes: [] as string[] }));
  return {
    parts: [{ text, sources: sources.map((s) => s.n) }],
    sources,
    retrieved: c.expected_sources.map((url) => ({ id: url, url, title: url })),
    ...base,
  };
}
