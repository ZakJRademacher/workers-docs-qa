import { describe, expect, it } from "vitest";
import { pendingRows, regradeRow, estimateRegradeCost } from "../evals/regrade-lib";
import { summarizeV2 } from "../evals/summarize-lib";
import { compareRuns } from "../evals/compare-lib";
import { wouldPassCap } from "../evals/run-lib";
import type { V2Row } from "../evals/types";

const usage = { input_tokens: 1000, output_tokens: 100 };
const c: any = { id: "q01", split: "dev", question: "Q?", should_decline: false, expected_answer: "A", key_facts: ["f"] };
const nullAnswer: any = { parts: [], sources: [], retrieved: [], model: "none", stopReason: "end_turn", usage: { input_tokens: 0, output_tokens: 0 } };
const resRow = (id: string, rep: number, answer: any = nullAnswer): any => ({ prompt_id: id, rep, split: "dev", answer });
const mockClient = (text: string): any => ({ messages: { create: async () => ({ content: [{ type: "text", text }], model: "claude-sonnet-5-5", usage }) } });

describe("pendingRows", () => {
  it("skips done keys", () => {
    const rows = [resRow("q01", 0), resRow("q01", 1), resRow("q02", 0)];
    expect(pendingRows(rows, new Set(["q01:0"])).map((r) => `${r.prompt_id}:${r.rep}`)).toEqual(["q01:1", "q02:0"]);
  });
});

describe("regradeRow", () => {
  it("grades a null-mode row without a citation call", async () => {
    const v = await regradeRow(mockClient('{"verdict":"wrong","declined":false,"reason":"r"}'), c, resRow("q01", 0));
    expect(v.citations.model).toBeNull();
    expect(v.judge.verdict).toBe("wrong");
    expect(v.grade.correct).toBe(0);
    expect(v.prompt_id).toBe("q01");
  });
  it("propagates a citation-checker failure", async () => {
    const answer = { ...nullAnswer, parts: [{ text: "x", sources: [1] }], sources: [{ n: 1, url: "u", title: "t", quotes: ["q"] }] };
    // judge returns valid JSON; checker gets the same, which lacks parts -> throws
    await expect(regradeRow(mockClient('{"verdict":"correct","declined":false,"reason":"r"}'), c, resRow("q01", 0, answer))).rejects.toThrow("citation checker returned no parts");
  });
  it("reports the judge's usage to onSpend even when the citation checker then throws", async () => {
    const answer = { ...nullAnswer, parts: [{ text: "x", sources: [1] }], sources: [{ n: 1, url: "u", title: "t", quotes: ["q"] }] };
    const spent: any[] = [];
    await expect(regradeRow(mockClient('{"verdict":"correct","declined":false,"reason":"r"}'), c, resRow("q01", 0, answer), (m, u) => spent.push([m, u]))).rejects.toThrow();
    // judge reply was valid (1 call counted); the checker's unusable reply is counted too (2nd call)
    expect(spent).toEqual([["claude-sonnet-5-5", usage], ["claude-sonnet-5-5", usage]]);
  });
  it("counts a judge reply that cannot be parsed", async () => {
    const spent: any[] = [];
    await expect(regradeRow(mockClient("not json"), c, resRow("q01", 0), (m, u) => spent.push([m, u]))).rejects.toThrow();
    expect(spent).toEqual([["claude-sonnet-5-5", usage]]);
  });
});

const v2 = (id: string, rep: number, verdict: string): V2Row => ({
  prompt_id: id, rep, split: "dev",
  judge: { verdict, declined: false, reason: "", model: "claude-sonnet-5-5", usage },
  grade: { correct: verdict === "correct" ? 1 : verdict === "partial" ? 0.5 : 0, correct_strict: verdict === "correct" ? 1 : 0, declined_ok: 0 },
  citations: { parts: [], unchecked: 0, model: null, usage: null },
});

describe("summarizeV2", () => {
  it("averages per case", () => {
    const s = summarizeV2([v2("q01", 0, "correct"), v2("q01", 1, "partial"), v2("q02", 0, "wrong"), v2("q02", 1, "wrong")]);
    expect(s.n).toBe(2);
    expect(s.correct).toBeCloseTo(0.375);
    expect(s.correct_strict).toBeCloseTo(0.25);
    expect(s.grader_cost_per_question).toBeGreaterThan(0);
  });
});

describe("compareRuns on V2 rows", () => {
  it("works", () => {
    const x = compareRuns([v2("q01", 0, "wrong")], [v2("q01", 0, "correct")]);
    expect(x.fixed.map((d) => d.id)).toEqual(["q01"]);
  });
});

describe("estimateRegradeCost", () => {
  it("is $0.013 a row, close to the measured opus-final re-grade ($0.769 for 60 rows)", () => {
    expect(estimateRegradeCost(60)).toBeCloseTo(0.78);
    expect(Math.abs(estimateRegradeCost(60) - 0.769)).toBeLessThan(0.05);
  });
});

describe("wouldPassCap", () => {
  it("stops when spent + measured + in-flight + this row would pass the cap", () => {
    expect(wouldPassCap(10, 0.5, 0, 0.5, 11.34)).toBe(false);
    expect(wouldPassCap(10, 0.8, 0, 0.5, 11.34)).toBe(true);
    expect(wouldPassCap(10, 0.3, 2, 0.5, 11.34)).toBe(true); // two rows already running count
    expect(wouldPassCap(10, 0.3, 0, 0.5, 11.34)).toBe(false);
  });
});
