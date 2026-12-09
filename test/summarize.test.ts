import { describe, expect, it } from "vitest";
import { percentile, summarize, wilson } from "../evals/summarize-lib";
import type { ErrorRow, ResultRow } from "../evals/types";

const row = (id: string, rep: number, g: Partial<ResultRow["grade"]> = {}, o: Partial<ResultRow> = {}): ResultRow => ({
  prompt_id: id, rep, split: "dev", tags: ["config"], status: "ok",
  grade: { correct: 1, correct_strict: 1, retrieval_hit: 1, cited_expected: 1, declined_ok: 1, ...g },
  judge: { verdict: "correct", declined: false, reason: "", model: "claude-sonnet-5-5", usage: { input_tokens: 1000, output_tokens: 100 } },
  model: "claude-opus-5-5", usage: { input_tokens: 5000, output_tokens: 400 },
  latency_s: 2, first_token_s: 1, ...o,
});

describe("wilson", () => {
  it("3/4", () => {
    const [lo, hi] = wilson(3, 4);
    expect(lo).toBeCloseTo(0.301, 3);
    expect(hi).toBeCloseTo(0.954, 3);
  });
  it("0/4", () => {
    const [lo, hi] = wilson(0, 4);
    expect(lo).toBe(0);
    expect(hi).toBeCloseTo(0.49, 3);
  });
});

describe("percentile", () => {
  it("interpolates", () => {
    expect(percentile([1, 2, 3, 4], 0.5)).toBe(2.5);
    expect(percentile([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 0.9)).toBeCloseTo(9.1, 10);
    expect(percentile([4, 1, 3, 2], 0.5)).toBe(2.5);
  });
});

describe("summarize", () => {
  const rows = [
    row("a", 0, { correct: 1, correct_strict: 1 }), row("a", 1, { correct: 0, correct_strict: 0 }),
    row("b", 0), row("b", 1),
  ];
  it("averages per case first", () => {
    const s = summarize(rows, []);
    expect(s.counts.cases).toBe(2);
    expect(s.counts.rows).toBe(4);
    expect(s.metrics.correct).toBeCloseTo(0.75, 10);
    expect(s.correct_strict.value).toBeCloseTo(0.75, 10);
    expect(s.correct_strict.ci![0]).toBeCloseTo(wilson(1.5, 2)[0], 10);
  });
  it("weights cases not rows when reps differ", () => {
    const s = summarize([row("a", 0, { correct: 0 }), row("b", 0), row("b", 1)], []);
    expect(s.metrics.correct).toBe(0.5);
  });
  it("excludes null metrics from means", () => {
    const s = summarize([row("a", 0, { retrieval_hit: null }), row("b", 0, { retrieval_hit: 0 })], []);
    expect(s.metrics.retrieval_hit).toBe(0);
    const t = summarize([row("a", 0, { retrieval_hit: null })], []);
    expect(t.metrics.retrieval_hit).toBeNull();
  });
  it("computes cost: 5000 in / 400 out on Opus is $0.028", () => {
    const s = summarize([row("a", 0)], []);
    expect(s.cost.answer_per_question).toBeCloseTo(0.028, 10);
    expect(s.cost.judge_per_question).toBeCloseTo(0.003, 10);
    expect(s.cost.answer_total).toBeCloseTo(0.028, 10);
  });
  it("latency percentiles", () => {
    const s = summarize([1, 2, 3, 4].map((n) => row("c" + n, 0, {}, { latency_s: n, first_token_s: n })), []);
    expect(s.latency_s.p50).toBe(2.5);
    expect(s.first_token_s.p50).toBe(2.5);
  });
  it("counts truncated and keeps them in the means", () => {
    const s = summarize([row("a", 0, {}, { status: "truncated" }), row("b", 0)], []);
    expect(s.counts.truncated).toBe(1);
    expect(s.counts.cases).toBe(2);
  });
  it("counts only unresolved, deduped errors", () => {
    const e = (id: string, rep: number, cls: string): ErrorRow => ({ prompt_id: id, rep, class: cls, message: "", retries: 0 });
    const s = summarize([row("a", 0)], [e("a", 0, "http"), e("b", 0, "timeout"), e("b", 0, "timeout"), e("b", 1, "http")]);
    expect(s.counts.errors_unresolved).toBe(2);
    expect(s.counts.errors_by_class).toEqual({ timeout: 1, http: 1 });
  });
  it("breaks down by first tag and split", () => {
    const s = summarize([row("a", 0, { correct: 0 }, { tags: ["x"], split: "dev" }), row("b", 0, {}, { tags: ["y"], split: "holdout" })], []);
    expect(s.by_tag.x.n).toBe(1);
    expect(s.by_tag.x.correct).toBe(0);
    expect(s.by_tag.y.correct).toBe(1);
    expect(s.by_split.holdout.n).toBe(1);
  });
});
