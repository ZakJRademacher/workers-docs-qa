// Re-grade a saved run with grader v2 and the citation checker. Costs real money (projection shown first).
// npx tsx evals/regrade.ts <variant> [--concurrency 3] [--dry-run] [--yes]
// Reads results.jsonl (never rewritten), appends grades-v2.jsonl, logs failures to regrade-errors.jsonl. Rerun to resume.
import Anthropic from "@anthropic-ai/sdk";
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { loadCases } from "./cases";
import { readKey } from "./key";
import { JUDGE_MODEL } from "./judge-prompt";
import { costUsd, type TokenUsage } from "./prices";
import { checkBudget, rowKey, wouldPassCap } from "./run-lib";
import { pendingRows, regradeRow, estimateRegradeCost } from "./regrade-lib";
import { PHASE_CAP_USD, recordSpend, spentSoFar, takePaidLockOrExit } from "./spend";
import type { ResultRow, V2Row } from "./types";

const CAP_USD = PHASE_CAP_USD;
const args = process.argv.slice(2);
const variant = args.find((a) => !a.startsWith("--") && args[args.indexOf(a) - 1] !== "--concurrency");
const ci = args.indexOf("--concurrency");
const concurrency = ci >= 0 ? Number(args[ci + 1]) : 3;
const flag = (n: string) => args.includes(`--${n}`);
if (!variant) { console.error("usage: npx tsx evals/regrade.ts <variant> [--concurrency 3] [--dry-run] [--yes]"); process.exit(2); }

const dir = `evals/results/${variant}`;
const readJsonl = (p: string): any[] =>
  existsSync(p) ? readFileSync(p, "utf8").split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l)) : [];
const rows: ResultRow[] = readJsonl(`${dir}/results.jsonl`);
if (!rows.length) { console.error(`no rows in ${dir}/results.jsonl`); process.exit(1); }
const done = new Set((readJsonl(`${dir}/grades-v2.jsonl`) as V2Row[]).map((r) => rowKey(r.prompt_id, r.rep)));
const pending = pendingRows(rows, done);
const cases = new Map(loadCases().map((c) => [c.id, c]));

const projection = estimateRegradeCost(pending.length);
const spent = spentSoFar();
console.log(`${variant}: ${rows.length} rows, ${pending.length} left to re-grade \u2248 $${projection.toFixed(2)} (spent so far $${spent.toFixed(2)}, phase cap $${CAP_USD})`);
const budget = checkBudget(projection, spent, CAP_USD);
if (!budget.ok) { console.error(budget.message); process.exit(1); }
if (flag("dry-run") || pending.length === 0) process.exit(0);
takePaidLockOrExit(`regrade.ts ${variant}`);
{ const again = checkBudget(projection, spentSoFar(), CAP_USD); if (!again.ok) { console.error(again.message); process.exit(1); } }
if (!flag("yes")) {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const ans = (await rl.question("Proceed? (y/N) ")).trim().toLowerCase();
  rl.close();
  if (ans !== "y") { console.log("Cancelled."); process.exit(0); }
}

// No in-client retries: a retry after a lost reply is a second bill the ledger never sees; failed rows are retried on the next run.
const client = new Anthropic({ apiKey: readKey(), timeout: 60_000, maxRetries: 0 });
let measured = 0, flushed = 0, okCount = 0, errCount = 0;

// Add each paid call's cost the moment it returns. An unknown model is priced at the grader's rate rather than dropped.
const onSpend = (model: string, usage: TokenUsage) => {
  try { measured += costUsd(model, usage); } catch { measured += costUsd(JUDGE_MODEL, usage); }
};
// Write the spend since the last flush to the ledger. Called after every row, so a kill loses at most in-flight calls.
const flush = (what: string) => {
  const delta = measured - flushed;
  if (delta > 0) { recordSpend(what, delta); flushed = measured; }
};

async function one(r: ResultRow): Promise<void> {
  const c = cases.get(r.prompt_id);
  try {
    if (!c) throw new Error(`no case ${r.prompt_id}`);
    const v = await regradeRow(client, c, r, onSpend);
    appendFileSync(`${dir}/grades-v2.jsonl`, JSON.stringify(v) + "\n");
    okCount++;
    console.log(`  ${r.prompt_id} rep${r.rep}: ${v.judge.verdict}`);
  } catch (err) {
    errCount++;
    appendFileSync(`${dir}/regrade-errors.jsonl`, JSON.stringify({ prompt_id: r.prompt_id, rep: r.rep, message: (err as Error).message }) + "\n");
    console.log(`  ${r.prompt_id} rep${r.rep}: error - ${(err as Error).message}`);
  } finally {
    flush(`regrade ${variant} v2 ${r.prompt_id} rep${r.rep}`);
  }
}

// Re-check headroom before every row: real cost can run above the projection. Rows not started stay pending for a later run.
const spentAtStart = spentSoFar();
const perRow = estimateRegradeCost(1);
let inFlight = 0, stoppedAtCap = false;
try {
  let next = 0;
  await Promise.all(Array.from({ length: Math.max(1, concurrency) }, async () => {
    while (next < pending.length) {
      if (wouldPassCap(spentAtStart, measured, inFlight, perRow, CAP_USD)) { stoppedAtCap = true; break; }
      const r = pending[next++];
      inFlight++;
      try { await one(r); } finally { inFlight--; }
    }
  }));
} finally {
  if (stoppedAtCap) console.log(`Stopped at cap: the next row could pass $${CAP_USD}. Rows left stay pending for a later run.`);
  flush(`regrade ${variant} v2 (remainder)`);
  console.log(`Done: ${okCount} rows, ${errCount} errors. Measured spend $${measured.toFixed(4)}; total now $${spentSoFar().toFixed(2)}.`);
}
