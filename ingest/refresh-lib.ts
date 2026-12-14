// Pure logic for ingest/refresh.ts: compare two copies of the docs, check the eval answer key, and edit the files that name the docs version.
import { pageUrl, type EvalCase } from "../evals/cases";
import type { Chunk } from "../src/types";

export interface DocsVersion { commit: string; committedAt: string; pages: number; chunks: number }
export type KeyStatus = "broken" | "reread" | "decline" | "same";
export interface KeyResult { id: string; status: KeyStatus; notes: string[] }
export interface DocsDiff { unchanged: number; added: number; removed: number; pagesAdded: string[]; pagesRemoved: string[]; pagesChanged: string[]; addedChunks: Chunk[] }

const MAX_SHRINK = 0.1;

/** Compare by page and text. Ids are hash(page, position), so one inserted passage gives every later passage a new id. */
export function diffDocs(before: Chunk[], after: Chunk[]): DocsDiff {
  const key = (c: Chunk) => JSON.stringify([c.url, c.pageTitle, c.headingPath, c.text]);
  const left = new Map<string, number>();
  for (const c of before) left.set(key(c), (left.get(key(c)) ?? 0) + 1);
  const addedChunks: Chunk[] = [];
  for (const c of after) {
    const n = left.get(key(c)) ?? 0;
    if (n > 0) left.set(key(c), n - 1);
    else addedChunks.push(c);
  }
  const removedUrls = [...left].filter(([, n]) => n > 0).map(([k]) => pageUrl(JSON.parse(k)[0] as string));
  const removed = [...left.values()].reduce((s, n) => s + n, 0);
  const pagesBefore = new Set(before.map((c) => pageUrl(c.url)));
  const pagesAfter = new Set(after.map((c) => pageUrl(c.url)));
  const touched = new Set([...removedUrls, ...addedChunks.map((c) => pageUrl(c.url))]);
  return {
    unchanged: after.length - addedChunks.length, added: addedChunks.length, removed, addedChunks,
    pagesAdded: [...pagesAfter].filter((p) => !pagesBefore.has(p)).sort(),
    pagesRemoved: [...pagesBefore].filter((p) => !pagesAfter.has(p)).sort(),
    pagesChanged: [...touched].filter((p) => pagesBefore.has(p) && pagesAfter.has(p)).sort(),
  };
}

/** Does the answer key still hold on the new docs? A missing quote or page is broken; a quote whose surrounding passage changed needs a person to reread it. */
export function checkKey(cases: EvalCase[], before: Chunk[], after: Chunk[]): KeyResult[] {
  const pages = new Set(after.map((c) => pageUrl(c.url)));
  const holding = (chunks: Chunk[], url: string, quote: string) =>
    chunks.filter((c) => pageUrl(c.url) === url && c.text.includes(quote)).map((c) => c.text).sort();
  return cases.map((c) => {
    if (c.should_decline) return { id: c.id, status: "decline", notes: [] };
    const broken: string[] = [];
    const reread: string[] = [];
    for (const u of c.expected_sources) if (!pages.has(u)) broken.push(`expected page gone: ${u}`);
    for (const e of c.evidence ?? []) {
      const short = `"${e.quote.slice(0, 80)}"`;
      const now = holding(after, e.url, e.quote);
      if (now.length === 0) {
        const moved = [...new Set(after.filter((x) => x.text.includes(e.quote)).map((x) => pageUrl(x.url)))];
        broken.push(moved.length ? `quote moved from ${e.url} to ${moved.join(", ")}: ${short}` : `quote gone from ${e.url}: ${short}`);
      } else if (JSON.stringify(now) !== JSON.stringify(holding(before, e.url, e.quote))) {
        reread.push(`the passage around the quote changed on ${e.url}: ${short}`);
      }
    }
    return { id: c.id, status: broken.length ? "broken" : reread.length ? "reread" : "same", notes: [...broken, ...reread] };
  });
}

/** A big drop is more likely a moved folder or a parser break than a real deletion. */
export function shrinkProblems(live: { pages: number; chunks: number }, next: { pages: number; chunks: number }): string[] {
  return (["pages", "chunks"] as const)
    .filter((k) => next[k] < live[k] * (1 - MAX_SHRINK))
    .map((k) => `${k} fell from ${live[k]} to ${next[k]}, more than ${MAX_SHRINK * 100}%`);
}

export interface StoredRow { id: string; url: string; page_title: string; heading_path: string; anchor: string; text: string }

/** Compare every row read back from the new database with what was meant to go in. Empty means an exact copy. */
export function compareStored(want: Chunk[], got: StoredRow[]): string[] {
  const rows = new Map(got.map((r) => [r.id, r]));
  const ids = new Set(want.map((c) => c.id));
  const missing = want.filter((c) => !rows.has(c.id)).length;
  const extra = got.filter((r) => !ids.has(r.id)).length;
  const differ = want.filter((c) => {
    const r = rows.get(c.id);
    return r && (r.text !== c.text || r.url !== c.url || r.page_title !== c.pageTitle || r.anchor !== c.anchor || r.heading_path !== JSON.stringify(c.headingPath));
  }).length;
  const out: string[] = [];
  if (missing) out.push(`${missing} passages missing from the database`);
  if (extra) out.push(`${extra} passages in the database are not in the new docs`);
  if (differ) out.push(`${differ} passages differ from the new docs`);
  return out;
}

