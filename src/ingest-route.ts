import { embed, embeddingInput } from "./embed";
import type { Env } from "./worker";
import type { Chunk } from "./types";

const MAX_BATCH = 50;

export async function handleIngest(request: Request, env: Env): Promise<Response> {
  if (env.INGEST_ENABLED !== "true") return new Response("Not found", { status: 404 });
  let body: { chunks?: Chunk[] };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid JSON" }, { status: 400 });
  }
  const chunks = body.chunks;
  if (!Array.isArray(chunks) || chunks.length === 0 || chunks.length > MAX_BATCH) {
    return Response.json({ error: `chunks must be 1-${MAX_BATCH} items` }, { status: 400 });
  }
  const vectors = await embed(env.AI, chunks.map(embeddingInput));
  await env.VECTORIZE.upsert(chunks.map((c, i) => ({ id: c.id, values: vectors[i] })));
  const stmt = (c: Chunk) =>
    env.DB.prepare(
      "INSERT INTO chunks (id, url, page_title, heading_path, anchor, text) VALUES (?, ?, ?, ?, ?, ?) " +
        "ON CONFLICT(id) DO UPDATE SET url=excluded.url, page_title=excluded.page_title, heading_path=excluded.heading_path, anchor=excluded.anchor, text=excluded.text",
    ).bind(c.id, c.url, c.pageTitle, JSON.stringify(c.headingPath), c.anchor, c.text);
  await env.DB.batch(chunks.map(stmt));
  return Response.json({ upserted: chunks.length });
}
