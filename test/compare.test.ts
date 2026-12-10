import { describe, expect, it } from "vitest";
import { compareRuns } from "../evals/compare-lib";

const r = (id: string, rep: number, correct: number, split = "dev") => ({ prompt_id: id, rep, split, grade: { correct } }) as any;

describe("compareRuns", () => {
  const before = [r("q01", 0, 1), r("q01", 1, 1), r("q02", 0, 0), r("q02", 1, 0.5), r("q03", 0, 1), r("q09", 0, 1, "holdout")];
  const after = [r("q01", 0, 0.5), r("q01", 1, 1), r("q02", 0, 1), r("q02", 1, 1), r("q03", 0, 1), r("q04", 0, 1)];
  const c = compareRuns(before, after);

  it("compares only cases present in both runs, averaging reps per case", () => {
    expect(c.cases.map((x) => x.id)).toEqual(["q01", "q02", "q03"]);
    expect(c.cases[0]).toEqual({ id: "q01", before: 1, after: 0.75 });
    expect(c.cases[1]).toEqual({ id: "q02", before: 0.25, after: 1 });
  });

  it("lists fixed and made-worse cases", () => {
    expect(c.fixed.map((x) => x.id)).toEqual(["q02"]);
    expect(c.worse.map((x) => x.id)).toEqual(["q01"]);
  });

  it("reports the mean over the shared cases", () => {
    expect(c.meanBefore).toBeCloseTo((1 + 0.25 + 1) / 3);
    expect(c.meanAfter).toBeCloseTo((0.75 + 1 + 1) / 3);
  });
});
