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
