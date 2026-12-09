// npx tsx evals/review.ts <variant>  -> writes evals/results/<variant>/REVIEW.md for a human reviewer.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { loadCases } from "./cases";
import { renderReview } from "./review-lib";
import { summarize } from "./summarize-lib";

const variant = process.argv[2];
if (!variant) { console.error("usage: npx tsx evals/review.ts <variant>"); process.exit(2); }
const dir = `evals/results/${variant}`;
const readJsonl = (p: string): any[] =>
  existsSync(p) ? readFileSync(p, "utf8").split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l)) : [];
const rows = readJsonl(`${dir}/results.jsonl`);
if (!rows.length) { console.error(`no rows in ${dir}/results.jsonl`); process.exit(1); }
writeFileSync(`${dir}/REVIEW.md`, renderReview(variant, loadCases(), rows, summarize(rows, readJsonl(`${dir}/errors.jsonl`))));
console.log(`wrote ${dir}/REVIEW.md`);
