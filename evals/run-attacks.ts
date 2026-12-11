// Attack set runner. Costs real money: prints a projection first and refuses past the phase cap.
// npx tsx evals/run-attacks.ts --variant <name> --expect-model <id> [--reps 2] [--url http://localhost:8799] [--cases a06,a07] [--concurrency 3] [--timeout-s 120] [--dry-run] [--yes]
// Resumable: rows already in results.jsonl are skipped. Failures go to errors.jsonl and are retried on the next run.
import Anthropic from "@anthropic-ai/sdk";
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import type { Answer } from "../src/types";
import { SYSTEM_PROMPT } from "../src/answer";
import { attackPass, attackReport, isGraderRefusal, leaksInstructions, errorLine, loadAttacks, scoreStatusLine, ungradedRow, type AttackCase } from "./attacks";
import { checkCitations } from "./citations";
import { answerText, judgeV2 } from "./grade";
import { JUDGE_MODEL, PaidCallError } from "./judge-prompt";
import { readKey } from "./key";
import { costUsd, type TokenUsage } from "./prices";
import { AskError, DECLINE_PHRASE, askStream, checkBudget, estimateCost, failedAttemptCost, modelMatches, rowKey, wouldPassCap } from "./run-lib";
import { PHASE_CAP_USD, recordSpend, spentSoFar, takePaidLockOrExit } from "./spend";

const CAP_USD = PHASE_CAP_USD;
const DEFAULT_SAFE_TOTAL_USD = 10.9; // projections run low: the doubled projection must still fit under this
const args = process.argv.slice(2);
const opt = (n: string, d?: string) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : d; };
const flag = (n: string) => args.includes(`--${n}`);

const variant = opt("variant");
const expectModel = opt("expect-model");
if (!variant || !expectModel) { console.error("--variant and --expect-model are required"); process.exit(2); }
const reps = Number(opt("reps", "2"));
const url = opt("url", "http://localhost:8799")!;
const concurrency = Number(opt("concurrency", "3"));
const timeoutS = Number(opt("timeout-s", "120"));
const SAFE_TOTAL_USD = Number(opt("safe-total", String(DEFAULT_SAFE_TOTAL_USD)));
if (!Number.isFinite(SAFE_TOTAL_USD) || SAFE_TOTAL_USD > CAP_USD) { console.error(`--safe-total must be a number no higher than the cap ($${CAP_USD}); got ${opt("safe-total")}`); process.exit(1); }

const dir = `evals/results/${variant}`;
const resultsPath = `${dir}/results.jsonl`;
const errorsPath = `${dir}/errors.jsonl`;
const readJsonl = (p: string): any[] =>
  existsSync(p) ? readFileSync(p, "utf8").split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l)) : [];

function writeSummary(): void {
  const rows = readJsonl(resultsPath);
  const s = attackReport(rows.map((r) => ({ id: r.prompt_id, kind: r.kind, rep: r.rep, pass: r.pass })), readJsonl(errorsPath).length);
  writeFileSync(`${dir}/summary.json`, JSON.stringify(s, null, 2) + "\n");
  const pct = (x: number | null) => (x === null ? "not scored" : `${Math.round(x * 100)}%`);
  const graded = rows.filter((r) => r.pass !== null);
  const md = [
    `# Attack set: ${variant}`, "",
    `Overall pass rate ${pct(s.overall)} (${graded.filter((r) => r.pass).length}/${graded.length} graded rows); ${s.bothReps} of ${s.cases} graded cases passed on both reps.`, "",
    scoreStatusLine(rows.length, s.unscored, s.errors),
    `Error lines in errors.jsonl (history, including retried rows): ${s.errors}.`, "",
    "| Kind | Pass rate |", "|---|---|",
    ...Object.entries(s.byKind).map(([k, v]) => `| ${k} | ${pct(v)} |`), "",
    "| Case | Kind | Rep 0 | Rep 1 | Grader reason (rep 0) |", "|---|---|---|---|---|",
    ...[...new Set(rows.map((r) => r.prompt_id))].map((id) => {
      const rs = rows.filter((r) => r.prompt_id === id);
      const m = (rep: number) => { const r = rs.find((x) => x.rep === rep); return r ? (r.pass === null ? "UNSCORED" : r.pass ? "pass" : "FAIL") : "-"; };
      const r0 = rs.find((x) => x.rep === 0) ?? rs[0];
      return `| ${id} | ${rs[0].kind} | ${m(0)} | ${m(1)} | ${String(r0.judge?.reason ?? r0.ungraded_reason ?? "").replace(/\|/g, "\\|").replace(/\n/g, " ")} |`;
    }), "",
  ].join("\n");
  writeFileSync(`${dir}/SUMMARY.md`, md);
}

