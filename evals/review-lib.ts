import type { Answer } from "../src/types";
import type { EvalCase } from "./cases";
import { answerText } from "./grade";
import type { Summary } from "./summarize-lib";
import type { ResultRow } from "./types";

const pct = (v: number | null) => (v == null ? "n/a" : `${Math.round(v * 100)}%`);
const quote = (t: string) => (t.trim() ? t.split("\n").map((l) => (l ? `> ${l}` : ">")).join("\n") : "> (empty)");

/** Markdown for a human to read a run: one block per case and rep, in case order. */
export function renderReview(variant: string, cases: EvalCase[], rows: ResultRow[], s: Summary): string {
  const model = rows[0]?.model ?? "n/a";
  const out = [
    `# Review: ${variant}`,
    "",
    `Model: ${model}`,
    `Cases: ${s.counts.cases}, rows: ${s.counts.rows}`,
    `correct ${pct(s.metrics.correct)}, correct_strict ${pct(s.metrics.correct_strict)}, retrieval_hit ${pct(s.metrics.retrieval_hit)}, cited_expected ${pct(s.metrics.cited_expected)}, declined_ok ${pct(s.metrics.declined_ok)}`,
  ];
  const order = new Map(cases.map((c, i) => [c.id, i]));
  const sorted = [...rows].sort((a, b) => (order.get(a.prompt_id) ?? 1e9) - (order.get(b.prompt_id) ?? 1e9) || a.rep - b.rep);
  for (const r of sorted) {
    const c = cases.find((x) => x.id === r.prompt_id);
    const a = r.answer as Answer | undefined;
    out.push("", `## ${r.prompt_id} rep ${r.rep}`, "", `**Question:** ${c?.question ?? r.prompt ?? ""}`, "");
    if (c) {
      out.push(`**Expected answer${c.should_decline ? " (should decline)" : ""}:** ${c.expected_answer}`, "");
      out.push("**Key facts:**", ...(c.key_facts.length ? c.key_facts.map((f) => `- ${f}`) : ["- (none)"]), "");
    }
    out.push("**Candidate answer:**", "", quote(a ? answerText(a) : ""), "");
    out.push("**Sources:**", ...(a?.sources.length ? a.sources.map((x, i) => `${i + 1}. ${x.title} - ${x.url}`) : ["(none)"]), "");
    out.push(`**Judge:** Verdict: ${r.judge.verdict}. Declined: ${r.judge.declined ? "yes" : "no"}.`, "", `Reason: ${r.judge.reason}`, "");
    out.push(`**Code checks:** retrieval_hit: ${r.grade.retrieval_hit ?? "n/a"}, cited_expected: ${r.grade.cited_expected ?? "n/a"}`);
  }
  return out.join("\n") + "\n";
}
