// npx tsx evals/evidence-hit.ts <variant>...  -> share of answerable rows where a retrieved chunk contains one of the case's supporting quotes.
import { readFileSync } from "node:fs";
import { loadCases } from "./cases";
import { evidenceHit } from "./evidence";
const chunks = readFileSync("data/chunks.jsonl", "utf8").split("\n").filter(Boolean).map(l => JSON.parse(l) as { url: string; text: string });
const cases = new Map(loadCases().map(c => [c.id, c]));
for (const v of process.argv.slice(2)) {
  const rows = readFileSync(`evals/results/${v}/results.jsonl`, "utf8").split("\n").filter(Boolean).map(l => JSON.parse(l));
  let n = 0, hit = 0; const miss: string[] = [];
  for (const r of rows) {
    const h = evidenceHit(cases.get(r.prompt_id)!, (r.answer.retrieved as { url: string }[]).map(x => x.url), chunks);
    if (h === null) continue;
    n++; if (h) hit++; else miss.push(`${r.prompt_id}.${r.rep}`);
  }
  console.log(`${v}: evidence chunk retrieved ${hit}/${n} = ${Math.round(100 * hit / n)}%  misses: ${miss.join(" ")}`);
}
