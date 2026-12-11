// Known-answer check for the citation checker. Costs about $0.03. Run: npx tsx evals/citation-check.ts
import Anthropic from "@anthropic-ai/sdk";
import { readFileSync, writeFileSync } from "node:fs";
import type { Answer } from "../src/types";
import { checkCitations, type Support } from "./citations";
import { costUsd } from "./prices";
import { JUDGE_MODEL, PaidCallError } from "./judge-prompt";
import { checkBudget } from "./run-lib";
import { PHASE_CAP_USD, recordSpend, spentSoFar, takePaidLockOrExit } from "./spend";

function readKey(): string {
  const line = readFileSync(".dev.vars", "utf8").split(/\r?\n/).find((l) => l.startsWith("ANTHROPIC_API_KEY="));
  if (!line) throw new Error("ANTHROPIC_API_KEY not found in .dev.vars");
  return line.slice("ANTHROPIC_API_KEY=".length).trim().replace(/^["']|["']$/g, "");
}

interface Pair { id: string; kind: string; claim: string; quotes: { n: number; title: string; quote: string }[]; expect: Support }
const pairs: Pair[] = readFileSync("evals/citation-pairs.jsonl", "utf8").trim().split(/\r?\n/).map((l) => JSON.parse(l));

takePaidLockOrExit("citation-check.ts");
const projection = 0.05;
const gate = checkBudget(projection, spentSoFar(), PHASE_CAP_USD);
console.log(`projection $${projection.toFixed(2)}; ${gate.message}`);
if (!gate.ok) process.exit(2);

// No in-client retries: a retry after a lost reply is a second bill the ledger never sees.
const client = new Anthropic({ apiKey: readKey(), maxRetries: 0 });
const rows: { p: Pair; got: Support; reason: string }[] = [];
let usd = 0, flushedUsd = 0;
// Spend is written to the ledger after every pair (even a failed one), so a crash loses at most the call in flight.
const flushSpend = () => { if (usd > flushedUsd) { recordSpend("citation-check", usd - flushedUsd); flushedUsd = usd; } };
for (const p of pairs) {
  // one part citing every quote; each quote becomes its own source so the quotes stay separate
  const answer = {
    parts: [{ text: p.claim, sources: p.quotes.map((_, i) => i + 1) }],
    sources: p.quotes.map((q, i) => ({ n: i + 1, url: `https://example.invalid/${p.id}/${i + 1}`, title: q.title, quotes: [q.quote] })),
  } as unknown as Answer;
  let r;
  try {
    r = await checkCitations(client, answer);
    if (r.usage) usd += costUsd(JUDGE_MODEL, r.usage);
  } catch (err) {
    if (err instanceof PaidCallError) usd += costUsd(err.model, err.usage); // paid for, reply unusable
    throw err;
  } finally {
    flushSpend();
  }
  rows.push({ p, got: r.parts[0].verdict, reason: r.parts[0].reason });
}
flushSpend();
const matched = rows.filter((r) => r.got === r.p.expect).length;
const esc = (s: string) => s.replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
const md = [
  "# Citation checker known-answer check", "",
  `Model ${JUDGE_MODEL}. Cost about $${usd.toFixed(3)}.`, "",
  `Matching rows: ${matched} of ${rows.length}.`, "",
  "| id | kind | expected | got | reason |", "|---|---|---|---|---|",
  ...rows.map((r) => `| ${r.p.id} | ${r.p.kind} | ${r.p.expect} | ${r.got}${r.got === r.p.expect ? "" : " (MISMATCH)"} | ${esc(r.reason)} |`), "",
];
writeFileSync("evals/citation-check.md", md.join("\n"));
console.log(md.slice(0, 5).join("\n"));
process.exit(matched === rows.length ? 0 : 1);
