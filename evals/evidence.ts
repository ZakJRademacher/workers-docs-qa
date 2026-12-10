import type { EvalCase } from "./cases";
import { pageUrl } from "./cases";

/** 1 if any retrieved chunk URL (anchor included) is a chunk that contains one of the case's evidence quotes on that quote's page; 0 if not; null for decline cases. */
export function evidenceHit(c: EvalCase, retrievedUrls: string[], chunks: { url: string; text: string }[]): number | null {
  if (c.should_decline) return null;
  const good = new Set(
    chunks.filter((ch) => (c.evidence ?? []).some((e) => pageUrl(ch.url) === e.url && ch.text.includes(e.quote))).map((ch) => ch.url),
  );
  return retrievedUrls.some((u) => good.has(u)) ? 1 : 0;
}

/** Per-fact coverage: of the key facts that have at least one supporting quote (checkable), how many have a quote-bearing chunk (anchor included) among the retrieved URLs. null for decline cases. */
export function factCoverage(
  c: EvalCase,
  retrievedUrls: string[],
  chunks: { url: string; text: string }[],
): { covered: number; checkable: number } | null {
  if (c.should_decline) return null;
  const retrieved = new Set(retrievedUrls);
  const byFact = new Map<number, boolean>();
  for (const e of c.evidence ?? []) {
    const hit = chunks.some((ch) => retrieved.has(ch.url) && pageUrl(ch.url) === e.url && ch.text.includes(e.quote));
    for (const f of e.facts) byFact.set(f, (byFact.get(f) ?? false) || hit);
  }
  return { covered: [...byFact.values()].filter(Boolean).length, checkable: byFact.size };
}
