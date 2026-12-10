import { describe, it, expect } from "vitest";
import { validateCases, type EvalCase } from "../evals/cases";

const known = new Set(["https://developers.cloudflare.com/workers/platform/limits/", "https://developers.cloudflare.com/workers/wrangler/configuration/"]);
const P1 = "https://developers.cloudflare.com/workers/platform/limits/";

function mk(id: string, split: "dev" | "holdout", extra: Partial<EvalCase> = {}): EvalCase {
  return { id, split, tags: ["limits"], question: "q?", expected_answer: "a.", key_facts: ["f"], expected_sources: [P1], should_decline: false, ...extra };
}
function decline(id: string, split: "dev" | "holdout"): EvalCase {
  return mk(id, split, { tags: ["decline"], key_facts: [], expected_sources: [], should_decline: true });
}
// 20 dev + 10 holdout, 2 declines in each split
function valid(): EvalCase[] {
  const out: EvalCase[] = [];
  for (let i = 1; i <= 30; i++) {
    const id = "q" + String(i).padStart(2, "0");
    const split = i <= 20 ? "dev" : "holdout";
    out.push(i === 19 || i === 20 || i === 29 || i === 30 ? decline(id, split) : mk(id, split));
  }
  return out;
}
const chunks = [{ url: P1 + "#x", text: "Free plan: 10 ms CPU time per request." }];

describe("validateCases", () => {
  it("accepts a valid set", () => expect(validateCases(valid(), known)).toEqual([]));
  it("rejects duplicate ids", () => {
    const c = valid(); c[1].id = "q01";
    expect(validateCases(c, known).join("\n")).toMatch(/duplicate id/i);
  });
  it("requires exactly 20 dev and 10 holdout", () => {
    const c = valid(); c[0].split = "holdout";
    expect(validateCases(c, known).join("\n")).toMatch(/20 dev/);
  });
  it("requires at least 4 decline cases", () => {
    const c = valid(); c[18] = mk("q19", "dev");
    expect(validateCases(c, known).join("\n")).toMatch(/at least 4/);
  });
  it("requires decline cases to have no sources or key facts", () => {
    const c = valid(); c[18].key_facts = ["x"]; c[19].expected_sources = [P1];
    const e = validateCases(c, known).join("\n");
    expect(e).toMatch(/q19.*decline/); expect(e).toMatch(/q20.*decline/);
  });
  it("requires answerable cases to have key facts and sources", () => {
    const c = valid(); c[0].key_facts = []; c[1].expected_sources = [];
    const e = validateCases(c, known).join("\n");
    expect(e).toMatch(/q01.*key fact/); expect(e).toMatch(/q02.*source/);
  });
  it("requires expected sources to be known pages", () => {
    const c = valid(); c[0].expected_sources = ["https://developers.cloudflare.com/workers/nope/"];
    expect(validateCases(c, known).join("\n")).toMatch(/q01.*unknown/);
  });
  it("requires declines in both splits", () => {
    const c = valid(); c[28] = mk("q29", "holdout"); c[29] = mk("q30", "holdout"); c[17] = decline("q18", "dev");
    expect(validateCases(c, known).join("\n")).toMatch(/both splits/);
  });
  it("rejects bad id, bad first tag", () => {
    const c = valid(); c[0].id = "x1"; c[1].tags = ["nope"];
    const e = validateCases(c, known).join("\n");
    expect(e).toMatch(/x1/); expect(e).toMatch(/q02.*tag/);
  });
  it("checks evidence quotes are exact substrings of chunk text at that page", () => {
    const c = valid(); c[0].evidence = [{ url: P1, quote: "10 ms CPU time", facts: [0] }];
    c[1].evidence = [{ url: P1, quote: "invented fact", facts: [0] }];
    const e = validateCases(c, known, chunks).join("\n");
    expect(e).not.toMatch(/q01.*evidence/); expect(e).toMatch(/q02.*evidence/);
  });
  it("requires every evidence item to have a non-empty facts array of valid key_facts indices", () => {
    const c = valid();
    c[0].evidence = [{ url: P1, quote: "a", facts: [] }];
    c[1].evidence = [{ url: P1, quote: "a", facts: [1] }];
    c[2].evidence = [{ url: P1, quote: "a" } as any];
    c[3].evidence = [{ url: P1, quote: "a", facts: [0, 0.5] }];
    c[4].evidence = [{ url: P1, quote: "a", facts: [0] }];
    const e = validateCases(c, known).join("\n");
    expect(e).toMatch(/q01.*facts/); expect(e).toMatch(/q02.*facts/); expect(e).toMatch(/q03.*facts/); expect(e).toMatch(/q04.*facts/);
    expect(e).not.toMatch(/q05.*facts/);
  });
  it("does not error when a key fact has no supporting quote", () => {
    const c = valid(); c[0].key_facts = ["a", "b"]; c[0].evidence = [{ url: P1, quote: "a", facts: [0] }];
    expect(validateCases(c, known).join("\n")).not.toMatch(/q01/);
  });
});
