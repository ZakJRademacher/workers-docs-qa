import type Anthropic from "@anthropic-ai/sdk";
import type { Answer } from "../src/types";
import type { EvalCase } from "./cases";
import { checkCitations } from "./citations";
import { gradeV2, judgeV2 } from "./grade";
import { PaidCallError } from "./judge-prompt";
import { rowKey } from "./run-lib";
import type { TokenUsage } from "./prices";
import type { ResultRow, V2Row } from "./types";

/** Rows whose key is not yet in `done`, in file order. */
export function pendingRows(rows: ResultRow[], done: Set<string>): ResultRow[] {
  return rows.filter((r) => !done.has(rowKey(r.prompt_id, r.rep)));
}

/** Grade one saved answer with judge v2 and the citation checker. Throws if either grader fails.
 *  `onSpend` is called with each paid call's model and usage as soon as it is known, even when that call's reply is then unusable. */
export async function regradeRow(
  client: Pick<Anthropic, "messages">, c: EvalCase, r: ResultRow,
  onSpend: (model: string, usage: TokenUsage) => void = () => {},
): Promise<V2Row> {
  const answer = r.answer as Answer;
  const counted = async <T>(call: () => Promise<T>, usageOf: (t: T) => { model: string | null; usage: TokenUsage | null }): Promise<T> => {
    let out: T;
    try { out = await call(); } catch (err) {
      if (err instanceof PaidCallError) onSpend(err.model, err.usage);
      throw err;
    }
    const u = usageOf(out);
    if (u.model && u.usage) onSpend(u.model, u.usage);
    return out;
  };
  const j = await counted(() => judgeV2(client, c, answer), (x) => x);
  const citations = await counted(() => checkCitations(client, answer), (x) => x);
  return {
    prompt_id: r.prompt_id, rep: r.rep, split: r.split,
    judge: { verdict: j.verdict, declined: j.declined, reason: j.reason, model: j.model, usage: j.usage },
    grade: gradeV2(c, j),
    citations,
  };
}

/** About $0.013 per row. Measured: the opus-final re-grade cost $0.769 for 60 rows ($0.0128 a row; the old two-judge-calls estimate said $0.492), because v2 prompts carry the cited quotes. */
export const REGRADE_USD_PER_ROW = 0.013;
export function estimateRegradeCost(n: number): number {
  return n * REGRADE_USD_PER_ROW;
}
