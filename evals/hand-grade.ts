// npx tsx evals/hand-grade.ts <variant>  -> writes evals/results/<variant>/HAND-GRADE.md (blind: no judge verdicts).
// Refuses to overwrite a sheet that already has grades in it.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { loadCases } from "./cases";
import { parseHandGrade, renderHandGrade } from "./hand-grade-lib";

const variant = process.argv[2];
if (!variant) { console.error("usage: npx tsx evals/hand-grade.ts <variant>"); process.exit(2); }
const dir = `evals/results/${variant}`;
const out = `${dir}/HAND-GRADE.md`;
if (existsSync(out) && parseHandGrade(readFileSync(out, "utf8")).size > 0) {
  console.error(`${out} already has grades; not overwriting`);
  process.exit(1);
}
const rows = readFileSync(`${dir}/results.jsonl`, "utf8").split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l));
writeFileSync(out, renderHandGrade(variant, loadCases(), rows));
console.log(`wrote ${out}`);
