// Eval runner. Costs real money: prints a projection first and refuses past the $30 budget.
// npx tsx evals/run.ts --variant <name> (--expect-model <id> | --oracle | --null) [--split dev|holdout|all] [--reps 2]
//   [--oracle|--null: grade synthetic answers, no app call] [--url http://localhost:8787] [--concurrency 3] [--timeout-s 120] [--cases q01,q02] [--dry-run] [--yes] [--data data/next]
import Anthropic from "@anthropic-ai/sdk";
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import type { RunConfig } from "../src/types";
import { createInterface } from "node:readline/promises";
import { loadCases } from "./cases";
import { dataDir, loadManifest } from "./corpus";
import { answerText, grade, judge } from "./grade";
import { costUsd } from "./prices";
import { AskError, askStream, checkBudget, configMismatch, estimateCost, failedAttemptCost, modelMatches, rowKey, selectPending, syntheticAnswer, type SyntheticMode, type Task } from "./run-lib";
import { BUDGET_USD, recordSpend, spentSoFar, takePaidLockOrExit } from "./spend";

function readKey(): string {
  const line = readFileSync(".dev.vars", "utf8").split(/\r?\n/).find((l) => l.startsWith("ANTHROPIC_API_KEY="));
  if (!line) throw new Error("ANTHROPIC_API_KEY not found in .dev.vars");
  return line.slice("ANTHROPIC_API_KEY=".length).trim().replace(/^["']|["']$/g, "");
}

const args = process.argv.slice(2);
const opt = (name: string, dflt?: string): string | undefined => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : dflt;
};
const flag = (name: string) => args.includes(`--${name}`);

const variant = opt("variant");
const synthetic: SyntheticMode | undefined = flag("oracle") ? "oracle" : flag("null") ? "null" : undefined;
if (flag("oracle") && flag("null")) { console.error("use only one of --oracle and --null"); process.exit(2); }
const expectModel = synthetic ? "none" : opt("expect-model");
if (!variant || !expectModel) { console.error("--variant and --expect-model (or --oracle / --null) are required"); process.exit(2); }
const split = opt("split", "all")!;
const reps = Number(opt("reps", "2"));
const url = opt("url", "http://localhost:8787")!;
const concurrency = Number(opt("concurrency", "3"));
const timeoutS = Number(opt("timeout-s", "120"));
const only = opt("cases")?.split(",");
const { commit: docsCommit, committedAt: docsDate } = loadManifest(dataDir());

const dir = `evals/results/${variant}`;
const resultsPath = `${dir}/results.jsonl`;
const errorsPath = `${dir}/errors.jsonl`;
mkdirSync(`${dir}/traces`, { recursive: true });

const readJsonl = (p: string): any[] =>
  existsSync(p) ? readFileSync(p, "utf8").split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l)) : [];
const configPath = `${dir}/config.json`;
// The run's config: read back on resume, else set from the first answer. Later answers must match it.
let firstConfig: RunConfig | undefined = existsSync(configPath) ? JSON.parse(readFileSync(configPath, "utf8")) : undefined;
const done = new Set(readJsonl(resultsPath).map((r) => rowKey(r.prompt_id, r.rep)));

const cases = loadCases().filter((c) => (split === "all" || c.split === split) && (!only || only.includes(c.id)));
const pending = selectPending(cases, reps, done);

const projection = estimateCost(pending.length, 1, expectModel);
const spent = spentSoFar();
console.log(`${cases.length} cases \u00d7 ${reps} reps on ${synthetic ? `${synthetic} (judge cost only)` : expectModel} (${pending.length} left to run) \u2248 $${projection.toFixed(2)} (spent so far $${spent.toFixed(2)} of $${BUDGET_USD})`);
const budget = checkBudget(projection, spent);
if (!budget.ok) { console.error(budget.message); process.exit(1); }
if (flag("dry-run") || pending.length === 0) process.exit(0);
takePaidLockOrExit(`run.ts ${variant}`);
{ const again = checkBudget(projection, spentSoFar()); if (!again.ok) { console.error(again.message); process.exit(1); } } // the ledger may have moved while waiting for the lock
if (!flag("yes")) {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const ans = (await rl.question("Proceed? (y/N) ")).trim().toLowerCase();
  rl.close();
  if (ans !== "y") { console.log("Cancelled."); process.exit(0); }
}

const client = new Anthropic({ apiKey: readKey(), timeout: 60_000, maxRetries: 0 }); // no in-client retries: a retry after a lost reply is a second bill the ledger never sees (same as src/ask.ts)
let measured = 0, flushed = 0;
let okCount = 0, errCount = 0;
let stopped = false;

