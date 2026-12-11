import { closeSync, existsSync, mkdirSync, openSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

export const SPEND_PATH = "evals/results/spend.json";
export const BUDGET_USD = 30;
/** Phase 5a spending limit: $5 on top of the $6.34 already spent, plus a $0.78 top-up on 2026-12-11 to grade the live prompt with grader v2. */
export const PHASE_CAP_USD = 12.12;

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

export const LOCK_PATH = "evals/results/.paid-run.lock";

/** Take the one-paid-run-at-a-time lock (exclusive create). Two runs at once would read the same balance and overwrite each other's ledger writes.
 *  Throws, naming the lock file, if it exists. The lock is removed on exit, Ctrl-C or kill; after a crash, delete it by hand. Returns the release function. */
export function acquirePaidLock(what: string, path = LOCK_PATH): () => void {
  mkdirSync(dirname(path), { recursive: true });
  let fd: number;
  try { fd = openSync(path, "wx"); } catch (err) {
    if ((err as NodeJS.ErrnoException).code !== "EEXIST") throw err;
    let holder = "";
    try { holder = ` Held by: ${readFileSync(path, "utf8").trim()}.`; } catch { /* unreadable: still refuse */ }
    throw new Error(`another paid eval run holds ${path}.${holder} If no run is active (a crash left it behind), delete that file and retry.`);
  }
  writeFileSync(fd, JSON.stringify({ pid: process.pid, command: what, at: new Date().toISOString() }));
  closeSync(fd);
  let released = false;
  const release = () => {
    if (released) return;
    released = true;
    try { unlinkSync(path); } catch { /* already gone */ }
  };
  process.on("exit", release);
  for (const sig of ["SIGINT", "SIGTERM"] as const) process.on(sig, () => { release(); process.exit(130); });
  return release;
}

/** Refuse to start when the lock is held; print the reason and exit. For the paid scripts' entry points. */
export function takePaidLockOrExit(what: string): () => void {
  try { return acquirePaidLock(what); } catch (err) { console.error((err as Error).message); process.exit(1); }
}
