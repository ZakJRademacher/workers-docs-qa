import { readFileSync } from "node:fs";

function arg(name: string, def: string): string {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : def;
}
const file = arg("file", "data/chunks.jsonl");
const url = arg("url", "http://localhost:8787/admin/ingest");
const BATCH = 50;

const chunks = readFileSync(file, "utf8").split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l));
let total = 0;
for (let i = 0; i < chunks.length; i += BATCH) {
  const batch = chunks.slice(i, i + BATCH);
  let done = false;
  for (let attempt = 0; attempt < 3 && !done; attempt++) {
    try {
      const r = await fetch(url, { method: "POST", body: JSON.stringify({ chunks: batch }) });
      if (!r.ok) throw new Error(`HTTP ${r.status}: ${await r.text()}`);
      const j = (await r.json()) as { upserted: number };
      total += j.upserted;
      done = true;
    } catch (e) {
      console.error(`batch ${i / BATCH + 1} attempt ${attempt + 1} failed: ${e}`);
      if (attempt < 2) await new Promise((r) => setTimeout(r, 2000));
    }
  }
  if (!done) { console.error(`giving up at batch ${i / BATCH + 1}; ${total} upserted`); process.exit(1); }
  console.log(`upserted ${total}/${chunks.length}`);
}
console.log(`final count: ${total}`);
