import { describe, expect, it } from "vitest";
import { ftsQuery, rrf } from "../src/keyword";

describe("ftsQuery", () => {
  it("quotes lowercased tokens and joins with OR, dropping stopwords", () => {
    expect(ftsQuery("How do I set the Compatibility_Date?")).toBe('"set" OR "compatibility_date"');
  });
  it("keeps snake_case tokens whole and dedupes", () => {
    expect(ftsQuery("cpu_ms cpu_ms limit")).toBe('"cpu_ms" OR "limit"');
  });
  it("neutralises FTS operators and quotes", () => {
    expect(ftsQuery("--tag")).toBe('"tag"');
    expect(ftsQuery('"x" NEAR y*')).toBe('"near"');
    expect(ftsQuery("a:b")).toBe(null); // single-char tokens dropped
    expect(ftsQuery("foo:bar (baz) AND -qux")).toBe('"foo" OR "bar" OR "baz" OR "qux"');
  });
  it("never emits a quote inside a token", () => {
    const q = ftsQuery('say "hi" \' \ ; DROP')!;
    for (const part of q.split(" OR ")) expect(part).toMatch(/^"[a-z0-9_]+"$/);
  });
  it("returns null for stopword-only or punctuation-only input", () => {
    expect(ftsQuery("How do I?")).toBeNull();
    expect(ftsQuery("what is the")).toBeNull();
    expect(ftsQuery("?!... --")).toBeNull();
    expect(ftsQuery("")).toBeNull();
  });
});

describe("rrf", () => {
  it("scores 1/(k+rank) summed across lists", () => {
    // a: 1/61+1/62, b: 1/62+1/61 -> tie, first seen wins; c: 1/63; d: 1/63
    expect(rrf([["a", "b", "c"], ["b", "a", "d"]])).toEqual(["a", "b", "c", "d"]);
  });
  it("overlap beats a single high rank", () => {
    // x: 1/61 ; y: 1/62+1/62 = 0.03226 > 0.01639
    expect(rrf([["x", "y"], ["z", "y"]])).toEqual(["y", "x", "z"]);
  });
  it("uses custom k", () => {
    // k=1: a: 1/2 ; b: 1/3 + 1/2 ... lists [a,b],[b]
    expect(rrf([["a", "b"], ["b"]], 1)).toEqual(["b", "a"]);
  });
  it("handles empty lists", () => {
    expect(rrf([[], []])).toEqual([]);
    expect(rrf([["a"], []])).toEqual(["a"]);
  });
});
