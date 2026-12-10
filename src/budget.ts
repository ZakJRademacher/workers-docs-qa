// Spending ledger: a daily cap (UTC day) and a per-visitor rolling-hour limit. Pure logic, no Cloudflare imports.
export type Refusal = "visitor_limit" | "daily_cap";

export interface BudgetState {
  day: string; // UTC date, YYYY-MM-DD
  spentUsd: number;
  open: Record<string, { usd: number; at: number }>;
  visitors: Record<string, number[]>;
}

/** Daily cap in dollars: plain digits with an optional decimal part. Anything else (missing, blank, hex, exponent, negative) throws, so the budget fails closed. */
export function parseCapUsd(raw: string | undefined): number {
  if (raw === undefined || !/^\d+(\.\d+)?$/.test(raw)) throw new Error("DAILY_CAP_USD is not a plain non-negative number");
  const n = Number(raw);
  if (!Number.isFinite(n)) throw new Error("DAILY_CAP_USD is invalid");
  return n;
}

/** Per-visitor hourly limit: plain digits only, and a safe integer. Anything else throws. */
export function parseHourlyLimit(raw: string | undefined): number {
  if (raw === undefined || !/^\d+$/.test(raw)) throw new Error("VISITOR_HOURLY_LIMIT is not a plain non-negative integer");
  const n = Number(raw);
  if (!Number.isSafeInteger(n)) throw new Error("VISITOR_HOURLY_LIMIT is too large");
  return n;
}

const HOUR_MS = 3_600_000;
const STALE_MS = 600_000;
const EPSILON = 1e-9;

function checkUsd(usd: number): void {
  if (!Number.isFinite(usd) || usd < 0) throw new Error(`invalid amount: ${usd}`);
}

export class BudgetCore {
  constructor(
    private state: BudgetState,
    private opts: { capUsd: number; hourlyLimit: number },
  ) {
    if (!Number.isFinite(opts.capUsd) || opts.capUsd < 0) throw new Error("invalid cap");
    if (!Number.isFinite(opts.hourlyLimit) || opts.hourlyLimit < 0) throw new Error("invalid hourly limit");
  }

  /** Rolls the day, moves stale open reservations into spent, drops old visitor timestamps. */
  private tidy(now: number): void {
    const s = this.state;
    const day = new Date(now).toISOString().slice(0, 10);
    if (s.day !== day) {
      // New day: yesterday's spend resets; open reservations carry over so spend is never lost.
      s.day = day;
      s.spentUsd = 0;
    }
    for (const [id, r] of Object.entries(s.open)) {
      if (now - r.at > STALE_MS) {
        s.spentUsd += r.usd;
        delete s.open[id];
      }
    }
    for (const [key, times] of Object.entries(s.visitors)) {
      const kept = times.filter((t) => t > now - HOUR_MS);
      if (kept.length) s.visitors[key] = kept;
      else delete s.visitors[key];
    }
  }

  private openTotal(): number {
    return Object.values(this.state.open).reduce((a, r) => a + r.usd, 0);
  }

  reserve(now: number, visitorKey: string, usd: number): { ok: true; id: string } | { ok: false; reason: Refusal } {
    checkUsd(usd);
    this.tidy(now);
    const s = this.state;
    if ((s.visitors[visitorKey]?.length ?? 0) >= this.opts.hourlyLimit) return { ok: false, reason: "visitor_limit" };
    if (s.spentUsd + this.openTotal() + usd > this.opts.capUsd + EPSILON) return { ok: false, reason: "daily_cap" };
    const id = crypto.randomUUID();
    s.open[id] = { usd, at: now };
    (s.visitors[visitorKey] ??= []).push(now);
    return { ok: true, id };
  }

  settle(now: number, id: string, actualUsd: number): void {
    checkUsd(actualUsd);
    this.tidy(now);
    delete this.state.open[id];
    this.state.spentUsd += actualUsd;
  }

  spentToday(now: number): number {
    this.tidy(now);
    return this.state.spentUsd;
  }
}
