import { describe, expect, it } from "vitest";
import { retrieve } from "../src/retrieve";

function fakeEnv(ids: string[], rows: Record<string, any>) {
  const calls = { ai: [] as any[], query: [] as any[], sql: [] as string[], binds: [] as any[][] };
  const env: any = {
    AI: { run: async (model: string, input: any) => { calls.ai.push({ model, input }); return { data: [[0.1, 0.2]] }; } },
    VECTORIZE: { query: async (v: number[], opts: any) => {
      calls.query.push({ v, opts });
      return { matches: ids.map((id) => ({ id, score: 1 })) };
    } },
    DB: { prepare: (sql: string) => ({ bind: (...a: any[]) => ({ all: async () => {
      calls.sql.push(sql); calls.binds.push(a);
      return { results: a.filter((id) => rows[id]).map((id) => rows[id]) };
    } }) }) },
  };
  return { env, calls };
}
const row = (id: string) => ({ id, url: `https://x/${id}/`, page_title: "Page", heading_path: JSON.stringify(["H1", "H2"]), anchor: "h2", text: `text ${id}` });

const cfg = (k = 8): any => ({ k, mode: "vector", dedupe: false, effort: "low" });

describe("retrieve", () => {
  it("returns chunks in Vectorize rank order, skipping ids missing from D1", async () => {
    const { env, calls } = fakeEnv(["c3", "c1", "c9"], { c1: row("c1"), c3: row("c3") });
    const out = await retrieve(env, "how do I?", cfg());
    expect(out.map((c) => c.id)).toEqual(["c3", "c1"]);
    expect(calls.query[0].opts).toEqual({ topK: 8 });
    expect(calls.ai[0].input.text).toEqual(["how do I?"]);
    expect(out[0]).toEqual({ id: "c3", url: "https://x/c3/", pageTitle: "Page", headingPath: ["H1", "H2"], anchor: "h2", text: "text c3" });
    expect(calls.sql).toHaveLength(1);
  });
  it("returns [] without querying D1 when there are no matches", async () => {
    const { env, calls } = fakeEnv([], {});
    expect(await retrieve(env, "q", cfg())).toEqual([]);
    expect(calls.sql).toHaveLength(0);
  });
  describe("dedupe", () => {
    const dcfg = (k = 3): any => ({ k, mode: "vector", dedupe: true, effort: "low" });
    const same = (id: string, text: string) => ({ ...row(id), text });

    it("asks Vectorize for min(k * 3, 50)", async () => {
      const a = fakeEnv([], {});
      await retrieve(a.env, "q", dcfg(8));
      expect(a.calls.query[0].opts).toEqual({ topK: 24 });
      const b = fakeEnv([], {});
      await retrieve(b.env, "q", dcfg(20));
      expect(b.calls.query[0].opts).toEqual({ topK: 50 });
    });
    it("drops chunks whose text equals a higher-ranked kept chunk and returns first k unique in rank order", async () => {
      const rows = { a: same("a", "X"), b: same("b", "Y"), c: same("c", "X"), d: same("d", "Z"), e: same("e", "W"), f: same("f", "Y") };
      const { env } = fakeEnv(["a", "b", "c", "d", "e", "f"], rows);
      const out = await retrieve(env, "q", dcfg(3));
      expect(out.map((c) => c.id)).toEqual(["a", "b", "d"]);
    });
    it("returns what exists when fewer than k are unique, skipping ids missing from D1", async () => {
      const rows = { a: same("a", "X"), c: same("c", "X"), d: same("d", "Y") };
      const { env } = fakeEnv(["a", "ghost", "c", "d"], rows);
      const out = await retrieve(env, "q", dcfg(5));
      expect(out.map((c) => c.id)).toEqual(["a", "d"]);
    });
    it("with dedupe off keeps duplicates and topK = k", async () => {
      const rows = { a: same("a", "X"), c: same("c", "X") };
      const { env, calls } = fakeEnv(["a", "c"], rows);
      const out = await retrieve(env, "q", cfg(2));
      expect(out.map((c) => c.id)).toEqual(["a", "c"]);
      expect(calls.query[0].opts).toEqual({ topK: 2 });
    });
  });
});
