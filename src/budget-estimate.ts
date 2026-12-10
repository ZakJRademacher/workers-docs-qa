import { priceFor } from "./prices";

/** Deliberate over-estimate of one answer's cost: chars/2 tokens + 2000 overhead in, plus the full max_tokens out. Unknown models throw. */
export function reserveUsd(model: string, params: { system: unknown; messages: unknown; max_tokens: number }): number {
  const p = priceFor(model);
  const inputChars = JSON.stringify({ system: params.system, messages: params.messages }).length;
  const inputTokens = Math.ceil(inputChars / 2) + 2000;
  return (inputTokens * p.in + params.max_tokens * p.out) / 1_000_000;
}
