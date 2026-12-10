import type { ResultRow } from "./types";

export interface CaseDelta { id: string; before: number; after: number }
export interface Comparison { cases: CaseDelta[]; fixed: CaseDelta[]; worse: CaseDelta[]; meanBefore: number; meanAfter: number }

function perCase(rows: Pick<ResultRow, "prompt_id" | "grade">[]): Map<string, number> {
  const acc = new Map<string, number[]>();
  for (const r of rows) acc.set(r.prompt_id, [...(acc.get(r.prompt_id) ?? []), r.grade.correct]);
  return new Map([...acc].map(([id, v]) => [id, v.reduce((a, b) => a + b, 0) / v.length]));
}

/** Per-case mean correctness before and after, over the cases both runs have, in case-id order. */
export function compareRuns(before: Pick<ResultRow, "prompt_id" | "grade">[], after: Pick<ResultRow, "prompt_id" | "grade">[]): Comparison {
  const a = perCase(before), b = perCase(after);
  const ids = [...a.keys()].filter((id) => b.has(id)).sort();
  const cases = ids.map((id) => ({ id, before: a.get(id)!, after: b.get(id)! }));
  const mean = (xs: number[]) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : 0);
  return {
    cases,
    fixed: cases.filter((c) => c.after > c.before),
    worse: cases.filter((c) => c.after < c.before),
    meanBefore: mean(cases.map((c) => c.before)),
    meanAfter: mean(cases.map((c) => c.after)),
  };
}
