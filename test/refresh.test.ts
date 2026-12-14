import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { EvalCase } from "../evals/cases";
import type { Chunk } from "../src/types";
import {
  checkKey, compareStored, diffDocs, freeName, longDate, nextConfig, promoteBlockers, renderReport, resourceName, runProblems, setBindings, setDocsVersion, shrinkProblems,
} from "../ingest/refresh-lib";

const B = "https://developers.cloudflare.com/workers/";
const ch = (page: string, index: number, text: string, anchor = ""): Chunk => ({
  id: `${page}|${index}`, url: `${B}${page}/${anchor ? `#${anchor}` : ""}`, pageTitle: page, headingPath: [], anchor, text,
});
const kase = (id: string, quotes: [page: string, quote: string][], over: Partial<EvalCase> = {}): EvalCase => ({
  id, split: "dev", tags: ["limits"], question: "How long?", expected_answer: "10 ms", key_facts: ["10 ms"],
  expected_sources: [...new Set(quotes.map(([p]) => `${B}${p}/`))], should_decline: false,
  evidence: quotes.map(([p, quote]) => ({ url: `${B}${p}/`, quote, facts: [0] })), ...over,
});

describe("diffDocs", () => {
  it("counts by text, not id, because an inserted passage shifts every later id", () => {
    const d = diffDocs([ch("a", 0, "one"), ch("a", 1, "two")], [ch("a", 0, "new"), ch("a", 1, "one"), ch("a", 2, "two")]);
    expect(d).toMatchObject({ unchanged: 2, added: 1, removed: 0, pagesChanged: [`${B}a/`], pagesAdded: [], pagesRemoved: [] });
  });
  it("lists added and removed pages", () => {
    const d = diffDocs([ch("a", 0, "x"), ch("gone", 0, "y")], [ch("a", 0, "x"), ch("fresh", 0, "z")]);
    expect(d).toMatchObject({ unchanged: 1, added: 1, removed: 1, pagesAdded: [`${B}fresh/`], pagesRemoved: [`${B}gone/`], pagesChanged: [] });
  });
  it("counts repeated identical passages one by one", () => {
    expect(diffDocs([ch("a", 0, "x"), ch("a", 1, "x")], [ch("a", 0, "x")])).toMatchObject({ unchanged: 1, added: 0, removed: 1 });
  });
});

describe("checkKey", () => {
  const old = [ch("limits", 0, "CPU time | 10 ms")];
  const status = (next: Chunk[], c = kase("q01", [["limits", "10 ms"]])) => checkKey([c], old, next);

  it("reports an untouched passage as same", () => {
    expect(status([ch("limits", 0, "CPU time | 10 ms")])).toEqual([{ id: "q01", status: "same", notes: [] }]);
  });
  it("asks for a reread when the quote survives but the passage around it changed", () => {
    const [r] = status([ch("limits", 0, "CPU time | 10 ms, or 20 ms on request")]);
    expect(r.status).toBe("reread");
  });
  it("blocks when the quote is gone", () => {
    const [r] = status([ch("limits", 0, "CPU time | 20 ms")]);
    expect(r.status).toBe("broken");
    expect(r.notes.join()).toMatch(/quote gone/);
  });
  it("blocks and names the new page when the quote moved", () => {
    const [r] = status([ch("limits", 0, "see pricing"), ch("pricing", 0, "CPU time | 10 ms")]);
    expect(r.status).toBe("broken");
    expect(r.notes.join()).toContain(`${B}pricing/`);
  });
  it("blocks when an expected page is gone even if no quote pointed at it", () => {
    const c = kase("q01", [["limits", "10 ms"]], { expected_sources: [`${B}limits/`, `${B}other/`] });
    const [r] = status([ch("limits", 0, "CPU time | 10 ms")], c);
    expect(r.status).toBe("broken");
    expect(r.notes.join()).toContain(`${B}other/`);
  });
  it("asks for a reread when any passage holding the quote changed", () => {
    const o = [ch("limits", 0, "10 ms here"), ch("limits", 1, "10 ms there")];
    const n = [ch("limits", 0, "10 ms here"), ch("limits", 1, "10 ms there, edited")];
    expect(checkKey([kase("q01", [["limits", "10 ms"]])], o, n)[0].status).toBe("reread");
  });
  it("always asks a person about questions the docs should not answer", () => {
    const [r] = status(old, kase("q20", [], { should_decline: true, key_facts: [], expected_sources: [], evidence: [] }));
    expect(r).toMatchObject({ id: "q20", status: "decline" });
  });
});

