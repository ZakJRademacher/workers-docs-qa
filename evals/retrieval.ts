// Free retrieval-only check: no answer model, no judge, no Anthropic calls. Needs a dev server with DEBUG_RETRIEVE=true.
// npx tsx evals/retrieval.ts --variant <name> [--split dev|holdout|all] [--url http://localhost:8792] [--k <n>] [--mode vector|hybrid] [--dedupe true|false] [--rrf-k <1-200>] [--data data/next]
import { mkdirSync, writeFileSync } from "node:fs";
import { loadCases, pageUrl } from "./cases";
import { assertSameDocs, dataDir, loadChunks, loadManifest } from "./corpus";
import { evidenceHit, factCoverage } from "./evidence";

const args = process.argv.slice(2);
const opt = (name: string, dflt?: string): string | undefined => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : dflt;
};
const variant = opt("variant");
if (!variant) { console.error("--variant is required"); process.exit(2); }
const split = opt("split", "dev")!;
const url = opt("url", "http://localhost:8792")!;
const overrides: Record<string, unknown> = {};
if (opt("k") !== undefined) overrides.k = Number(opt("k"));
if (opt("mode") !== undefined) overrides.mode = opt("mode");
if (opt("rrf-k") !== undefined) overrides.rrfK = Number(opt("rrf-k"));
if (opt("dedupe") !== undefined) overrides.dedupe = opt("dedupe") === "true";

const dir = dataDir();
const chunks = loadChunks(dir);
const docs = loadManifest(dir).commit;
const cases = loadCases().filter((c) => !c.should_decline && (split === "all" || c.split === split));

let config: { docs?: string } | undefined;
const rows: { id: string; retrieval_hit: number; evidence_hit: number; facts_covered: number; facts_checkable: number; all_facts: number; retrieved: { id?: string; url: string }[] }[] = [];
for (const c of cases) {
  const res = await fetch(`${url}/api/retrieve`, {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ question: c.question, ...(Object.keys(overrides).length ? { config: overrides } : {}) }),
  });
  if (!res.ok) { console.error(`${c.id}: HTTP ${res.status} (is the server running with DEBUG_RETRIEVE=true?)`); process.exit(1); }
  const body = (await res.json()) as { config: { docs?: string }; retrieved: { id?: string; url: string }[] };
  assertSameDocs("the server", body.config.docs, dir, docs);
  const got = body.retrieved.map((r) => ({ id: r.id, url: r.url }));
  const urls = got.map((r) => r.url);
  const expected = new Set(c.expected_sources.map(pageUrl));
  const fcov = factCoverage(c, got, chunks) ?? { covered: 0, checkable: 0 };
  rows.push({
    id: c.id,
    retrieval_hit: urls.some((u) => expected.has(pageUrl(u))) ? 1 : 0,
    evidence_hit: evidenceHit(c, got, chunks) ?? 0,
    facts_covered: fcov.covered,
    facts_checkable: fcov.checkable,
    all_facts: fcov.covered === fcov.checkable && fcov.checkable > 0 ? 1 : 0,
    retrieved: got,
  });
  const cfg = JSON.stringify(body.config);
  if (config !== undefined && JSON.stringify(config) !== cfg) { console.error("server config changed mid-run; aborting"); process.exit(1); }
  config = body.config;
}
mkdirSync("evals/results/retrieval", { recursive: true });
writeFileSync(`evals/results/retrieval/${variant}.json`, JSON.stringify({ variant, split, config, cases: rows }, null, 2));
const rate = (f: "retrieval_hit" | "evidence_hit" | "all_facts") => `${rows.filter((r) => r[f]).length}/${rows.length} = ${Math.round((100 * rows.filter((r) => r[f]).length) / rows.length)}%`;
console.log(`${variant} ${JSON.stringify(config)}`);
console.log(`retrieval_hit ${rate("retrieval_hit")}   evidence_hit ${rate("evidence_hit")}`);
console.log(`retrieval misses: ${rows.filter((r) => !r.retrieval_hit).map((r) => r.id).join(" ") || "none"}`);
console.log(`all_facts ${rate("all_facts")}`);
console.log(`evidence misses:  ${rows.filter((r) => !r.evidence_hit).map((r) => r.id).join(" ") || "none"}`);
console.log(`all-facts misses: ${rows.filter((r) => !r.all_facts).map((r) => `${r.id} (${r.facts_covered}/${r.facts_checkable})`).join(" ") || "none"}`);
