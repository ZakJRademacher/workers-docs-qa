import type { Grade } from "./grade";
import type { TokenUsage } from "./prices";
import type { CitationResult } from "./citations";

/** One line of evals/results/<variant>/results.jsonl, as written by evals/run.ts. */
export interface ResultRow {
  prompt_id: string;
  rep: number;
  split: string;
  tags: string[];
  status: "ok" | "truncated";
  grade: Grade;
  judge: { verdict: string; declined: boolean; reason: string; model: string; usage: TokenUsage };
  model: string;
  usage: TokenUsage;
  latency_s: number;
  first_token_s: number;
  prompt?: string;
  answer?: unknown;
}

/** One line of errors.jsonl. */
export interface ErrorRow { prompt_id: string; rep: number; class: string; message: string; retries: number }

/** One line of grades-v2.jsonl: grader v2 verdict plus citation check for one saved answer. */
export interface V2Row {
  prompt_id: string;
  rep: number;
  split: string;
  judge: { verdict: string; declined: boolean; reason: string; model: string; usage: TokenUsage };
  grade: Pick<Grade, "correct" | "correct_strict" | "declined_ok">;
  citations: CitationResult;
}
