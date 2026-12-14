// Move the app to a newer copy of the docs, in steps. Nothing here changes the live app: going live is a commit and a deploy, done by a person.
// npx tsx ingest/refresh.ts prepare [--commit <sha>]     build data/next, compare it with the live copy, check the answer key (local, free)
// npx tsx ingest/refresh.ts stage                        upload data/next to its own new database and index, then read it all back
// npx tsx ingest/refresh.ts promote --variant <run>      after scoring: point the repo's config and pages at the new copy
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { getPlatformProxy } from "wrangler";
import { loadCases } from "../evals/cases";
import { loadChunks, loadManifest } from "../evals/corpus";
import { embed, embeddingInput } from "../src/embed";
import { handleIngest } from "../src/ingest-route";
import type { Env } from "../src/worker";
import { buildDocs } from "./build-lib";
import {
  checkKey, compareStored, diffDocs, nextConfig, promoteBlockers, renderReport, resourceName, setBindings, setDocsVersion, shrinkProblems,
  type Resources, type StoredRow,
} from "./refresh-lib";

const REPO = resolve(".cache/cloudflare-docs");
const LIVE = "data";
const NEXT = "data/next";
const STAGED = `${NEXT}/staged.json`;
const NEXT_CONFIG = "wrangler.next.jsonc";
const BATCH = 50;

const [step, ...args] = process.argv.slice(2);
const opt = (name: string): string | undefined => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const git = (...a: string[]) => execFileSync("git", ["-C", REPO, ...a], { encoding: "utf8" }).trim();
// Run wrangler through node: on Windows, npx is a .cmd file that execFile can't start without a shell.
const wrangler = (...a: string[]) => execFileSync(process.execPath, ["node_modules/wrangler/bin/wrangler.js", ...a], { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] });
const chunksSha = () => createHash("sha256").update(readFileSync(`${NEXT}/chunks.jsonl`)).digest("hex");

function checks() {
  const live = loadManifest(LIVE), next = loadManifest(NEXT);
  const before = loadChunks(LIVE), after = loadChunks(NEXT), cases = loadCases();
  return { live, next, before, after, cases, shrink: shrinkProblems(live, next), key: checkKey(cases, before, after) };
}

function prepare(): void {
  if (!existsSync(REPO)) {
    execFileSync("git", ["clone", "--filter=blob:none", "--sparse", "https://github.com/cloudflare/cloudflare-docs", REPO], { stdio: "inherit" });
    git("sparse-checkout", "set", "src/content/docs/workers", "src/content/partials");
  }
  if (!existsSync(`${LIVE}/chunks.jsonl`)) throw new Error("data/chunks.jsonl is missing; rebuild the live copy first with: npx tsx ingest/build.ts");
  git("fetch", "--quiet", "origin", "production");
  const commit = git("rev-parse", `${opt("commit") ?? "origin/production"}^{commit}`);
  git("checkout", "--quiet", "--detach", commit);
  rmSync(NEXT, { recursive: true, force: true }); // also drops the old staged.json: these passages have not been uploaded
  const m = buildDocs(REPO, NEXT, commit);
  const c = checks();
  const declineQuestions = new Map(c.cases.filter((x) => x.should_decline).map((x) => [x.id, x.question]));
  const report = renderReport({ ...c, diff: diffDocs(c.before, c.after), declineQuestions });
  writeFileSync(`${NEXT}/REPORT.md`, report);
  console.log(`${m.pages} pages, ${m.chunks} passages from ${commit.slice(0, 7)}\n\n${report}\nSaved to ${NEXT}/REPORT.md`);
}

interface D1Info { name: string; uuid: string }

async function stage(): Promise<void> {
  const next = loadManifest(NEXT);
  if (next.commit === loadManifest(LIVE).commit) throw new Error("data/next is the live docs version; nothing to stage");
  const chunks = loadChunks(NEXT);
  const name = resourceName(next.committedAt, next.commit);
  const findDb = () => (JSON.parse(wrangler("d1", "list", "--json")) as D1Info[]).find((d) => d.name === name);
  if (!findDb()) wrangler("d1", "create", name);
  const db = findDb();
  if (!db) throw new Error(`database ${name} was not created`);
  const indexes = JSON.parse(wrangler("vectorize", "list", "--json")) as { name: string }[];
  if (!indexes.some((i) => i.name === name)) wrangler("vectorize", "create", name, "--dimensions", "768", "--metric", "cosine");
  const resources: Resources = { name, databaseId: db.uuid, commit: next.commit };
  writeFileSync(NEXT_CONFIG, nextConfig(readFileSync("wrangler.jsonc", "utf8"), resources));
  wrangler("d1", "migrations", "apply", name, "--remote", "--config", NEXT_CONFIG);

  const proxy = await getPlatformProxy<Env>({ configPath: NEXT_CONFIG, remoteBindings: true, persist: false });
  try {
    const env = { ...proxy.env, INGEST_ENABLED: "true" } as Env;
    for (let i = 0; i < chunks.length; i += BATCH) {
      const body = JSON.stringify({ chunks: chunks.slice(i, i + BATCH) });
      for (let attempt = 1; ; attempt++) {
        try {
          const r = await handleIngest(new Request("http://localhost/admin/ingest", { method: "POST", body }), env);
          if (!r.ok) throw new Error(`HTTP ${r.status}: ${await r.text()}`);
          break;
        } catch (e) {
          if (attempt === 3) throw e;
          console.error(`batch at ${i}, attempt ${attempt} failed, retrying: ${e}`);
          await new Promise((done) => setTimeout(done, 2000 * attempt));
        }
      }
      if ((i / BATCH) % 10 === 0) console.log(`uploaded ${Math.min(i + BATCH, chunks.length)}/${chunks.length}`);
    }
    const problems = compareStored(chunks, await readAll(env.DB));
    problems.push(...(await checkVectors(env, chunks)));
    if (problems.length) throw new Error(`the new copy is wrong:\n- ${problems.join("\n- ")}`);
  } finally {
    await proxy.dispose();
  }
  writeFileSync(STAGED, JSON.stringify({ ...resources, chunksSha: chunksSha(), verifiedAt: new Date().toISOString() }, null, 2) + "\n");
  console.log(`\n${name} holds an exact copy of all ${chunks.length} passages. The live app has not changed.\nScore it against a dev server started with --config ${NEXT_CONFIG}, passing --data ${NEXT} to the eval tools.`);
}

