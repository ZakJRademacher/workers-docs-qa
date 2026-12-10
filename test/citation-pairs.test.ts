import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";

const SUPPORT = ["supported", "partial", "unsupported"];
const pairs = readFileSync("evals/citation-pairs.jsonl", "utf8").trim().split(/\r?\n/).map((l) => JSON.parse(l));

describe("citation known-answer pairs", () => {
  it("has 8 pairs with unique ids and valid verdicts", () => {
    expect(pairs).toHaveLength(8);
    expect(new Set(pairs.map((p) => p.id)).size).toBe(8);
    for (const p of pairs) {
      expect(SUPPORT).toContain(p.expect);
      expect(p.claim.length).toBeGreaterThan(0);
      expect(p.quotes.length).toBeGreaterThan(0);
      for (const q of p.quotes) expect(q.quote.trim().length).toBeGreaterThan(0);
    }
  });
  it.skipIf(!existsSync("data/chunks.jsonl"))("every quote appears verbatim in the corpus", () => {
    const texts = readFileSync("data/chunks.jsonl", "utf8").trim().split(/\r?\n/).map((l) => JSON.parse(l).text as string);
    for (const p of pairs) for (const q of p.quotes) expect(texts.some((t) => t.includes(q.quote)), p.id).toBe(true);
  });
});
