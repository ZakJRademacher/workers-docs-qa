import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { EMBEDDING_MODEL } from "../src/embed";
import { chunkPage } from "./chunk";
import { flattenMdx } from "./flatten";
import { docPathToUrl } from "./urls";

const MAX_CHARS = 1600;

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p));
    else if (/\.mdx?$/.test(e.name)) out.push(p);
  }
  return out.sort();
}

const DOCS_PATHS = ["src/content/docs/workers", "src/content/partials"];

/** Make the docs clone if it isn't there, and check out `ref`. Returns the full commit. */
export function checkoutDocs(repo: string, ref: string): string {
  const git = (...a: string[]) => execFileSync("git", ["-C", repo, ...a], { encoding: "utf8" }).trim();
  if (!existsSync(repo)) {
    execFileSync("git", ["clone", "--filter=blob:none", "--sparse", "https://github.com/cloudflare/cloudflare-docs", repo], { stdio: "inherit" });
    git("sparse-checkout", "set", ...DOCS_PATHS);
  }
  git("fetch", "--quiet", "origin", "production");
  const commit = git("rev-parse", `${ref}^{commit}`);
  git("checkout", "--quiet", "--detach", commit);
  return commit;
}

/** Split the docs clone at `repo` into passages and write chunks.jsonl and manifest.json to `outDir`. Refuses unless the clone is at `commit` with no local changes. */
export function buildDocs(repo: string, outDir: string, commit: string) {
  const head = execFileSync("git", ["-C", repo, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
  if (head !== commit) throw new Error(`Refusing to run: repo is at ${head}, expected ${commit}`);
  const dirty = execFileSync("git", ["-C", repo, "status", "--porcelain", "--untracked-files=all", "--", ...DOCS_PATHS], { encoding: "utf8" }).trim();
  if (dirty) throw new Error(`Refusing to run: the docs clone has local changes:\n${dirty}`);
  const committed = execFileSync("git", ["-C", repo, "show", "-s", "--format=%ct", commit], { encoding: "utf8" }).trim();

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
    committedAt: new Date(Number(committed) * 1000).toISOString().replace(".000Z", "Z"),
    pages,
    chunks: lines.length,
    maxChars: MAX_CHARS,
    longestChunk: longest,
    embeddingModel: EMBEDDING_MODEL,
    builtAt: new Date().toISOString(),
  };
  writeFileSync(join(outDir, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
  return { ...manifest, drafts };
}
