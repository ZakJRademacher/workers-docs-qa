import { describe, expect, it } from "vitest";
import { retrieve } from "../src/retrieve";

function fakeEnv(ids: string[], rows: Record<string, any>, fts: string[] | Error = []) {
  const calls = { ai: [] as any[], query: [] as any[], sql: [] as string[], binds: [] as any[][] };
  const env: any = {
    AI: { run: async (model: string, input: any) => { calls.ai.push({ model, input }); return { data: [[0.1, 0.2]] }; } },
    VECTORIZE: { query: async (v: number[], opts: any) => {
      calls.query.push({ v, opts });
      return { matches: ids.map((id) => ({ id, score: 1 })) };
    } },
    DB: { prepare: (sql: string) => ({ bind: (...a: any[]) => ({ all: async () => {
      calls.sql.push(sql); calls.binds.push(a);
      if (/chunks_fts/.test(sql)) {
        if (fts instanceof Error) throw fts;
        return { results: fts.map((id) => ({ id })) };
      }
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
  describe("hybrid", () => {
    const hcfg = (k = 3, dedupe = false): any => ({ k, mode: "hybrid", dedupe, effort: "low" });
    const rows = { a: row("a"), b: row("b"), c: row("c"), d: row("d") };

    it("fuses vector and FTS lists with rrf and uses min(k*3,50) for both", async () => {
      const { env, calls } = fakeEnv(["a", "b"], rows, ["c", "b"]);
      const out = await retrieve(env, "workers cpu limit", hcfg(3));
      // b appears in both lists -> first
      expect(out.map((c) => c.id)).toEqual(["b", "a", "c"]);
      expect(calls.query[0].opts).toEqual({ topK: 9 });
      const ftsIdx = calls.sql.findIndex((s) => /chunks_fts/.test(s));
      expect(calls.sql[ftsIdx]).toMatch(/MATCH \?/);
      expect(calls.sql[ftsIdx]).toMatch(/ORDER BY bm25\(chunks_fts\)/);
      expect(calls.binds[ftsIdx]).toEqual(['"workers" OR "cpu" OR "limit"', 9]);
    });
    it("passes config.rrfK to the fusion: a small k lets one top rank beat two low ranks", async () => {
      const ids = ["a", "x1", "x2", "b", "y1", "y2", "y3"];
      const r = Object.fromEntries(ids.map((i) => [i, row(i)]));
      // a: vector rank 1 only; b: vector rank 4 and FTS rank 4
      const lists = () => fakeEnv(["a", "x1", "x2", "b"], r, ["y1", "y2", "y3", "b"]);
      const big = await retrieve(lists().env, "workers", { ...hcfg(3), rrfK: 60 });
      expect(big[0].id).toBe("b");
      const small = await retrieve(lists().env, "workers", { ...hcfg(3), rrfK: 1 });
      expect(small[0].id).toBe("a");
    });
    it("caps at 50", async () => {
      const { env, calls } = fakeEnv(["a"], rows, ["a"]);
      await retrieve(env, "workers", hcfg(20));
      expect(calls.query[0].opts).toEqual({ topK: 50 });
      const i = calls.sql.findIndex((s) => /chunks_fts/.test(s));
      expect(calls.binds[i][1]).toBe(50);
    });
    it("applies dedupe to the fused list", async () => {
      const same = { a: { ...row("a"), text: "X" }, b: { ...row("b"), text: "X" }, c: row("c") };
      const { env } = fakeEnv(["a", "b"], same, ["c"]);
      const out = await retrieve(env, "workers", hcfg(3, true));
      expect(out.map((c) => c.id)).toEqual(["a", "c"]);
    });
    it("falls back to the vector list when FTS throws", async () => {
      const { env } = fakeEnv(["a", "b"], rows, new Error("fts5: syntax error"));
      const out = await retrieve(env, "workers", hcfg(3));
      expect(out.map((c) => c.id)).toEqual(["a", "b"]);
    });
    it("falls back to vector and skips FTS when the question has no searchable terms", async () => {
      const { env, calls } = fakeEnv(["a", "b"], rows, ["c"]);
      const out = await retrieve(env, "How do I?", hcfg(3));
      expect(out.map((c) => c.id)).toEqual(["a", "b"]);
      expect(calls.sql.some((s) => /chunks_fts/.test(s))).toBe(false);
    });
    it("vector mode issues no FTS query", async () => {
      const { env, calls } = fakeEnv(["a"], rows, ["c"]);
      await retrieve(env, "workers cpu", cfg(3));
      expect(calls.sql.some((s) => /chunks_fts/.test(s))).toBe(false);
    });
  });
});
