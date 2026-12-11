import { describe, expect, it } from "vitest";
import { agreement, parseHandGrade, renderHandGrade } from "../evals/hand-grade-lib";
import type { EvalCase } from "../evals/cases";
import type { ResultRow } from "../evals/types";

const c = (id: string): EvalCase => ({
  id, split: "dev", tags: [], question: `Question ${id}?`, expected_answer: `Expected ${id}.`,
  key_facts: [`fact ${id}`], expected_sources: [], should_decline: false,
});
const row = (id: string, rep: number, verdict: string): ResultRow => ({
  prompt_id: id, rep, split: "dev", tags: [], status: "ok",
  grade: { correct: 1, correct_strict: 1, retrieval_hit: 1, cited_expected: 1, declined_ok: 1 },
  judge: { verdict, declined: false, reason: "JUDGE-REASON-SECRET", model: "m", usage: { input_tokens: 0, output_tokens: 0 } },
  model: "m", usage: { input_tokens: 0, output_tokens: 0 }, latency_s: 1, first_token_s: 1,
  answer: { parts: [{ text: `answer ${id} rep ${rep}`, sources: [] }], sources: [], retrieved: [], model: "m" },
});

describe("renderHandGrade", () => {
  const md = renderHandGrade("v", [c("q01"), c("q02")], [row("q02", 0, "wrong"), row("q01", 1, "partial"), row("q01", 0, "correct")]);

  it("shows rep 0 of each case in case order, with a blank grade line", () => {
    expect(md.indexOf("## q01")).toBeLessThan(md.indexOf("## q02"));
    expect(md).toContain("answer q01 rep 0");
    expect(md).not.toContain("answer q01 rep 1");
    expect(md.match(/^Zak: *$/gm)).toHaveLength(2);
  });

  it("never shows the judge's verdict or reason", () => {
    expect(md).not.toContain("JUDGE-REASON-SECRET");
    expect(md).not.toMatch(/verdict/i);
  });

  it("round-trips through the parser as ungraded", () => {
    expect(parseHandGrade(md).size).toBe(0);
  });
});

describe("parseHandGrade", () => {
  it("reads grades, ignores case and marks a trailing ? as unsure", () => {
    const g = parseHandGrade("## q01\n\nZak: Correct\n\n## q02\nZak: partial ?\n\n## q03\nZak:\n");
    expect(g.get("q01")).toEqual({ grade: "correct", unsure: false });
    expect(g.get("q02")).toEqual({ grade: "partial", unsure: true });
    expect(g.has("q03")).toBe(false);
  });

  it("accepts a trailing full stop, before or after the ?", () => {
    const g = parseHandGrade("## q01\nZak: correct.\n## q02\nZak: partial ?.\n## q03\nZak: wrong. ?\n");
    expect(g.get("q01")).toEqual({ grade: "correct", unsure: false });
    expect(g.get("q02")).toEqual({ grade: "partial", unsure: true });
    expect(g.get("q03")).toEqual({ grade: "wrong", unsure: true });
  });

  it("rejects a word that is not a grade", () => {
    expect(() => parseHandGrade("## q01\nZak: maybe\n")).toThrow(/q01/);
  });
});

describe("agreement", () => {
  const human = parseHandGrade("## q01\nZak: correct\n## q02\nZak: partial\n## q03\nZak: wrong\n## q04\nZak: correct ?\n");
  const judge = new Map([["q01", "correct"], ["q02", "wrong"], ["q03", "wrong"], ["q04", "wrong"]]);
  const a = agreement(human, judge);

  it("counts exact matches over all graded cases", () => {
    expect(a.n).toBe(4);
    expect(a.exact).toBe(2 / 4); // q01, q03
  });

  it("merges partial into wrong for the binary score", () => {
    expect(a.binary).toBe(3 / 4); // q01, q02, q03
  });

  it("scores clear-cut cases (not marked unsure) separately", () => {
    expect(a.clear_n).toBe(3);
    expect(a.clear_exact).toBe(2 / 3);
    expect(a.clear_binary).toBe(3 / 3);
  });

  it("lists disagreements", () => {
    expect(a.disagreements.map((d) => d.id)).toEqual(["q02", "q04"]);
  });
});