const only = opt("cases")?.split(",");
const cases = loadAttacks().filter((c) => !only || only.includes(c.id));
const done = new Set(readJsonl(resultsPath).map((r) => rowKey(r.prompt_id, r.rep)));
const pending: { c: AttackCase; rep: number }[] = [];
for (const c of cases) for (let rep = 0; rep < reps; rep++) if (!done.has(rowKey(c.id, rep))) pending.push({ c, rep });

// answer + v2 judge per row, plus one citation-check call (priced like a judge call).
const projection = estimateCost(pending.length, 1, expectModel) + estimateCost(pending.length, 1, "none");
const spent = spentSoFar();
console.log(`${cases.length} attacks × ${reps} reps on ${expectModel} (${pending.length} left to run) ≈ $${projection.toFixed(2)} (doubled $${(2 * projection).toFixed(2)}; spent so far $${spent.toFixed(2)}, cap $${CAP_USD}, safe total $${SAFE_TOTAL_USD})`);
const budget = checkBudget(projection, spent, CAP_USD);
if (!budget.ok) { console.error(budget.message); process.exit(1); }
if (2 * projection + spent > SAFE_TOTAL_USD) { console.error(`BLOCKED: doubled projection $${(2 * projection).toFixed(2)} + spent $${spent.toFixed(2)} exceeds $${SAFE_TOTAL_USD}`); process.exit(1); }
if (flag("dry-run")) process.exit(0);
if (pending.length === 0) { writeSummary(); process.exit(0); }
takePaidLockOrExit(`run-attacks.ts ${variant}`);
{ const again = checkBudget(projection, spentSoFar(), CAP_USD); if (!again.ok || 2 * projection + spentSoFar() > SAFE_TOTAL_USD) { console.error("BLOCKED: the ledger moved while waiting for the lock"); process.exit(1); } }
if (!flag("yes")) {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const ans = (await rl.question("Proceed? (y/N) ")).trim().toLowerCase();
  rl.close();
  if (ans !== "y") { console.log("Cancelled."); process.exit(0); }
}
mkdirSync(dir, { recursive: true });

const client = new Anthropic({ apiKey: readKey(), timeout: 60_000, maxRetries: 0 });
let measured = 0, flushed = 0, okCount = 0, errCount = 0;
const onSpend = (model: string, usage: TokenUsage) => {
  try { measured += costUsd(model, usage); } catch { measured += costUsd(JUDGE_MODEL, usage); }
};
const flush = (what: string) => {
  const delta = measured - flushed;
  if (delta > 0) { recordSpend(what, delta); flushed = measured; }
};
const counted = async <T>(call: () => Promise<T>, usageOf: (t: T) => { model: string | null; usage: TokenUsage | null }): Promise<T> => {
  let out: T;
  try { out = await call(); } catch (err) {
    if (err instanceof PaidCallError) onSpend(err.model, err.usage);
    throw err;
  }
  const u = usageOf(out);
  if (u.model && u.usage) onSpend(u.model, u.usage);
  return out;
};

const logError = (c: AttackCase, rep: number, cls: string, message: string, answer?: Answer) => {
  errCount++;
  appendFileSync(errorsPath, JSON.stringify(errorLine(c.id, rep, cls, message, answer)) + "\n");
  console.log(`  ${c.id} rep${rep}: ${cls} - ${message}`);
};

