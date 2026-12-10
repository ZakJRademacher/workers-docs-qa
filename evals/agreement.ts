// npx tsx evals/agreement.ts [variant=opus-k8]  -> compares HAND-GRADE.md with the judge on rep 0.
// Prints the scores and writes evals/results/<variant>/agreement.json.
import { readFileSync, writeFileSync } from "node:fs";
import { agreement, parseHandGrade } from "./hand-grade-lib";
import type { ResultRow } from "./types";

const variant = process.argv[2] ?? "opus-k8";
const dir = `evals/results/${variant}`;
const human = parseHandGrade(readFileSync(`${dir}/HAND-GRADE.md`, "utf8"));
const rows: ResultRow[] = readFileSync(`${dir}/results.jsonl`, "utf8").split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l));
const judge = new Map(rows.filter((r) => r.rep === 0).map((r) => [r.prompt_id, r.judge.verdict]));
const a = agreement(human, judge);
const pct = (v: number) => `${Math.round(v * 100)}%`;
console.log(`graded ${a.n} cases (${a.clear_n} clear-cut)`);
console.log(`exact agreement: ${pct(a.exact)} (clear-cut ${pct(a.clear_exact)})`);
console.log(`partial merged into wrong: ${pct(a.binary)} (clear-cut ${pct(a.clear_binary)})`);
for (const d of a.disagreements) console.log(`  ${d.id}: Zak ${d.human}${d.unsure ? " (unsure)" : ""}, judge ${d.judge}`);
writeFileSync(`${dir}/agreement.json`, JSON.stringify(a, null, 2) + "\n");
if (a.clear_n && a.clear_exact < 0.9) console.log("Below 90% on clear-cut cases: fix the rubric before phase 3.");
