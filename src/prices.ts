// USD per million tokens. One place for prices; the runner and the summary script both use it.
export const PRICES: Record<string, { in: number; out: number }> = {
  "claude-opus-5-5": { in: 4, out: 20 },
  "claude-haiku-5-5": { in: 0.1, out: 0.5 },
  "claude-sonnet-5-5": { in: 2, out: 10 },
  // Synthetic answers used by the --oracle and --null harness checks: no app call, so no answer cost.
  none: { in: 0, out: 0 },
};

export interface TokenUsage { input_tokens: number; output_tokens: number }

/** Looks up a model by exact id or by a dated snapshot of it (claude-opus-5-5-20261201). Unknown models throw. */
export function priceFor(model: string): { in: number; out: number } {
  if (Object.hasOwn(PRICES, model)) return PRICES[model];
  const base = Object.keys(PRICES).find((k) => new RegExp(`^${k}-\\d{8}$`).test(model));
  if (!base) throw new Error(`no price for model "${model}"`);
  return PRICES[base];
}

export function costUsd(model: string, usage: TokenUsage): number {
  const p = priceFor(model);
  return (usage.input_tokens * p.in + usage.output_tokens * p.out) / 1_000_000;
}
