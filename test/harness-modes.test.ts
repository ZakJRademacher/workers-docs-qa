import { describe, expect, it } from "vitest";
import type { EvalCase } from "../evals/cases";
import { costUsd } from "../evals/prices";
import { estimateCost, syntheticAnswer } from "../evals/run-lib";
import { renderReview } from "../evals/review-lib";
import { answerText } from "../evals/grade";
import { summarize } from "../evals/summarize-lib";
import type { ResultRow } from "../evals/types";

const c: EvalCase = {
  id: "q01", split: "dev", tags: ["limits"], question: "What is the limit?",
  expected_answer: "The limit is 128 MB.", key_facts: ["128 MB"],
  expected_sources: ["https://developers.cloudflare.com/workers/platform/limits/"], should_decline: false,
};
const decline: EvalCase = { ...c, id: "q02", tags: ["decline"], expected_answer: "n/a", key_facts: [], expected_sources: [], should_decline: true };

describe("syntheticAnswer", () => {
  it("oracle uses the expected answer and sources", () => {
    const a = syntheticAnswer(c, "oracle");
    expect(answerText(a)).toBe("The limit is 128 MB.");
    expect(a.sources).toHaveLength(1);
    expect(a.sources[0]).toMatchObject({ n: 1, url: c.expected_sources[0], title: c.expected_sources[0] });
    expect(a.retrieved).toEqual([{ id: c.expected_sources[0], url: c.expected_sources[0], title: c.expected_sources[0] }]);
    expect(a.model).toBe("none");
    expect(a.stopReason).toBe("end_turn");
    expect(a.usage).toEqual({ input_tokens: 0, output_tokens: 0 });
    expect(a.firstTokenMs).toBe(0);
    expect(a.totalMs).toBe(0);
  });
  it("oracle on a decline case uses the fixed phrase", () => {
    const a = syntheticAnswer(decline, "oracle");
    expect(answerText(a)).toBe("The Workers docs I searched don't cover that.");
    expect(a.sources).toEqual([]);
  });
  it("null is empty", () => {
    const a = syntheticAnswer(c, "null");
    expect(answerText(a)).toBe("");
    expect(a.sources).toEqual([]);
    expect(a.retrieved).toEqual([]);
    expect(a.model).toBe("none");
  });
});

describe("none model", () => {
  it("costs nothing and projects judge cost only", () => {
    expect(costUsd("none", { input_tokens: 10, output_tokens: 10 })).toBe(0);
    expect(estimateCost(10, 1, "none")).toBeCloseTo(estimateCost(10, 1, "claude-sonnet-5-5") - 10 * costUsd("claude-sonnet-5-5", { input_tokens: 6500, output_tokens: 700 }), 10);
  });
});

describe("renderReview", () => {
  const a = syntheticAnswer(c, "oracle");
  const row: ResultRow = {
    prompt_id: "q01", rep: 0, split: "dev", tags: ["limits"], status: "ok", prompt: c.question, answer: a,
    grade: { correct: 1, correct_strict: 1, retrieval_hit: 1, cited_expected: 0, declined_ok: 1 },
    judge: { verdict: "correct", declined: false, reason: "States 128 MB.", model: "claude-sonnet-5-5", usage: { input_tokens: 1, output_tokens: 1 } },
    model: "none", usage: { input_tokens: 0, output_tokens: 0 }, latency_s: 0, first_token_s: 0,
  };
  it("renders header and a case block", () => {
    const md = renderReview("pilot", [c], [row], summarize([row], []));
    expect(md).toContain("# Review: pilot");
    expect(md).toContain("Cases: 1");
    expect(md).toContain("## q01 rep 0");
    expect(md).toContain("What is the limit?");
    expect(md).toContain("> The limit is 128 MB.");
    expect(md).toContain("1. " + c.expected_sources[0]);
    expect(md).toContain("128 MB");
    expect(md).toContain("Verdict: correct");
    expect(md).toContain("Declined: no");
    expect(md).toContain("States 128 MB.");
    expect(md).toContain("retrieval_hit: 1");
    expect(md).toContain("cited_expected: 0");
  });
  it("quotes multi-line answers line by line", () => {
    const r2 = { ...row, answer: { ...a, parts: [{ text: "line one\n\nline two", sources: [] }] } };
    const md = renderReview("pilot", [c], [r2], summarize([r2], []));
    expect(md).toContain("> line one\n>\n> line two");
  });
});
