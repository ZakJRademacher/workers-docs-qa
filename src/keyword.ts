const STOPWORDS = new Set([
  "how", "do", "does", "i", "my", "a", "an", "the", "can", "what", "which", "is", "are", "to", "of", "in", "on",
  "for", "and", "or", "it", "be", "with", "when", "why", "where", "there", "that", "this", "if", "at", "by",
  "from", "as", "me", "you", "your", "we", "get", "use", "have", "has",
]);

/**
 * Turn a free-text question into a safe FTS5 MATCH expression: lowercased [a-z0-9_] tokens of 2+ chars,
 * stopwords removed, deduped, each wrapped in double quotes and joined with OR. Null if nothing is left.
 * No token can contain a quote, so user text never reaches FTS5 as query syntax.
 */
export function ftsQuery(question: string): string | null {
  const tokens = question.toLowerCase().match(/[a-z0-9_]{2,}/g) ?? [];
  const terms = [...new Set(tokens.filter((t) => !STOPWORDS.has(t)))];
  return terms.length === 0 ? null : terms.map((t) => `"${t}"`).join(" OR ");
}

/** Reciprocal rank fusion: score = sum of 1/(k + rank), rank from 1; ties keep first-seen order. */
export function rrf(lists: string[][], k = 60): string[] {
  const score = new Map<string, number>();
  for (const list of lists) {
    list.forEach((id, i) => score.set(id, (score.get(id) ?? 0) + 1 / (k + i + 1)));
  }
  return [...score.entries()].sort((a, b) => b[1] - a[1]).map(([id]) => id); // stable sort keeps insertion order on ties
}
