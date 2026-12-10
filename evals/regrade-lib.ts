import type Anthropic from "@anthropic-ai/sdk";
import type { Answer } from "../src/types";
import type { EvalCase } from "./cases";
import { checkCitations } from "./citations";
import { gradeV2, judgeV2 } from "./grade";
import { estimateCost, rowKey } from "./run-lib";
import type { ResultRow, V2Row } from "./types";

/** Rows whose key is not yet in `done`, in file order. */
export function pendingRows(rows: ResultRow[], done: Set<string>): ResultRow[] {
  return rows.filter((r) => !done.has(rowKey(r.prompt_id, r.rep)));
}

/** Grade one saved answer with judge v2 and the citation checker. Throws if either grader fails. */
export async function regradeRow(client: Pick<Anthropic, "messages">, c: EvalCase, r: ResultRow): Promise<V2Row> {
  const answer = r.answer as Answer;
  const j = await judgeV2(client, c, answer);
  const citations = await checkCitations(client, answer);
  return {
    prompt_id: r.prompt_id, rep: r.rep, split: r.split,
    judge: { verdict: j.verdict, declined: j.declined, reason: j.reason, model: j.model, usage: j.usage },
    grade: gradeV2(c, j),
    citations,
  };
}

/** Two grader calls per row, at the judge-only estimate. */
export function estimateRegradeCost(n: number): number {
  return 2 * estimateCost(n, 1, "none");
}
