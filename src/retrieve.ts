import { embed } from "./embed";
import { ftsQuery, rrf } from "./keyword";
import type { Env } from "./worker";
import type { Chunk, RunConfig } from "./types";

interface Row { id: string; url: string; page_title: string; heading_path: string; anchor: string; text: string }

export async function retrieve(
  env: Pick<Env, "AI" | "VECTORIZE" | "DB">,
  question: string,
  config: RunConfig,
): Promise<Chunk[]> {
  const k = config.k;
  if (k <= 0) return [];
  const [vector] = await embed(env.AI, [question]);
  const hybrid = config.mode === "hybrid";
  const topK = hybrid ? Math.min(k * 3, 50) : config.dedupe ? Math.min(k * 3, 50) : k;
  const res = await env.VECTORIZE.query(vector, { topK });
  const vectorIds = res.matches.map((m) => m.id);
  let ids = vectorIds;
  if (hybrid) {
    const ftsIds = await keywordIds(env.DB, question, Math.min(k * 3, 50));
    if (ftsIds) ids = rrf([vectorIds, ftsIds], config.rrfK);
  }
  if (ids.length === 0) return [];
  const placeholders = ids.map(() => "?").join(", ");
  const { results } = await env.DB
    .prepare(`SELECT id, url, page_title, heading_path, anchor, text FROM chunks WHERE id IN (${placeholders})`)
    .bind(...ids)
    .all<Row>();
  return selectChunks(ids, results, k, config.dedupe);
}

/** FTS5 top ids by bm25, or null (caller falls back to vector-only) when there are no terms or the query fails. */
async function keywordIds(db: Env["DB"], question: string, limit: number): Promise<string[] | null> {
  const match = ftsQuery(question);
  if (!match) return null;
  try {
    const { results } = await db
      .prepare(
        "SELECT c.id FROM chunks_fts JOIN chunks c ON c.rowid = chunks_fts.rowid WHERE chunks_fts MATCH ? ORDER BY bm25(chunks_fts) LIMIT ?",
      )
      .bind(match, limit)
      .all<{ id: string }>();
    return results.map((r) => r.id);
  } catch (err) {
    console.warn("FTS query failed, using vector results only:", err instanceof Error ? err.message : err);
    return null;
  }
}

/** Apply rank order, skip ids missing from D1, optionally drop identical-text chunks, cut at k. */
export function selectChunks(rankedIds: string[], rows: Row[], k: number, dedupe: boolean): Chunk[] {
  const byId = new Map(rows.map((r) => [r.id, r]));
  const seen = new Set<string>();
  const out: Chunk[] = [];
  for (const id of rankedIds) {
    if (out.length >= k) break;
    const r = byId.get(id);
    if (!r) continue; // index drift: vector without a D1 row
    if (dedupe) {
      if (seen.has(r.text)) continue;
      seen.add(r.text);
    }
    out.push({ id: r.id, url: r.url, pageTitle: r.page_title, headingPath: JSON.parse(r.heading_path), anchor: r.anchor, text: r.text });
  }
  return out;
}
