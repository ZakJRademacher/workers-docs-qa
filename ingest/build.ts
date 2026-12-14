// Rebuild a copy of the docs passages. npx tsx ingest/build.ts [--repo .cache/cloudflare-docs] [--commit <sha>] [--out data]
// Without --commit it rebuilds the live copy (the commit in data/manifest.json). To move to newer docs, use ingest/refresh.ts.
import { resolve } from "node:path";
import { loadManifest } from "../evals/corpus";
import { buildDocs, checkoutDocs } from "./build-lib";

function arg(name: string, fallback: () => string): string {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback();
}

const repo = resolve(arg("repo", () => ".cache/cloudflare-docs"));
const commit = checkoutDocs(repo, arg("commit", () => loadManifest("data").commit));
const m = buildDocs(repo, resolve(arg("out", () => "data")), commit);
console.log(`${m.pages} pages, ${m.chunks} chunks, longest ${m.longestChunk}, skipped ${m.drafts} drafts`);
