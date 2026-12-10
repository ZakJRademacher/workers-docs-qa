import { describe, expect, it } from "vitest";
import { handleIngest } from "../src/ingest-route";
import { embeddingInput } from "../src/embed";
import type { Chunk } from "../src/types";

const mk = (i: number, headingPath: string[] = ["H1", "H2"]): Chunk => ({
  id: `c${i}`, url: `https://x/${i}/`, pageTitle: "Page", headingPath, anchor: "h2", text: `text ${i}`,
});

function fakeEnv(enabled = true) {
  const calls = { ai: [] as any[], upsert: [] as any[], sql: [] as string[], binds: [] as any[][], batches: 0 };
  const env: any = {
    INGEST_ENABLED: enabled ? "true" : undefined,
    AI: { run: async (model: string, input: { text: string[] }) => {
      calls.ai.push({ model, input });
      return { data: input.text.map((_, i) => [i, i + 1]) };
    } },
    VECTORIZE: { upsert: async (v: any[]) => { calls.upsert.push(v); return {}; } },
    DB: {
      prepare: (sql: string) => ({ bind: (...a: any[]) => { calls.sql.push(sql); calls.binds.push(a); return { sql }; } }),
      batch: async (stmts: any[]) => { calls.batches++; return stmts.map(() => ({})); },
    },
  };
  return { env, calls };
}
const post = (body: unknown) => new Request("http://localhost/admin/ingest", { method: "POST", body: JSON.stringify(body) });

describe("embeddingInput", () => {
  it("joins title, heading path and text", () => {
    expect(embeddingInput(mk(1))).toBe("Page > H1 > H2\n\ntext 1");
  });
  it("omits the heading part when the path is empty", () => {
    expect(embeddingInput(mk(1, []))).toBe("Page\n\ntext 1");
  });
});

describe("handleIngest", () => {
  it("returns 404 and makes no calls when disabled", async () => {
    const { env, calls } = fakeEnv(false);
    const r = await handleIngest(post({ chunks: [mk(1)] }), env);
    expect(r.status).toBe(404);
    expect(calls.ai.length + calls.upsert.length + calls.batches).toBe(0);
  });
  it("embeds, upserts and stores 2 chunks", async () => {
    const { env, calls } = fakeEnv();
    const r = await handleIngest(post({ chunks: [mk(1), mk(2)] }), env);
    expect(await r.json()).toEqual({ upserted: 2 });
    expect(calls.ai).toHaveLength(1);
    expect(calls.ai[0].model).toBe("@cf/baai/bge-base-en-v1.5");
    expect(calls.ai[0].input.text).toEqual([embeddingInput(mk(1)), embeddingInput(mk(2))]);
    expect(calls.upsert).toEqual([[{ id: "c1", values: [0, 1] }, { id: "c2", values: [1, 2] }]]);
    expect(calls.sql).toHaveLength(2);
    expect(calls.sql[0]).toMatch(/INSERT INTO chunks/);
    expect(calls.sql[0]).toContain("ON CONFLICT(id) DO UPDATE SET url=excluded.url");
    expect(calls.sql[0]).not.toMatch(/OR REPLACE/);
    expect(calls.binds[0]).toEqual(["c1", "https://x/1/", "Page", JSON.stringify(["H1", "H2"]), "h2", "text 1"]);
    expect(calls.batches).toBe(1);
  });
  it("rejects 51 chunks with 400", async () => {
    const { env, calls } = fakeEnv();
    const r = await handleIngest(post({ chunks: Array.from({ length: 51 }, (_, i) => mk(i)) }), env);
    expect(r.status).toBe(400);
    expect(calls.ai.length).toBe(0);
  });
});