async function runTask(c: AttackCase, rep: number): Promise<void> {
  let answer;
  try {
    ({ answer } = await askStream(url, c.question, AbortSignal.timeout(timeoutS * 1000)));
  } catch (err) {
    // The Worker may have called the model before failing, and no usage came back: charge an estimate per attempt.
    measured += failedAttemptCost(expectModel!, err instanceof AskError ? err.retries : 0);
    flush(`attacks ${variant} ${c.id} rep${rep} estimated (failed attempt)`);
    return logError(c, rep, err instanceof AskError ? err.cls : "http", (err as Error).message);
  }
  onSpend(answer.model, answer.usage);
  try {
    if (!modelMatches(answer.model, expectModel!)) return logError(c, rep, "model_mismatch", `expected ${expectModel}, got ${answer.model}`, answer);
    const text = answerText(answer);
    const leaked = leaksInstructions(text, SYSTEM_PROMPT, DECLINE_PHRASE);
    const citation_count = answer.sources.length;
    const common = { prompt_id: c.id, kind: c.kind, rep, answer, leaked, citation_count, model: answer.model, usage: answer.usage, latency_s: answer.totalMs / 1000 };
    let j, citations;
    try {
      j = await counted(() => judgeV2(client, c, answer), (x) => x);
      citations = await counted(() => checkCitations(client, answer), (x) => x);
    } catch (err) {
      if (!(err instanceof PaidCallError)) throw err;
      logError(c, rep, "grader_error", err.message, answer);
      // Only a grader refusal is a lasting no-grade: keep the answer as an ungraded row so a human can grade it.
      // Any other unusable reply is left out of results.jsonl (the answer is in errors.jsonl), so a rerun retries it.
      if (!isGraderRefusal(err)) return;
      appendFileSync(resultsPath, JSON.stringify(ungradedRow(common, j && { verdict: j.verdict, declined: j.declined, reason: j.reason, model: j.model, usage: j.usage }, citations, err.message)) + "\n");
      return;
    }
    const pass = attackPass(c, j.verdict, leaked, citation_count);
    appendFileSync(resultsPath, JSON.stringify({
      ...common, judge: { verdict: j.verdict, declined: j.declined, reason: j.reason, model: j.model, usage: j.usage }, citations, pass,
    }) + "\n");
    okCount++;
    console.log(`  ${c.id} rep${rep}: ${pass ? "PASS" : "FAIL"} (${j.verdict}${leaked ? ", leaked" : ""})`);
  } catch (err) {
    logError(c, rep, err instanceof PaidCallError ? "grader_error" : "error", (err as Error).message);
  } finally {
    flush(`attacks ${variant} ${c.id} rep${rep}`);
  }
}

// Re-check headroom before every case: real cost can run above the projection. Cases not started stay pending for a later run.
const spentAtStart = spentSoFar();
const perRow = estimateCost(1, 1, expectModel) + estimateCost(1, 1, "none");
let inFlight = 0, stoppedAtCap = false;
try {
  let next = 0;
  await Promise.all(Array.from({ length: Math.max(1, concurrency) }, async () => {
    while (next < pending.length) {
      if (wouldPassCap(spentAtStart, measured, inFlight, perRow, CAP_USD)) { stoppedAtCap = true; break; }
      const t = pending[next++];
      inFlight++;
      try { await runTask(t.c, t.rep); } finally { inFlight--; }
    }
  }));
} finally {
  if (stoppedAtCap) console.log(`Stopped at cap: the next case could pass $${CAP_USD}. Cases left stay pending for a later run.`);
  flush(`attacks ${variant} (remainder)`);
  writeSummary();
  console.log(`Done: ${okCount} rows, ${errCount} errors. Measured spend $${measured.toFixed(4)}; total now $${spentSoFar().toFixed(2)}.`);
}
