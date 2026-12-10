import { DurableObject } from "cloudflare:workers";
import { BudgetCore, type BudgetState, type Refusal } from "./budget";

export interface BudgetEnv {
  DAILY_CAP_USD?: string;
  VISITOR_HOURLY_LIMIT?: string;
}

const STATE_KEY = "state";
const SALT_KEY = "salt";

// Strict: anything missing or odd throws, so the budget fails closed.
function parseNonNegative(name: string, raw: string | undefined): number {
  if (raw === undefined || raw.trim() === "") throw new Error(`${name} is not set`);
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 0) throw new Error(`${name} is invalid`);
  return n;
}

const hex = (bytes: Uint8Array) => [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");

export class BudgetDO extends DurableObject<BudgetEnv> {
  private opts() {
    return {
      capUsd: parseNonNegative("DAILY_CAP_USD", this.env.DAILY_CAP_USD),
      hourlyLimit: parseNonNegative("VISITOR_HOURLY_LIMIT", this.env.VISITOR_HOURLY_LIMIT),
    };
  }

  private load(): BudgetState {
    return this.ctx.storage.kv.get<BudgetState>(STATE_KEY) ?? { day: "", spentUsd: 0, open: {}, visitors: {} };
  }

  private salt(): string {
    let salt = this.ctx.storage.kv.get<string>(SALT_KEY);
    if (!salt) {
      salt = hex(crypto.getRandomValues(new Uint8Array(16)));
      this.ctx.storage.kv.put(SALT_KEY, salt);
    }
    return salt;
  }

  async reserve(ip: string, usd: number): Promise<{ ok: true; id: string } | { ok: false; reason: Refusal }> {
    const opts = this.opts();
    const salt = this.salt();
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip + salt));
    const visitorKey = hex(new Uint8Array(digest)).slice(0, 16);
    // No await below: load, reserve and save run as one step, so concurrent calls cannot interleave.
    const state = this.load();
    const result = new BudgetCore(state, opts).reserve(Date.now(), visitorKey, usd);
    this.ctx.storage.kv.put(STATE_KEY, state);
    return result;
  }

  async settle(id: string, actualUsd: number): Promise<void> {
    const opts = this.opts();
    // No await below: see reserve.
    const state = this.load();
    new BudgetCore(state, opts).settle(Date.now(), id, actualUsd);
    this.ctx.storage.kv.put(STATE_KEY, state);
  }
}
