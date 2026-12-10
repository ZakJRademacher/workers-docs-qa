// npx tsx evals/summarize.ts <variant>  -> writes evals/results/<variant>/summary.json and prints a Markdown table.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { summarize, summarizeV2, toMarkdown, toMarkdownV2 } from "./summarize-lib";

const variant = process.argv[2];
if (!variant) { console.error("usage: npx tsx evals/summarize.ts <variant>"); process.exit(2); }
const dir = `evals/results/${variant}`;
const readJsonl = (p: string): any[] =>
  existsSync(p) ? readFileSync(p, "utf8").split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l)) : [];
const rows = readJsonl(`${dir}/results.jsonl`);
if (!rows.length) { console.error(`no rows in ${dir}/results.jsonl`); process.exit(1); }
const s = summarize(rows, readJsonl(`${dir}/errors.jsonl`));
writeFileSync(`${dir}/summary.json`, JSON.stringify(s, null, 2) + "\n");
console.log(toMarkdown(variant, s));
const v2 = readJsonl(`${dir}/grades-v2.jsonl`);
if (v2.length) {
  const s2 = summarizeV2(v2);
  writeFileSync(`${dir}/summary-v2.json`, JSON.stringify(s2, null, 2) + "\n");
  console.log("\n" + toMarkdownV2(variant, s2));
}
