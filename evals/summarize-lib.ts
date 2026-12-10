import { citationMetrics } from "./citations";
import { costUsd } from "./prices";
import type { ErrorRow, ResultRow, V2Row } from "./types";

const METRICS = ["correct", "correct_strict", "retrieval_hit", "cited_expected", "declined_ok"] as const;
type Metric = (typeof METRICS)[number];

/** 95% Wilson score interval. `successes` may be fractional. Clamped to [0, 1]. */
export function wilson(successes: number, n: number, z = 1.96): [number, number] {
  if (n <= 0) return [0, 0];
  const p = successes / n;
  const z2 = z * z;
  const denom = 1 + z2 / n;
  const centre = (p + z2 / (2 * n)) / denom;
  const half = (z * Math.sqrt((p * (1 - p)) / n + z2 / (4 * n * n))) / denom;
  return [Math.max(0, centre - half), Math.min(1, centre + half)];
}

/** Linear-interpolation percentile (numpy default). q in [0, 1]. */
export function percentile(values: number[], q: number): number | null {
  if (!values.length) return null;
  const v = [...values].sort((a, b) => a - b);
  const pos = (v.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return v[lo] + (v[hi] - v[lo]) * (pos - lo);
}

const mean = (xs: number[]): number | null => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

function bucket<T>(items: T[], key: (t: T) => string): Map<string, T[]> {
  const m = new Map<string, T[]>();
  for (const it of items) {
    const k = key(it);
    const list = m.get(k);
    if (list) list.push(it);
    else m.set(k, [it]);
  }
  return m;
}

/** Per-case mean of a metric over the reps present (nulls skipped), one value per case. */
function caseMeans(rows: ResultRow[], metric: Metric): number[] {
  const out: number[] = [];
  for (const caseRows of bucket(rows, (r) => r.prompt_id).values()) {
    const vs = caseRows.map((r) => r.grade[metric]).filter((v): v is number => v != null);
    if (vs.length) out.push(sum(vs) / vs.length);
  }
  return out;
}

export interface Group {
  n: number;
  correct: number | null;
  correct_strict: number | null;
  retrieval_hit: number | null;
  cited_expected: number | null;
  declined_ok: number | null;
}

function group(rows: ResultRow[]): Group {
  const out = { n: new Set(rows.map((r) => r.prompt_id)).size } as Group;
  for (const m of METRICS) out[m] = mean(caseMeans(rows, m));
  return out;
}

function groupBy(rows: ResultRow[], key: (r: ResultRow) => string): Record<string, Group> {
  return Object.fromEntries([...bucket(rows, key)].map(([k, v]) => [k, group(v)]));
}

export interface Summary {
  counts: { cases: number; rows: number; truncated: number; errors_unresolved: number; errors_by_class: Record<string, number> };
  metrics: Record<Metric, number | null>;
  correct_strict: { value: number | null; ci: [number, number] | null };
  cost: { answer_per_question: number | null; judge_per_question: number | null; answer_total: number; judge_total: number };
  first_token_s: { p50: number | null; p90: number | null };
  latency_s: { p50: number | null; p90: number | null };
  by_tag: Record<string, Group>;
  by_split: Record<string, Group>;
}

export function summarize(rows: ResultRow[], errors: ErrorRow[]): Summary {
  const have = new Set(rows.map((r) => `${r.prompt_id}:${r.rep}`));
  const unresolved = new Map<string, ErrorRow>();
  for (const e of errors) {
    const k = `${e.prompt_id}:${e.rep}`;
    if (!have.has(k) && !unresolved.has(k)) unresolved.set(k, e);
  }
  const errors_by_class: Record<string, number> = {};
  for (const e of unresolved.values()) errors_by_class[e.class] = (errors_by_class[e.class] ?? 0) + 1;

  const metrics = {} as Record<Metric, number | null>;
  for (const m of METRICS) metrics[m] = mean(caseMeans(rows, m));

  const strict = caseMeans(rows, "correct_strict");
  const answerCosts = rows.map((r) => costUsd(r.model, r.usage));
  const judgeCosts = rows.map((r) => costUsd(r.judge.model, r.judge.usage));
  const ft = rows.map((r) => r.first_token_s);
  const lat = rows.map((r) => r.latency_s);

  return {
    counts: {
      cases: new Set(rows.map((r) => r.prompt_id)).size,
      rows: rows.length,
      truncated: rows.filter((r) => r.status === "truncated").length,
      errors_unresolved: unresolved.size,
      errors_by_class,
    },
    metrics,
    correct_strict: { value: metrics.correct_strict, ci: strict.length ? wilson(sum(strict), strict.length) : null },
    cost: {
      answer_per_question: mean(answerCosts),
      judge_per_question: mean(judgeCosts),
      answer_total: sum(answerCosts),
      judge_total: sum(judgeCosts),
    },
    first_token_s: { p50: percentile(ft, 0.5), p90: percentile(ft, 0.9) },
    latency_s: { p50: percentile(lat, 0.5), p90: percentile(lat, 0.9) },
    by_tag: groupBy(rows, (r) => r.tags[0] ?? "(none)"),
    by_split: groupBy(rows, (r) => r.split),
  };
}

const pct = (v: number | null) => (v == null ? "n/a" : `${Math.round(v * 100)}%`);
const sec = (v: number | null) => (v == null ? "n/a" : `${v.toFixed(1)}s`);

export function toMarkdown(variant: string, s: Summary): string {
  const ci = s.correct_strict.ci;
  const strict = `${pct(s.metrics.correct_strict)}${ci ? ` (${Math.round(ci[0] * 100)}–${pct(ci[1])})` : ""}`;
  const c = s.counts;
  const lines = [
    `### ${variant}`,
    "",
    `Cases ${c.cases}, rows ${c.rows}, truncated ${c.truncated}, unresolved errors ${c.errors_unresolved}`,
    "",
    "| Metric | Value |",
    "|---|---|",
    `| correct | ${pct(s.metrics.correct)} |`,
    `| correct_strict | ${strict} |`,
    `| retrieval_hit | ${pct(s.metrics.retrieval_hit)} |`,
    `| cited_expected | ${pct(s.metrics.cited_expected)} |`,
    `| declined_ok | ${pct(s.metrics.declined_ok)} |`,
    `| first token p50 / p90 | ${sec(s.first_token_s.p50)} / ${sec(s.first_token_s.p90)} |`,
    `| latency p50 / p90 | ${sec(s.latency_s.p50)} / ${sec(s.latency_s.p90)} |`,
    `| answer cost per question | $${(s.cost.answer_per_question ?? 0).toFixed(4)} |`,
    `| judge cost per question | $${(s.cost.judge_per_question ?? 0).toFixed(4)} |`,
    "",
    "With about 30 cases and 2 repeats, differences inside the interval are noise.",
  ];
  for (const [title, g] of [["By tag", s.by_tag], ["By split", s.by_split]] as const) {
    lines.push("", `**${title}**`, "", "| Group | n | correct | correct_strict | retrieval_hit | cited_expected | declined_ok |", "|---|---|---|---|---|---|---|");
    for (const [k, v] of Object.entries(g))
      lines.push(`| ${k} | ${v.n} | ${pct(v.correct)} | ${pct(v.correct_strict)} | ${pct(v.retrieval_hit)} | ${pct(v.cited_expected)} | ${pct(v.declined_ok)} |`);
  }
  return lines.join("\n");
}

export interface SummaryV2 {
  n: number;
  correct: number | null;
  correct_strict: number | null;
  correct_strict_ci: [number, number] | null;
  declined_ok: number | null;
  citations: ReturnType<typeof citationMetrics>;
  grader_cost_per_question: number | null;
}

/** Grader v2 summary: per-case means of each metric, citation shares, mean grader cost per row. */
export function summarizeV2(rows: V2Row[]): SummaryV2 {
  const means = (m: "correct" | "correct_strict" | "declined_ok"): number[] => {
    const out: number[] = [];
    for (const cr of bucket(rows, (r) => r.prompt_id).values()) out.push(sum(cr.map((r) => r.grade[m])) / cr.length);
    return out;
  };
  const strict = means("correct_strict");
  const costs = rows.map((r) => costUsd(r.judge.model, r.judge.usage) + (r.citations.model && r.citations.usage ? costUsd(r.citations.model, r.citations.usage) : 0));
  return {
    n: new Set(rows.map((r) => r.prompt_id)).size,
    correct: mean(means("correct")),
    correct_strict: mean(strict),
    correct_strict_ci: strict.length ? wilson(sum(strict), strict.length) : null,
    declined_ok: mean(means("declined_ok")),
    citations: citationMetrics(rows.map((r) => r.citations)),
    grader_cost_per_question: mean(costs),
  };
}

export function toMarkdownV2(variant: string, s: SummaryV2): string {
  const ci = s.correct_strict_ci;
  return [
    `### ${variant}: Grader v2`,
    "",
    `Cases ${s.n}`,
    "",
    "| Metric | Value |",
    "|---|---|",
    `| correct | ${pct(s.correct)} |`,
    `| correct_strict | ${pct(s.correct_strict)}${ci ? ` (${Math.round(ci[0] * 100)}\u2013${pct(ci[1])})` : ""} |`,
    `| declined_ok | ${pct(s.declined_ok)} |`,
    `| cited parts checked | ${s.citations.cited_parts} |`,
    `| citations supported | ${pct(s.citations.supported)} |`,
    `| citations partial | ${pct(s.citations.partial)} |`,
    `| answers with an unsupported citation | ${pct(s.citations.answers_with_unsupported)} |`,
    `| grader cost per question | $${(s.grader_cost_per_question ?? 0).toFixed(4)} |`,
  ].join("\n");
}