async function readAll(db: Env["DB"]): Promise<StoredRow[]> {
  const out: StoredRow[] = [];
  for (let last = ""; ; ) {
    const { results } = await db.prepare("SELECT id, url, page_title, heading_path, anchor, text FROM chunks WHERE id > ? ORDER BY id LIMIT 500").bind(last).all<StoredRow>();
    if (!results.length) return out;
    out.push(...results);
    last = results[results.length - 1].id;
  }
}

/** Vectorize applies writes a little later, so wait for the count, then check that a spread of passages find themselves. */
async function checkVectors(env: Env, chunks: ReturnType<typeof loadChunks>): Promise<string[]> {
  let count = -1;
  for (let i = 0; i < 60; i++) {
    const info = (await env.VECTORIZE.describe()) as unknown as { vectorCount?: number; vectorsCount?: number };
    count = info.vectorCount ?? info.vectorsCount ?? -1;
    if (count === chunks.length) break;
    if (i % 6 === 0) console.log(`waiting for the search index: ${count}/${chunks.length}`);
    await new Promise((done) => setTimeout(done, 10_000));
  }
  if (count !== chunks.length) return [`the search index holds ${count} vectors, expected ${chunks.length}`];
  const sample = Array.from({ length: 20 }, (_, i) => chunks[Math.floor((i * chunks.length) / 20)]);
  const vectors = await embed(env.AI, sample.map(embeddingInput));
  const text = new Map(chunks.map((c) => [c.id, embeddingInput(c)]));
  const out: string[] = [];
  for (const [i, c] of sample.entries()) {
    const { matches } = await env.VECTORIZE.query(vectors[i], { topK: 5 });
    if (!matches.some((m) => text.get(m.id) === embeddingInput(c))) out.push(`passage ${c.id} does not find itself in the search index`);
  }
  return out;
}

function promote(): void {
  const variant = opt("variant");
  if (!variant) throw new Error("--variant <eval run on the new docs> is required");
  const c = checks();
  const readJson = (p: string) => (existsSync(p) ? JSON.parse(readFileSync(p, "utf8")) : undefined);
  const staged = readJson(STAGED) as (Resources & { chunksSha: string }) | undefined;
  const resultsPath = `evals/results/${variant}/results.jsonl`;
  const rows = existsSync(resultsPath) ? readFileSync(resultsPath, "utf8").split("\n").filter((l) => l.trim()).length : 0;
  const blockers = promoteBlockers({
    commit: c.next.commit, liveCommit: c.live.commit, shrink: c.shrink, key: c.key, staged, chunksSha: chunksSha(),
    runDocs: readJson(`evals/results/${variant}/config.json`)?.docs, runRows: rows, wantRows: c.cases.length * 2,
  });
  if (blockers.length || !staged) throw new Error(`not ready to go live:\n- ${blockers.join("\n- ")}`);
  const reread = c.key.filter((k) => k.status === "reread").map((k) => k.id);
  // Work out every edit before writing any, so a failure can't leave half of them done.
  const edits = [
    ["wrangler.jsonc", setBindings(readFileSync("wrangler.jsonc", "utf8"), staged)],
    ...["README.md", "public/index.html"].map((f) => [f, setDocsVersion(readFileSync(f, "utf8"), c.live, c.next)]),
  ];
  for (const [file, text] of edits) writeFileSync(file, text);
  mkdirSync(LIVE, { recursive: true });
  for (const f of ["chunks.jsonl", "manifest.json"]) copyFileSync(`${NEXT}/${f}`, `${LIVE}/${f}`);
  console.log(`The repo now points at ${staged.name}. Nothing is live until this is committed and deployed.`);
  if (reread.length) console.log(`Entries a person should have reread: ${reread.join(", ")}`);
  console.log("To undo after deploying: revert the commit and deploy again. Keep the old database and index until the new copy has been live for a while.");
}

const steps: Record<string, () => void | Promise<void>> = { prepare, stage, promote };
if (!steps[step]) {
  console.error("usage: npx tsx ingest/refresh.ts prepare [--commit <sha>] | stage | promote --variant <run>");
  process.exit(2);
}
try {
  await steps[step]();
} catch (e) {
  console.error((e as Error).message);
  process.exit(1);
}
