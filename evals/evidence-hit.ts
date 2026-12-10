// npx tsx evals/evidence-hit.ts <variant>...  -> share of answerable rows where a retrieved chunk contains one of the case's supporting quotes.
import { readFileSync } from "node:fs";
import { loadCases } from "./cases";
import { evidenceHit, factCoverage } from "./evidence";
const chunks = readFileSync("data/chunks.jsonl", "utf8").split("\n").filter(Boolean).map(l => JSON.parse(l) as { id: string; url: string; text: string });
const cases = new Map(loadCases().map(c => [c.id, c]));
for (const v of process.argv.slice(2)) {
  const rows = readFileSync(`evals/results/${v}/results.jsonl`, "utf8").split("\n").filter(Boolean).map(l => JSON.parse(l));
  let n = 0, hit = 0, all = 0, noIds = false; const miss: string[] = [], allMiss: string[] = [];
  for (const r of rows) {
    const c = cases.get(r.prompt_id)!;
    const got = r.answer.retrieved as { id?: string; url: string }[];
    if (got.some(x => x.id === undefined)) noIds = true;
    const h = evidenceHit(c, got, chunks);
    if (h === null) continue;
    n++; if (h) hit++; else miss.push(`${r.prompt_id}.${r.rep}`);
    const f = factCoverage(c, got, chunks)!;
    if (f.checkable > 0 && f.covered === f.checkable) all++; else allMiss.push(`${r.prompt_id}.${r.rep}`);
  }
  console.log(`${v}: evidence chunk retrieved ${hit}/${n} = ${Math.round(100 * hit / n)}%  misses: ${miss.join(" ")}`);
  if (noIds) console.log(`${v}: (URL matching: rows have no chunk ids)`);
  console.log(`${v}: all facts covered ${all}/${n} = ${Math.round(100 * all / n)}%  misses: ${allMiss.join(" ")}`);
}