export interface Resources { name: string; databaseId: string; commit: string }

export function resourceName(committedAt: string, commit: string): string {
  return `workers-docs-qa-${committedAt.slice(0, 10).replace(/-/g, "")}-${commit.slice(0, 7)}`;
}

function setValue(text: string, key: string, value: string): string {
  const re = new RegExp(`("${key}":\\s*)"[^"]*"`, "g");
  const found = text.match(re)?.length ?? 0;
  if (found !== 1) throw new Error(`expected "${key}" once in wrangler.jsonc, found it ${found} times`);
  return text.replace(re, (_m, head: string) => `${head}"${value}"`);
}

/** Point the Worker config at another copy of the docs: index, database and the docs version it reports. Nothing else changes. */
export function setBindings(text: string, r: Resources): string {
  let out = setValue(text, "index_name", r.name);
  out = setValue(out, "database_name", r.name);
  out = setValue(out, "database_id", r.databaseId);
  return setValue(out, "DOCS_COMMIT", r.commit);
}

/** The config for testing a new copy. It has its own Worker name, so deploying it by mistake can't replace the live app. */
export function nextConfig(text: string, r: Resources): string {
  return setBindings(text, r).replace(/^(\s*"name":\s*)"workers-docs-qa"/m, (_m, head: string) => `${head}"${r.name}"`);
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export function longDate(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

type Version = Pick<DocsVersion, "commit" | "committedAt">;

/** Update a page that names the docs version: full commit, short commit, long date and any datetime attribute. */
export function setDocsVersion(text: string, from: Version, to: Version): string {
  for (const want of [from.commit, longDate(from.committedAt)]) if (!text.includes(want)) throw new Error(`expected to find ${want}`);
  return text
    .replaceAll(from.commit, to.commit)
    .replaceAll(from.commit.slice(0, 7), to.commit.slice(0, 7))
    .replaceAll(longDate(from.committedAt), longDate(to.committedAt))
    .replaceAll(`datetime="${from.committedAt.slice(0, 10)}"`, `datetime="${to.committedAt.slice(0, 10)}"`);
}

export interface PromoteState {
  commit: string; liveCommit: string; shrink: string[]; key: KeyResult[];
  staged: { commit: string; chunksSha: string } | undefined; chunksSha: string;
  runDocs: string | undefined; runRows: number; wantRows: number;
}

/** Every reason the new docs may not go live yet. Scores are shown, not judged: a person decides whether they are good enough. */
export function promoteBlockers(s: PromoteState): string[] {
  const out = [...s.shrink];
  if (s.commit === s.liveCommit) out.push("these docs are already live");
  const broken = s.key.filter((k) => k.status === "broken").map((k) => k.id);
  if (broken.length) out.push(`answer key is broken for ${broken.join(", ")}`);
  if (s.staged?.commit !== s.commit || s.staged.chunksSha !== s.chunksSha) out.push("these passages have not been uploaded and verified; run the stage step");
  if (s.runDocs !== s.commit) out.push(`the eval run used docs commit ${s.runDocs ?? "(not recorded)"}, not ${s.commit}`);
  if (s.runRows < s.wantRows) out.push(`the eval run has ${s.runRows} of ${s.wantRows} answers`);
  return out;
}

export interface ReportInput { live: DocsVersion; next: DocsVersion; diff: DocsDiff; shrink: string[]; key: KeyResult[]; declineQuestions: Map<string, string> }

export function renderReport(r: ReportInput): string {
  const of = (s: KeyStatus) => r.key.filter((k) => k.status === s);
  const broken = of("broken");
  const blocked = r.shrink.length + broken.length > 0;
  const list = (title: string, items: string[]) => (items.length ? [`## ${title} (${items.length})`, "", ...items.map((i) => `- ${i}`), ""] : []);
  const entries = (ks: KeyResult[]) => ks.map((k) => `**${k.id}**: ${k.notes.join("; ")}`);
  return [
    "# Docs refresh report", "",
    `From ${r.live.commit.slice(0, 7)} (${longDate(r.live.committedAt)}) to ${r.next.commit.slice(0, 7)} (${longDate(r.next.committedAt)}).`, "",
    blocked ? "**Blocked:** fix the items under \"Too much removed\" and \"Broken answer key entries\" before going live." : "**Nothing blocks this refresh so far.**", "",
    `Pages ${r.live.pages} -> ${r.next.pages}. Passages ${r.live.chunks} -> ${r.next.chunks}: ${r.diff.unchanged} unchanged, ${r.diff.added} added, ${r.diff.removed} removed (an edit counts as one of each).`, "",
    ...list("Too much removed", r.shrink),
    ...list("Broken answer key entries", entries(broken)),
    ...list("Answer key entries to reread", entries(of("reread"))),
    ...list("Questions the docs should still not answer: check by hand", of("decline").map((k) => `**${k.id}**: ${r.declineQuestions.get(k.id) ?? ""}`)),
    `${of("same").length} answer key entries rest on passages that did not change.`, "",
    ...list("New pages", r.diff.pagesAdded), ...list("Removed pages", r.diff.pagesRemoved), ...list("Changed pages", r.diff.pagesChanged),
  ].join("\n");
}
