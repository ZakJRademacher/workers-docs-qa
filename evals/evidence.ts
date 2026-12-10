import type { EvalCase } from "./cases";
import { pageUrl } from "./cases";

type Retrieved = { id?: string; url: string };
type ChunkRow = { id: string; url: string; text: string };

/** A chunk counts as retrieved when its id is among the retrieved ids. Only entries with no id (rows written before ids were recorded) match by URL. */
function retrievedMatcher(retrieved: Retrieved[]): (ch: { id: string; url: string }) => boolean {
  const ids = new Set<string>();
  const urls = new Set<string>();
  for (const r of retrieved) {
    if (r.id !== undefined) ids.add(r.id);
    else urls.add(r.url);
  }
  return (ch) => ids.has(ch.id) || urls.has(ch.url);
}

/** 1 if a retrieved chunk is one that contains one of the case's evidence quotes on that quote's page; 0 if not; null for decline cases. */
export function evidenceHit(c: EvalCase, retrieved: Retrieved[], chunks: ChunkRow[]): number | null {
  if (c.should_decline) return null;
  const isRetrieved = retrievedMatcher(retrieved);
  const hit = chunks.some((ch) => isRetrieved(ch) && (c.evidence ?? []).some((e) => pageUrl(ch.url) === e.url && ch.text.includes(e.quote)));
  return hit ? 1 : 0;
}

/** Per-fact coverage: of the key facts that have at least one supporting quote (checkable), how many have a quote-bearing chunk among the retrieved chunks. null for decline cases. */
export function factCoverage(c: EvalCase, retrieved: Retrieved[], chunks: ChunkRow[]): { covered: number; checkable: number } | null {
  if (c.should_decline) return null;
  const isRetrieved = retrievedMatcher(retrieved);
  const byFact = new Map<number, boolean>();
  for (const e of c.evidence ?? []) {
    const hit = chunks.some((ch) => isRetrieved(ch) && pageUrl(ch.url) === e.url && ch.text.includes(e.quote));
    for (const f of e.facts) byFact.set(f, (byFact.get(f) ?? false) || hit);
  }
  return { covered: [...byFact.values()].filter(Boolean).length, checkable: byFact.size };
}