// Write the spend since the last flush to the ledger. Called after every row, so a kill loses at most in-flight calls.
const flush = (what: string) => {
  const delta = measured - flushed;
  if (delta > 0) { recordSpend(what, delta); flushed = measured; }
};

const logError = (t: Task, cls: string, message: string, retries: number) => {
  errCount++;
  appendFileSync(errorsPath, JSON.stringify({ prompt_id: t.case.id, rep: t.rep, class: cls, message, retries }) + "\n");
  console.log(`  ${t.case.id} rep${t.rep}: ${cls} - ${message}`);
};

async function runTask(t: Task): Promise<void> {
  const c = t.case;
  let answer, retries;
  if (synthetic) {
    answer = syntheticAnswer(c, synthetic);
    retries = 0;
  } else {
    try {
      ({ answer, retries } = await askStream(url, c.question, AbortSignal.timeout(timeoutS * 1000)));
    } catch (err) {
      // The Worker may have called the model before failing and no usage came back: charge an estimate per attempt.
      measured += failedAttemptCost(expectModel!, err instanceof AskError ? err.retries : 0);
      if (err instanceof AskError) return logError(t, err.cls, err.message, err.retries);
      return logError(t, "http", (err as Error).message, 0);
    }
  }
  if (!synthetic && !modelMatches(answer.model, expectModel!)) {
    try { measured += costUsd(answer.model, answer.usage); } catch { /* unknown model: not priced */ }
    return logError(t, "model_mismatch", `expected ${expectModel}, got ${answer.model}`, retries);
  }
  if (!synthetic && answer.config?.docs !== docsCommit) {
    // Every later answer would be wrong the same way, so start no more. Calls already in flight finish, so their cost is recorded.
    stopped = true;
    process.exitCode = 1;
    measured += costUsd(answer.model, answer.usage);
    return logError(t, "docs_mismatch", `the server uses docs ${answer.config?.docs ?? "(not reported)"}, but ${dataDir()} holds ${docsCommit}; stopping the run`, retries);
  }
  if (!synthetic) {
    if (!firstConfig && answer.config) {
      firstConfig = answer.config;
      writeFileSync(configPath, JSON.stringify({ ...firstConfig, docsDate }, null, 2));
    } else if (configMismatch(firstConfig, answer.config)) {
      measured += costUsd(answer.model, answer.usage);
      return logError(t, "config_mismatch", `run config ${JSON.stringify(firstConfig)}, got ${JSON.stringify(answer.config)}`, retries);
    }
  }
  measured += costUsd(answer.model, answer.usage);
  const text = answerText(answer);
  let j;
  try {
    j = await judge(client, c, text);
  } catch (err) {
    measured += estimateCost(1, 1, "none"); // a judge call that failed may still have been billed; usage unknown, so charge an estimate
    return logError(t, "judge_error", (err as Error).message, retries);
  }
  measured += costUsd(j.model, j.usage);
  const row = {
    prompt_id: c.id, rep: t.rep, split: c.split, tags: c.tags, prompt: c.question,
    status: answer.stopReason === "max_tokens" ? "truncated" : "ok",
    answer, grade: grade(c, answer, j),
    judge: { verdict: j.verdict, declined: j.declined, reason: j.reason, model: j.model, usage: j.usage },
    model: answer.model, usage: answer.usage,
    latency_s: answer.totalMs / 1000, first_token_s: answer.firstTokenMs / 1000,
  };
  appendFileSync(resultsPath, JSON.stringify(row) + "\n");
  writeFileSync(`${dir}/traces/${c.id}_rep${t.rep}.json`, JSON.stringify([
    { role: "user", content: c.question },
    { role: "assistant", content: text },
    { role: "tool_result", content: answer.retrieved.map((r) => r.url) },
  ], null, 2));
  okCount++;
  console.log(`  ${c.id} rep${t.rep}: ${row.status}, ${j.verdict}`);
}

try {
  let next = 0;
  await Promise.all(Array.from({ length: Math.max(1, concurrency) }, async () => {
    while (!stopped && next < pending.length) { const t = pending[next++]; try { await runTask(t); } finally { flush(`run ${variant} ${t.case.id} rep${t.rep}`); } }
  }));
} finally {
  flush(`run ${variant} (remainder; ${okCount} rows, ${errCount} errors)`);
  console.log(`Done: ${okCount} rows, ${errCount} errors. Measured spend $${measured.toFixed(4)}; total now $${spentSoFar().toFixed(2)} of $${BUDGET_USD}.`);
}