describe("shrinkProblems", () => {
  it("allows a 10% drop and growth", () => {
    expect(shrinkProblems({ pages: 100, chunks: 1000 }, { pages: 90, chunks: 900 })).toEqual([]);
    expect(shrinkProblems({ pages: 100, chunks: 1000 }, { pages: 150, chunks: 2000 })).toEqual([]);
  });
  it("blocks a bigger drop in either count", () => {
    expect(shrinkProblems({ pages: 100, chunks: 1000 }, { pages: 89, chunks: 899 })).toHaveLength(2);
  });
});

describe("compareStored", () => {
  const want = [ch("a", 0, "one"), ch("a", 1, "two")];
  const row = (c: Chunk) => ({ id: c.id, url: c.url, page_title: c.pageTitle, heading_path: JSON.stringify(c.headingPath), anchor: c.anchor, text: c.text });
  it("passes an exact copy in any order", () => {
    expect(compareStored(want, [row(want[1]), row(want[0])])).toEqual([]);
  });
  it("catches a leftover passage that upstream deleted", () => {
    expect(compareStored(want, [...want.map(row), row(ch("gone", 0, "old"))]).join()).toMatch(/1 .*not in the new docs/);
  });
  it("catches missing and altered passages", () => {
    const p = compareStored(want, [{ ...row(want[0]), text: "ONE" }]).join();
    expect(p).toMatch(/1 .*missing/);
    expect(p).toMatch(/1 .*differ/);
  });
});

const LIVE = readFileSync(new URL("../wrangler.jsonc", import.meta.url), "utf8");
const NEW = { name: "workers-docs-qa-20261214-abc1234", databaseId: "11111111-2222-3333-4444-555555555555", commit: "b".repeat(40) };

describe("bindings", () => {
  it("names resources by docs date and commit", () => {
    expect(resourceName("2026-12-14T09:00:00Z", "abc1234def")).toBe("workers-docs-qa-20261214-abc1234");
  });
  it("changes only the bindings and the docs version in the live config", () => {
    const before = JSON.parse(LIVE);
    const after = JSON.parse(setBindings(LIVE, NEW));
    expect(after.vectorize[0].index_name).toBe(NEW.name);
    expect(after.d1_databases[0]).toMatchObject({ database_name: NEW.name, database_id: NEW.databaseId, binding: "DB", remote: true });
    expect(after.vars.DOCS_COMMIT).toBe(NEW.commit);
    after.vars.DOCS_COMMIT = before.vars.DOCS_COMMIT;
    after.vectorize = before.vectorize;
    after.d1_databases = before.d1_databases;
    expect(after).toEqual(before); // the Worker name, limits and budget stay put
  });
  it("refuses a config it does not recognise", () => {
    expect(() => setBindings(LIVE.replace('"index_name"', '"indexName"'), NEW)).toThrow(/index_name/);
  });
  it("gives the test config its own Worker name so a stray deploy can't replace the live app", () => {
    const next = JSON.parse(nextConfig(LIVE, NEW));
    expect(next.name).toBe(NEW.name);
    expect(next.vectorize[0].index_name).toBe(NEW.name);
  });
  it("refuses to write a test config that would keep the live Worker's name", () => {
    expect(() => nextConfig(LIVE.replace('"name": "workers-docs-qa"', '"name" : "workers-docs-qa"'), NEW)).toThrow(/Worker name/);
  });
  it("never picks a name that is already in use, because an existing copy may be the live one", () => {
    expect(freeName("x", [])).toBe("x");
    expect(freeName("x", ["x", "x-2", "y"])).toBe("x-3");
  });
});

describe("setDocsVersion", () => {
  const a = { commit: "a".repeat(40), committedAt: "2026-12-09T21:35:49Z" }, b = { commit: "b".repeat(40), committedAt: "2026-12-14T01:00:00Z" };
  it("replaces full and short commits and the date", () => {
    const html = `<a href="https://github.com/x/tree/${a.commit}">commit aaaaaaa</a> <time datetime="2026-12-09">9 December 2026</time>`;
    expect(setDocsVersion(html, a, b)).toBe(
      `<a href="https://github.com/x/tree/${b.commit}">commit bbbbbbb</a> <time datetime="2026-12-14">14 December 2026</time>`);
  });
  it("refuses text that does not mention the old commit", () => {
    expect(() => setDocsVersion("no commit here", a, b)).toThrow(/aaaaaaa/);
  });
  it("the real page, README and Worker config all name the manifest's docs version", () => {
    const m = JSON.parse(readFileSync(new URL("../data/manifest.json", import.meta.url), "utf8"));
    for (const f of ["../public/index.html", "../README.md"]) {
      const text = readFileSync(new URL(f, import.meta.url), "utf8");
      expect(text).toContain(m.commit);
      expect(text).toContain(longDate(m.committedAt));
    }
    expect(JSON.parse(LIVE).vars.DOCS_COMMIT).toBe(m.commit);
  });
});

