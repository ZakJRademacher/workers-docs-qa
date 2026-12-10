// npx tsx evals/compare.ts <before-variant> <after-variant> [--split dev|holdout|all] [--grader v1|v2]
// Per-case correctness on the cases both runs share, with what got fixed and what got worse. No spend.
import { existsSync, readFileSync } from "node:fs";
import { compareRuns } from "./compare-lib";

const [before, after] = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const i = process.argv.indexOf("--split");
const split = i >= 0 ? process.argv[i + 1] : "all";
if (!before || !after) { console.error("usage: npx tsx evals/compare.ts <before> <after> [--split dev|holdout|all] [--grader v1|v2]"); process.exit(2); }
const gi = process.argv.indexOf("--grader");
const grader = gi >= 0 ? process.argv[gi + 1] : "v1";
if (grader !== "v1" && grader !== "v2") { console.error("--grader must be v1 or v2"); process.exit(2); }
const file = grader === "v2" ? "grades-v2.jsonl" : "results.jsonl";
const load = (v: string): { prompt_id: string; split: string; grade: { correct: number } }[] => {
  const p = `evals/results/${v}/${file}`;
  if (!existsSync(p)) { console.error(`no results for ${v}`); process.exit(1); }
  return readFileSync(p, "utf8").split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l)).filter((r: { split: string }) => split === "all" || r.split === split);
};
const c = compareRuns(load(before), load(after));
const pct = (x: number) => `${Math.round(x * 100)}%`;
const fmt = (d: { id: string; before: number; after: number }) => `${d.id} ${pct(d.before)} -> ${pct(d.after)}`;
console.log(`${before} -> ${after} (${split}, grader ${grader}, ${c.cases.length} shared cases): correct ${pct(c.meanBefore)} -> ${pct(c.meanAfter)}`);
console.log(`fixed (${c.fixed.length}): ${c.fixed.map(fmt).join(", ") || "none"}`);
console.log(`made worse (${c.worse.length}): ${c.worse.map(fmt).join(", ") || "none"}`);
