import { embed } from "./embed";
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
  const res = await env.VECTORIZE.query(vector, { topK: k });
  const ids = res.matches.map((m) => m.id);
  if (ids.length === 0) return [];
  const placeholders = ids.map(() => "?").join(", ");
  const { results } = await env.DB
    .prepare(`SELECT id, url, page_title, heading_path, anchor, text FROM chunks WHERE id IN (${placeholders})`)
    .bind(...ids)
    .all<Row>();
  const byId = new Map(results.map((r) => [r.id, r]));
  const out: Chunk[] = [];
  for (const id of ids) {
    const r = byId.get(id);
    if (!r) continue; // index drift: vector without a D1 row
    out.push({ id: r.id, url: r.url, pageTitle: r.page_title, headingPath: JSON.parse(r.heading_path), anchor: r.anchor, text: r.text });
  }
  return out;
}
