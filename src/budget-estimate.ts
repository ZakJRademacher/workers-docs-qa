import { priceFor } from "./prices";

/** Largest retrieved chunk we allow into one request, in UTF-8 bytes. Checked against the real chunk data in test/chunk-size.test.ts. */
export const MAX_CHUNK_BYTES = 16384;
/** Slack for tokens the request body doesn't show (formatting, document wrappers, effort settings). */
export const OVERHEAD_TOKENS = 4000;

/** UTF-8 size of the part of the request that carries text: the system prompt and the messages. */
export function requestBytes(params: { system?: unknown; messages: unknown }): number {
  return new TextEncoder().encode(JSON.stringify({ system: params.system, messages: params.messages })).length;
}

/**
 * An upper bound on the input tokens of a request with `k` retrieved chunks, known before retrieval runs.
 * A token is never shorter than one byte of text, so the byte count of the request text bounds its tokens:
 * the question-and-prompt size, plus k chunks at the largest allowed size. Citation-enabled documents also add
 * some structural tokens that the request JSON does not show; OVERHEAD_TOKENS is there to cover them.
 */
export function boundTokens(baseBytes: number, k: number): number {
  return baseBytes + k * MAX_CHUNK_BYTES + OVERHEAD_TOKENS;
}

/**
 * The most one answer can cost: bounded input tokens plus the full max_tokens out. This is what gets reserved;
 * the real cost is settled afterwards, so a reservation only holds money while the answer is in flight. Unknown models throw.
 */
export function boundUsd(model: string, baseBytes: number, k: number, maxTokens: number): number {
  const p = priceFor(model);
  return (boundTokens(baseBytes, k) * p.in + maxTokens * p.out) / 1_000_000;
}
