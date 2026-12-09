import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

export const SPEND_PATH = "evals/results/spend.json";
export const BUDGET_USD = 30;

interface SpendFile { total_usd: number; entries: { what: string; usd: number }[] }

function load(path: string): SpendFile {
  return existsSync(path) ? (JSON.parse(readFileSync(path, "utf8")) as SpendFile) : { total_usd: 0, entries: [] };
}

export function spentSoFar(path = SPEND_PATH): number {
  return load(path).total_usd;
}

export function recordSpend(what: string, usd: number, path = SPEND_PATH): void {
  const f = load(path);
  f.entries.push({ what, usd: Math.round(usd * 1e6) / 1e6 });
  f.total_usd = Math.round(f.entries.reduce((s, e) => s + e.usd, 0) * 1e6) / 1e6;
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, JSON.stringify(f, null, 2) + "\n");
}
