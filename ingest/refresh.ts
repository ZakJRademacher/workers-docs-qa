// Move the app to a newer copy of the docs, in steps. Nothing here changes the live app: going live is a commit and a deploy, done by a person.
// npx tsx ingest/refresh.ts prepare [--commit <sha>]     build data/next, compare it with the live copy, check the answer key (local, free)
// npx tsx ingest/refresh.ts stage                        upload data/next to its own new database and index, then read it all back
// npx tsx ingest/refresh.ts promote --variant <run> [--reread q01,q02]   after scoring: point the repo's config and pages at the new copy
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { getPlatformProxy } from "wrangler";
import { loadCases, pageUrl } from "../evals/cases";
import { loadChunks, loadManifest } from "../evals/corpus";
import { parseConfig } from "../src/ask";
import { embed, embeddingInput } from "../src/embed";
import { handleIngest } from "../src/ingest-route";
import type { Chunk } from "../src/types";
import type { Env } from "../src/worker";
import { buildDocs, checkoutDocs } from "./build-lib";
import {
  checkKey, compareStored, diffDocs, freeName, nextConfig, promoteBlockers, renderReport, resourceName, runProblems, setBindings, setDocsVersion, shrinkProblems,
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
// Run wrangler through node: on Windows, npx is a .cmd file that execFile can't start without a shell.
const wrangler = (...a: string[]) => execFileSync(process.execPath, ["node_modules/wrangler/bin/wrangler.js", ...a], { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] });
const sha = (text: string) => createHash("sha256").update(text).digest("hex");
const parseChunks = (text: string) => text.split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l) as Chunk);
/** Counted from the passages themselves, so a cut-off file can't hide behind its manifest. */
const counts = (chunks: Chunk[]) => ({ chunks: chunks.length, pages: new Set(chunks.map((c) => pageUrl(c.url))).size });

function checks() {
  const live = loadManifest(LIVE), next = loadManifest(NEXT);
  const before = loadChunks(LIVE), after = loadChunks(NEXT), cases = loadCases();
  return { live, next, before, after, cases, shrink: shrinkProblems(counts(before), counts(after)), key: checkKey(cases, before, after) };
}

function prepare(): void {
  if (!existsSync(`${LIVE}/chunks.jsonl`)) throw new Error("data/chunks.jsonl is missing; rebuild the live copy first with: npx tsx ingest/build.ts");
  const commit = checkoutDocs(REPO, opt("commit") ?? "origin/production");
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
  rmSync(STAGED, { force: true }); // an earlier upload no longer counts once a new one starts
  const snapshot = readFileSync(`${NEXT}/chunks.jsonl`, "utf8"); // read once: what is uploaded, checked and recorded is the same text
  const chunks = parseChunks(snapshot);
  const databases = () => JSON.parse(wrangler("d1", "list", "--json")) as D1Info[];
  const indexes = JSON.parse(wrangler("vectorize", "list", "--json")) as { name: string }[];
  const name = freeName(resourceName(next.committedAt, next.commit), [...databases(), ...indexes].map((x) => x.name));
  wrangler("d1", "create", name);
  wrangler("vectorize", "create", name, "--dimensions", "768", "--metric", "cosine");
  const db = databases().find((d) => d.name === name);
  if (!db) throw new Error(`database ${name} was not created`);
  const resources: Resources = { name, databaseId: db.uuid, commit: next.commit };
  const live = readFileSync("wrangler.jsonc", "utf8");
  // Until the upload is verified the config reports no real docs version, so an eval against a half-filled copy refuses to run.
  writeFileSync(NEXT_CONFIG, nextConfig(live, { ...resources, commit: "upload not verified" }));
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
  writeFileSync(NEXT_CONFIG, nextConfig(live, resources));
  writeFileSync(STAGED, JSON.stringify({ ...resources, chunksSha: sha(snapshot), verifiedAt: new Date().toISOString() }, null, 2) + "\n");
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
async function checkVectors(env: Env, chunks: Chunk[]): Promise<string[]> {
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
  const snapshot = readFileSync(`${NEXT}/chunks.jsonl`, "utf8");
  const staged = existsSync(STAGED) ? (JSON.parse(readFileSync(STAGED, "utf8")) as Resources & { chunksSha: string }) : undefined;
  const resultsPath = `evals/results/${variant}/results.jsonl`;
  const rows = existsSync(resultsPath) ? readFileSync(resultsPath, "utf8").split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l)) : [];
  const liveConfig = readFileSync("wrangler.jsonc", "utf8");
  const vars = JSON.parse(liveConfig.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "")).vars as Env;
  const rereadDone = opt("reread")?.split(",") ?? [];
  const blockers = promoteBlockers({
    commit: c.next.commit, liveCommit: c.live.commit, shrink: c.shrink, key: c.key, staged, chunksSha: sha(snapshot), rereadDone,
    run: runProblems(rows, { ids: c.cases.map((x) => x.id), reps: 2, model: vars.ANSWER_MODEL, config: parseConfig({ ...vars, DOCS_COMMIT: c.next.commit }), chunks: parseChunks(snapshot) }),
  });
  if (blockers.length || !staged) throw new Error(`not ready to go live:\n- ${blockers.join("\n- ")}`);
  // Work out every edit before writing any, so a failure can't leave half of them done.
  const edits = [
    ["wrangler.jsonc", setBindings(liveConfig, staged)],
    ...["README.md", "public/index.html"].map((f) => [f, setDocsVersion(readFileSync(f, "utf8"), c.live, c.next)]),
    [`${LIVE}/chunks.jsonl`, snapshot],
    [`${LIVE}/manifest.json`, readFileSync(`${NEXT}/manifest.json`, "utf8")],
  ];
  for (const [file, text] of edits) writeFileSync(file, text);
  console.log(`The repo now points at ${staged.name}. Nothing is live until this is committed and deployed.`);
  console.log("To undo after deploying: revert the commit and deploy again. Keep the old database and index until the new copy has been live for a while.");
}

const steps: Record<string, () => void | Promise<void>> = { prepare, stage, promote };
if (!steps[step]) {
  console.error("usage: npx tsx ingest/refresh.ts prepare [--commit <sha>] | stage | promote --variant <run> [--reread q01,q02]");
  process.exit(2);
}
try {
  await steps[step]();
} catch (e) {
  console.error((e as Error).message);
  process.exit(1);
}
