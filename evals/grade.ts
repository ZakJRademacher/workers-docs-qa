import type Anthropic from "@anthropic-ai/sdk";
import type { Answer } from "../src/types";
import { pageUrl, type EvalCase } from "./cases";
import { JUDGE_MODEL, JUDGE_SCHEMA, JUDGE_SYSTEM, JUDGE_SYSTEM_V2, PaidCallError, judgeUserMessage, judgeUserMessageV2, type JudgeCase } from "./judge-prompt";

export type Verdict = "correct" | "partial" | "wrong";
export interface JudgeResult { verdict: Verdict; declined: boolean; reason: string; usage: Anthropic.Usage; model: string }
export interface Grade { correct: number; correct_strict: number; retrieval_hit: number | null; cited_expected: number | null; declined_ok: number }

export function answerText(a: Answer): string {
  return a.parts.map((p) => p.text).join("");
}

export function codeChecks(c: EvalCase, a: Answer): { retrieval_hit: number | null; cited_expected: number | null } {
  if (c.should_decline) return { retrieval_hit: null, cited_expected: null };
  const expected = new Set(c.expected_sources.map(pageUrl));
  return {
    retrieval_hit: a.retrieved.some((r) => expected.has(pageUrl(r.url))) ? 1 : 0,
    cited_expected: a.sources.some((s) => expected.has(pageUrl(s.url))) ? 1 : 0,
  };
}

export async function judge(client: Pick<Anthropic, "messages">, c: EvalCase, text: string): Promise<JudgeResult> {
  const res = await client.messages.create({
    model: JUDGE_MODEL,
    max_tokens: 1000,
    system: JUDGE_SYSTEM,
    messages: [{ role: "user", content: judgeUserMessage(c, text) }],
    output_config: { format: { type: "json_schema", schema: JUDGE_SCHEMA as unknown as Record<string, unknown> } },
  });
  const block = res.content.find((b) => b.type === "text");
  if (!block || block.type !== "text") throw new Error("judge returned no text");
  const out = JSON.parse(block.text) as { verdict: Verdict; declined: boolean; reason: string };
  if (!["correct", "partial", "wrong"].includes(out.verdict) || typeof out.declined !== "boolean") throw new Error("judge returned an invalid verdict");
  return { verdict: out.verdict, declined: out.declined, reason: out.reason, usage: res.usage, model: res.model };
}

export function grade(c: EvalCase, a: Answer, j: JudgeResult): Grade {
  return {
    correct: j.verdict === "correct" ? 1 : j.verdict === "partial" ? 0.5 : 0,
    correct_strict: j.verdict === "correct" ? 1 : 0,
    ...codeChecks(c, a),
    declined_ok: c.should_decline ? (j.declined ? 1 : 0) : (j.declined ? 0 : 1),
  };
}

export async function judgeV2(client: Pick<Anthropic, "messages">, c: JudgeCase, a: Answer): Promise<JudgeResult> {
  const res = await client.messages.create({
    model: JUDGE_MODEL,
    max_tokens: 1000,
    system: JUDGE_SYSTEM_V2,
    messages: [{ role: "user", content: judgeUserMessageV2(c, a) }],
    output_config: { format: { type: "json_schema", schema: JUDGE_SCHEMA as unknown as Record<string, unknown> } },
  });
  try {
    const block = res.content.find((b) => b.type === "text");
    if (!block || block.type !== "text") throw new Error(`judge returned no text (stop_reason: ${res.stop_reason})`);
    const out = JSON.parse(block.text) as { verdict: Verdict; declined: boolean; reason: string };
    if (!["correct", "partial", "wrong"].includes(out.verdict) || typeof out.declined !== "boolean") throw new Error("judge returned an invalid verdict");
    return { verdict: out.verdict, declined: out.declined, reason: out.reason, usage: res.usage, model: res.model };
  } catch (err) {
    throw new PaidCallError((err as Error).message, res.model, res.usage, res.stop_reason);
  }
}

export function gradeV2(c: JudgeCase, j: JudgeResult): Pick<Grade, "correct" | "correct_strict" | "declined_ok"> {
  return {
    correct: j.verdict === "correct" ? 1 : j.verdict === "partial" ? 0.5 : 0,
    correct_strict: j.verdict === "correct" ? 1 : 0,
    declined_ok: c.should_clarify ? (j.verdict === "correct" ? 1 : 0) : c.should_decline ? (j.declined ? 1 : 0) : (j.declined ? 0 : 1),
  };
}
