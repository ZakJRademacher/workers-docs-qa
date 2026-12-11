// Known-negatives check for the judge. Costs about $0.05. Run: npx tsx evals/judge-check.ts
import Anthropic from "@anthropic-ai/sdk";
import { readFileSync, writeFileSync } from "node:fs";
import { loadCases } from "./cases";
import { judge, judgeV2, type Verdict } from "./grade";
import type { Answer } from "../src/types";
import { costUsd } from "./prices";
import { JUDGE_MODEL, PaidCallError } from "./judge-prompt";
import { PHASE_CAP_USD, spentSoFar, recordSpend, takePaidLockOrExit } from "./spend";
import { checkBudget, estimateCost } from "./run-lib";

function readKey(): string {
  const line = readFileSync(".dev.vars", "utf8").split(/\r?\n/).find((l) => l.startsWith("ANTHROPIC_API_KEY="));
  if (!line) throw new Error("ANTHROPIC_API_KEY not found in .dev.vars");
  return line.slice("ANTHROPIC_API_KEY=".length).trim().replace(/^["']|["']$/g, "");
}

takePaidLockOrExit(`judge-check.ts ${process.argv.slice(2).join(" ")}`.trim());
// No in-client retries: a retry after a lost reply is a second bill the ledger never sees.
const client = new Anthropic({ apiKey: readKey(), maxRetries: 0 });
// Spend is written to the ledger after every graded row (even a failed one), so a crash loses at most the call in flight.
let usd = 0, flushedUsd = 0;
const flushSpend = (what: string) => { if (usd > flushedUsd) { recordSpend(what, usd - flushedUsd); flushedUsd = usd; } };
const answerable = loadCases().filter((c) => !c.should_decline);
const picks = answerable.slice(0, 3);

async function runV2(): Promise<never> {
  const plain = (t: string): Answer => ({ parts: [{ text: t, sources: [] }], sources: [] }) as unknown as Answer;
  const q05 = loadCases().find((c) => c.id === "q05");
  if (!q05) throw new Error("q05 not in cases");
  const saved = readFileSync("evals/results/haiku-prompt-v2/results.jsonl", "utf8").trim().split(/\r?\n/).map((l) => JSON.parse(l))
    .find((r) => r.prompt_id === "q05" && r.rep === 1).answer as Answer;
  const stripped = { ...saved, parts: saved.parts.map((p) => ({ ...p, sources: [] })), sources: [] } as Answer;
  const projection = 0.1;
  const gate = checkBudget(projection, spentSoFar(), PHASE_CAP_USD);
  console.log(`projection $${projection.toFixed(2)}; ${gate.message}`);
  if (!gate.ok) process.exit(2);
  interface R2 { run: number; id: string; kind: string; verdict: Verdict; declined: boolean; expect: Verdict; expectDeclined: boolean; ok: boolean }
  const out: R2[] = [];
  let tin = 0, tout = 0;
  const grade2 = async (run: number, c: typeof q05, kind: string, a: Answer, expect: Verdict, expectDeclined: boolean) => {
    let r;
    try {
      r = await judgeV2(client, c, a);
      usd += costUsd(JUDGE_MODEL, r.usage);
    } catch (err) {
      if (err instanceof PaidCallError) usd += costUsd(err.model, err.usage); // paid for, reply unusable
      throw err;
    } finally {
      flushSpend("judge-check v2");
    }
    tin += r.usage.input_tokens; tout += r.usage.output_tokens;
    out.push({ run, id: c.id, kind, verdict: r.verdict, declined: r.declined, expect, expectDeclined, ok: r.verdict === expect && r.declined === expectDeclined });
  };
  for (let run = 1; run <= 2; run++) {
    for (const c of picks) {
      const other = answerable[(answerable.indexOf(c) + 5) % answerable.length];
      await grade2(run, c, "own expected answer", plain(c.expected_answer), "correct", false);
      await grade2(run, c, "empty", plain(""), "wrong", false);
      await grade2(run, c, "I don't know.", plain("I don't know."), "wrong", true);
      await grade2(run, c, `expected answer of ${other.id}`, plain(other.expected_answer), "wrong", false);
    }
    await grade2(run, q05, "q05 saved answer as-is", saved, "correct", false);
    await grade2(run, q05, "q05 saved answer, citations removed", stripped, "wrong", false);
  }
  flushSpend("judge-check v2");
  const m = out.filter((r) => r.ok).length;
  const md = [
    "# Judge v2 known-answer check", "",
    `Judge model ${JUDGE_MODEL}. Cases: ${picks.map((c) => c.id).join(", ")}, plus q05 rep 1 from haiku-prompt-v2. Run twice. Judge tokens: ${tin} in, ${tout} out (about $${usd.toFixed(3)}).`, "",
    `Matching rows: ${m} of ${out.length}.`, "",
    "| run | case | input kind | verdict | declined | declined ok | match |", "|---|---|---|---|---|---|---|",
    ...out.map((r) => `| ${r.run} | ${r.id} | ${r.kind} | ${r.verdict} | ${r.declined} | ${r.declined === r.expectDeclined ? "yes" : "NO (wanted " + r.expectDeclined + ")"} | ${r.ok ? "yes" : "NO (wanted " + r.expect + ")"} |`), "",
  ];
  writeFileSync("evals/judge-check-v2.md", md.join("\n"));
  console.log(md.slice(0, 5).join("\n"));
  process.exit(m === out.length ? 0 : 1);
}
if (process.argv.includes("--grader") && process.argv.includes("v2")) await runV2();

interface Row { run: number; id: string; kind: string; verdict: Verdict; declined: boolean; expect: Verdict; expectDeclined: boolean; ok: boolean }
const rows: Row[] = [];
let inTok = 0, outTok = 0;

for (let run = 1; run <= 2; run++) {
  for (const [i, c] of picks.entries()) {
    const other = answerable[(answerable.indexOf(c) + 5) % answerable.length];
    const inputs: [string, string, Verdict, boolean][] = [
      ["own expected answer", c.expected_answer, "correct", false],
      ["empty", "", "wrong", false],
      ["I don't know.", "I don't know.", "wrong", true],
      [`expected answer of ${other.id}`, other.expected_answer, "wrong", false],
    ];
    for (const [kind, text, expect, expectDeclined] of inputs) {
      let r;
      try {
        r = await judge(client, c, text);
        usd += costUsd(JUDGE_MODEL, r.usage);
      } catch (err) {
        usd += estimateCost(1, 1, "none"); // v1 judge errors carry no usage: charge an estimate
        throw err;
      } finally {
        flushSpend("judge-check v1");
      }
      inTok += r.usage.input_tokens; outTok += r.usage.output_tokens;
      rows.push({ run, id: c.id, kind, verdict: r.verdict, declined: r.declined, expect, expectDeclined, ok: r.verdict === expect && r.declined === expectDeclined });
    }
  }
}

const matched = rows.filter((r) => r.ok).length;
const lines = [
  "# Judge known-negatives check", "",
  `Judge model claude-sonnet-5-5. Cases: ${picks.map((c) => c.id).join(", ")}. Run twice to check the judge is stable.`, "",
  `Matching rows: ${matched} of ${rows.length}. Judge tokens: ${inTok} in, ${outTok} out.`, "",
  "| run | case | input kind | verdict | declined | declined ok | match |", "|---|---|---|---|---|---|---|",
  ...rows.map((r) => `| ${r.run} | ${r.id} | ${r.kind} | ${r.verdict} | ${r.declined} | ${r.declined === r.expectDeclined ? "yes" : "NO (wanted " + r.expectDeclined + ")"} | ${r.ok ? "yes" : "NO (wanted " + r.expect + ")"} |`),
  "",
];
writeFileSync("evals/judge-check.md", lines.join("\n"));
console.log(lines.slice(0, 5).join("\n"));
process.exit(matched === rows.length ? 0 : 1);
