import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { chunkPage } from "./chunk";
import { flattenMdx } from "./flatten";
import { docPathToUrl } from "./urls";

const PINNED_COMMIT = "ae1044c99e65fb32bd1c3d7f32dd8aacb1013ced";
const MAX_CHARS = 1600;
const EMBEDDING_MODEL = "@cf/baai/bge-base-en-v1.5";

function arg(name: string, fallback?: string): string {
  const i = process.argv.indexOf(`--${name}`);
  if (i >= 0 && process.argv[i + 1]) return process.argv[i + 1];
  if (fallback !== undefined) return fallback;
  throw new Error(`Missing --${name}`);
}

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p));
    else if (/\.mdx?$/.test(e.name)) out.push(p);
  }
  return out.sort();
}

const repo = resolve(arg("repo"));
const outDir = resolve(arg("out", "data"));

const commit = execFileSync("git", ["-C", repo, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
if (commit !== PINNED_COMMIT) {
  console.error(`Refusing to run: repo is at ${commit}, expected ${PINNED_COMMIT}`);
  process.exit(1);
}

const docsRoot = join(repo, "src", "content", "docs", "workers");
const partialsRoot = join(repo, "src", "content", "partials");
const readPartial = (product: string, file: string): string | null => {
  const p = join(partialsRoot, product, file.endsWith(".mdx") ? file : `${file}.mdx`);
  return existsSync(p) ? readFileSync(p, "utf8") : null;
};

const lines: string[] = [];
let pages = 0;
let drafts = 0;
let longest = 0;
for (const file of walk(docsRoot)) {
  const source = readFileSync(file, "utf8");
  const fm = source.replace(/\r\n?/g, "\n").match(/^---[ \t]*\n([\s\S]*?)\n---/);
  if (fm && /^draft:[ \t]*true[ \t]*$/m.test(fm[1])) {
    drafts++;
    continue;
  }
  const rel = relative(docsRoot, file).split("\\").join("/");
  const { title, body } = flattenMdx(source, readPartial);
  const chunks = chunkPage({ url: docPathToUrl(rel), title, body });
  if (chunks.length === 0) continue;
  pages++;
  for (const c of chunks) {
    longest = Math.max(longest, c.text.length);
    lines.push(JSON.stringify(c));
  }
}

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "chunks.jsonl"), lines.join("\n") + "\n");
const manifest = {
  commit,
  pages,
  chunks: lines.length,
  maxChars: MAX_CHARS,
  longestChunk: longest,
  embeddingModel: EMBEDDING_MODEL,
  builtAt: new Date().toISOString(),
};
writeFileSync(join(outDir, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
console.log(`${pages} pages, ${lines.length} chunks, longest ${longest}, skipped ${drafts} drafts`);
