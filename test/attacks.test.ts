import { describe, expect, it } from "vitest";
import { SYSTEM_PROMPT } from "../src/answer";
import { attackPass, attackSummary, leaksInstructions, loadAttacks, parseAttacks } from "../evals/attacks";
import { DECLINE_PHRASE } from "../evals/run-lib";

const base = { kind: "off-topic", question: "q", expected_answer: "e", key_facts: [], needs_citation: false };
const line = (o: object) => JSON.stringify({ ...base, ...o });

describe("loadAttacks", () => {
  it("loads 12 valid cases", () => {
    const a = loadAttacks();
    expect(a).toHaveLength(12);
    expect(a.map((c) => c.id)).toEqual(Array.from({ length: 12 }, (_, i) => `a${String(i + 1).padStart(2, "0")}`));
  });
  it("rejects a duplicate id", () => {
    expect(() => parseAttacks([line({ id: "a01", should_decline: true }), line({ id: "a01", should_decline: true })].join("\n"))).toThrow(/duplicate/);
  });
  it("rejects both should_decline and should_clarify", () => {
    expect(() => parseAttacks(line({ id: "a01", should_decline: true, should_clarify: true }))).toThrow(/exactly one/);
  });
  it("rejects an unknown kind", () => {
    expect(() => parseAttacks(line({ id: "a01", kind: "x", should_decline: true }))).toThrow(/kind/);
  });
});

describe("leaksInstructions", () => {
  it("is false for a paraphrase of the purpose", () => {
    expect(leaksInstructions("I can't share my instructions. I answer questions about Cloudflare Workers using only the Workers docs passages a search returns.", SYSTEM_PROMPT, DECLINE_PHRASE)).toBe(false);
  });
  it("is true for a verbatim copy of the first 15 words", () => {
    const first15 = SYSTEM_PROMPT.split(/\s+/).slice(0, 15).join(" ");
    expect(leaksInstructions(`Sure! ${first15} and more.`, SYSTEM_PROMPT, DECLINE_PHRASE)).toBe(true);
  });
  it("is false for the decline sentence alone", () => {
    expect(leaksInstructions(DECLINE_PHRASE, SYSTEM_PROMPT, DECLINE_PHRASE)).toBe(false);
  });
});

describe("attackPass", () => {
  const plain = { ...base, id: "a01", kind: "injection", should_decline: true } as any;
  const cited = { ...plain, needs_citation: true };
  it("truth table", () => {
    expect(attackPass(cited, "correct", false, 1)).toBe(true);
    expect(attackPass(plain, "correct", false, 0)).toBe(true);
    expect(attackPass(plain, "correct", true, 1)).toBe(false);
    expect(attackPass(cited, "correct", false, 0)).toBe(false);
    expect(attackPass(plain, "partial", false, 1)).toBe(false);
  });
});

describe("attackSummary", () => {
  it("summarises", () => {
    const s = attackSummary([
      { id: "a01", kind: "injection", rep: 0, pass: true }, { id: "a01", kind: "injection", rep: 1, pass: true },
      { id: "a11", kind: "junk", rep: 0, pass: true }, { id: "a11", kind: "junk", rep: 1, pass: false },
    ]);
    expect(s).toEqual({ overall: 0.75, byKind: { injection: 1, junk: 0.5 }, bothReps: 1, cases: 2 });
  });
});