describe("promoteBlockers", () => {
  const ok = {
    commit: "b".repeat(40), liveCommit: "a".repeat(40), shrink: [], key: [{ id: "q01", status: "same" as const, notes: [] }],
    staged: { commit: "b".repeat(40), chunksSha: "s1" }, chunksSha: "s1", run: [], rereadDone: [],
  };
  it("lets a fully checked refresh through", () => expect(promoteBlockers(ok)).toEqual([]));
  it.each([
    ["not staged", { staged: undefined }, /stage/],
    ["staged from other passages", { chunksSha: "s2" }, /stage/],
    ["broken answer key", { key: [{ id: "q07", status: "broken" as const, notes: [] }] }, /q07/],
    ["big shrink", { shrink: ["pages fell"] }, /pages fell/],
    ["problems in the eval run", { run: ["q01 rep1 is missing"] }, /q01 rep1 is missing/],
    ["changed context nobody reread", { key: [{ id: "q02", status: "reread" as const, notes: [] }] }, /--reread q02/],
    ["already live", { liveCommit: "b".repeat(40) }, /already/],
  ])("blocks: %s", (_n, over, want) => expect(promoteBlockers({ ...ok, ...over }).join()).toMatch(want));
  it("accepts changed context once a person has confirmed rereading it", () => {
    expect(promoteBlockers({ ...ok, key: [{ id: "q02", status: "reread", notes: [] }], rereadDone: ["q02"] })).toEqual([]);
  });
});

describe("runProblems", () => {
  const docs = "b".repeat(40);
  const chunks = [ch("a", 0, "CPU time is 10 ms per request")];
  const config = { k: 10, mode: "hybrid" as const, dedupe: true, effort: "low", rrfK: 60, docs };
  const row = (prompt_id: string, rep: number, over = {}) => ({
    prompt_id, rep, model: "haiku",
    answer: { config, retrieved: [{ id: chunks[0].id, url: chunks[0].url }], sources: [{ url: chunks[0].url, quotes: ["10 ms per"] }], ...over },
  });
  const want = { ids: ["q01", "q02"], reps: 2, model: "haiku", config, chunks };
  const full = () => [row("q01", 0), row("q01", 1), row("q02", 0), row("q02", 1)];
  it("accepts a complete run on these docs", () => expect(runProblems(full(), want)).toEqual([]));
  it("is not fooled by extra repeats standing in for a missing question", () => {
    expect(runProblems([row("q01", 0), row("q01", 1), row("q01", 2), row("q02", 0)], want).join()).toMatch(/q02 rep1/);
  });
  it.each([
    ["a row from other docs", { config: { ...config, docs: "a".repeat(40) } }, /settings/],
    ["a row with other search settings", { config: { ...config, k: 8 } }, /settings/],
    ["a made-up (synthetic) row", { config: undefined }, /settings/],
    ["a retrieved passage that isn't in this copy", { retrieved: [{ id: "zz", url: chunks[0].url }] }, /not in this copy/],
    ["an id that now belongs to another page", { retrieved: [{ id: chunks[0].id, url: "https://x/" }] }, /not in this copy/],
    ["a quote that isn't in this copy", { sources: [{ url: chunks[0].url, quotes: ["20 ms"] }] }, /not in this copy/],
  ])("rejects %s", (_n, over, why) => {
    const rows = full();
    rows[3] = row("q02", 1, over) as (typeof rows)[number];
    expect(runProblems(rows, want).join()).toMatch(why);
  });
  it("rejects answers from another model", () => {
    const rows = full();
    rows[0].model = "opus";
    expect(runProblems(rows, want).join()).toMatch(/opus/);
  });
});

describe("renderReport", () => {
  it("puts broken entries first and says plainly when nothing blocks", () => {
    const diff = diffDocs([ch("a", 0, "x")], [ch("a", 0, "y")]);
    const m = (commit: string) => ({ commit, committedAt: "2026-12-14T00:00:00Z", pages: 1, chunks: 1 });
    const base = { live: m("a".repeat(40)), next: m("b".repeat(40)), diff, shrink: [], declineQuestions: new Map([["q20", "Will prices rise?"]]) };
    const bad = renderReport({ ...base, key: [{ id: "q01", status: "reread", notes: ["n1"] }, { id: "q02", status: "broken", notes: ["n2"] }] });
    expect(bad.indexOf("q02")).toBeLessThan(bad.indexOf("q01"));
    expect(bad).toMatch(/Blocked/);
    const good = renderReport({ ...base, key: [{ id: "q20", status: "decline", notes: [] }] });
    expect(good).toMatch(/Nothing blocks/);
    expect(good).toContain("Will prices rise?");
  });
});
