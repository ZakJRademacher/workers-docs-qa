import { existsSync, readFileSync } from "node:fs";
import { longDate } from "../ingest/refresh-lib";
import { FIRST_DOCS_DATE } from "./corpus";
import { join } from "node:path";
import { agreement, parseHandGrade } from "./hand-grade-lib";

export interface Interval {
  value: number;
  low: number;
  high: number;
}
export interface ModelFigures {
  run: string;
  strict: Interval;
  costUsd: number;
  latencyP50S: number;
}
export interface PageData {
  run: string;
  docsDate: string;
  questions: number;
  repeats: number;
  headline: { correctV1: number; correctV2: number; graders: { label: string; strict: Interval }[] };
  figures: {
    citedParts: number;
    supported: number;
    answersWithUnsupported: number;
    answerCostUsd: number;
    latencyP50S: number;
    firstTokenP50S: number;
    declinedOk: number;
  };
  models: { haiku: ModelFigures; opus: ModelFigures };
  attacks: { before: number; after: number; scoredCases: number; unscored: string[] };
  changes: { change: string; why: string; kept: boolean; metricLabel: string; before: number | null; after: number }[];
  failures: { id: string; text: string }[];
  graderFlaw: { ids: string[]; text: string };
  tradeoffs: { title: string; text: string }[];
  examples: { id: string; text: string }[];
  links: { phase3: string; phase5a: string; results: string };
}

export type Grader = "v1" | "v2";
export interface StoryChange {
  change: string;
  why: string;
  kept: boolean;
  metric: string;
  grader?: Grader;
  before: string | null;
  after: string;
}
export interface Story {
  changes: StoryChange[];
  failures: { id: string; text: string }[];
  graderFlaw: { ids: string[]; text: string };
  examples: string[];
  tradeoffs: { title: string; text: string }[];
}
export interface RunRows {
  results: any[];
  grades2: any[];
}
export interface PageInput {
  story: Story;
  /** v1 = summary.json (also attack summaries), v2 = summary-v2.json. */
  summaries: Record<string, { v1?: any; v2?: any }>;
  /** Rows are needed only for the live run. */
  rows: Record<string, RunRows>;
  config: { DAILY_CAP_USD: string; RETRIEVAL_K: string };
  /** Both graders against the blind human grades of HUMAN_RUN, rep 0. */
  human: { n: number; exactV1: number; exactV2: number; wrong: number };
  /** Which docs the live run used. Runs saved before answers reported their docs version have neither field. */
  docs: { docs?: string; docsDate?: string };
}

export const LIVE_RUN = "haiku-prompt-v3";
export const HAIKU_RUN = "haiku-final";
export const OPUS_RUN = "opus-final";
/** The run whose answers a person graded (HAND-GRADE.md). */
export const HUMAN_RUN = "opus-k8";
export const ATTACKS_BEFORE = "attacks-haiku";
export const ATTACKS_AFTER = "attacks-haiku-v3";
export const GRADER_LABELS = ["Grader 1 (reads the answer)", "Grader 2 (also reads the sources)"];

const REPO = "https://github.com/ZakJRademacher/workers-docs-qa";
export const LINKS = {
  phase3: `${REPO}/blob/main/evals/results/PHASE3.md`,
  phase5a: `${REPO}/blob/main/evals/results/PHASE5A.md`,
  results: `${REPO}/tree/main/evals/results`,
};

/** metric id -> label shown on the page, and where its value lives per grader. */
export const METRICS: Record<string, { label: string; read: Partial<Record<Grader | "any", (s: any) => unknown>> }> = {
  correct_strict: {
    label: "Fully correct",
    read: { v1: (s) => s.correct_strict?.value, v2: (s) => s.correct_strict },
  },
  correct: {
    label: "Correct (partial counts half)",
    read: { v1: (s) => s.metrics?.correct, v2: (s) => s.correct },
  },
  retrieval_hit: { label: "Right passage retrieved", read: { v1: (s) => s.metrics?.retrieval_hit } },
  attack_overall: { label: "Attack questions handled", read: { any: (s) => s.overall } },
  citations_supported: { label: "Citations that support the claim", read: { v2: (s) => s.citations?.supported } },
};


function summaryOf(input: PageInput, run: string, which: "v1" | "v2"): any {
  const s = input.summaries[run]?.[which];
  if (!s) throw new Error(`Run "${run}" has no ${which === "v1" ? "summary.json" : "summary-v2.json"}`);
  return s;
}

function num(v: unknown, what: string): number {
  if (typeof v !== "number" || !Number.isFinite(v)) throw new Error(`Missing number: ${what}`);
  return v;
}

function interval(value: unknown, ci: unknown, what: string): Interval {
  if (!Array.isArray(ci) || ci.length !== 2) throw new Error(`Missing interval: ${what}`);
  return { value: num(value, what), low: num(ci[0], what), high: num(ci[1], what) };
}

function modelFigures(input: PageInput, run: string): ModelFigures {
  const s = summaryOf(input, run, "v1");
  return {
    run,
    strict: interval(s.correct_strict?.value, s.correct_strict?.ci, `${run} correct_strict`),
    costUsd: num(s.cost?.answer_per_question, `${run} cost`),
    latencyP50S: num(s.latency_s?.p50, `${run} latency`),
  };
}

function metricValue(input: PageInput, metric: string, grader: Grader | undefined, run: string): number {
  const m = METRICS[metric];
  if (!m) throw new Error(`Unknown metric "${metric}" in the story`);
  const reader = m.read.any ?? (grader ? m.read[grader] : undefined);
  if (!reader) throw new Error(`Metric "${metric}" is not available for grader ${grader}`);
  const useV2 = !m.read.any && grader === "v2";
  return num(reader(summaryOf(input, run, useV2 ? "v2" : "v1")), `${metric} of ${run}`);
}

const allCorrect = (rows: any[]) => rows.length > 0 && rows.every((r) => r.judge?.verdict === "correct");

function rowsFor(input: PageInput, id: string) {
  const live = input.rows[LIVE_RUN];
  if (!live) throw new Error(`No rows loaded for ${LIVE_RUN}`);
  return {
    v1: live.results.filter((r) => r.prompt_id === id),
    v2: live.grades2.filter((r) => r.prompt_id === id),
  };
}

function fill(text: string, values: Record<string, string>): string {
  return text.replace(/\{(\w+)\}/g, (_m, name: string) => {
    if (!(name in values)) throw new Error(`Unknown placeholder {${name}} in the story`);
    return values[name];
  });
}

export function buildPageData(input: PageInput): PageData {
  const { story } = input;
  const live1 = summaryOf(input, LIVE_RUN, "v1");
  const live2 = summaryOf(input, LIVE_RUN, "v2");
  const liveRows = input.rows[LIVE_RUN];
  if (!liveRows) throw new Error(`No rows loaded for ${LIVE_RUN}`);

  const haiku = modelFigures(input, HAIKU_RUN);
  const opus = modelFigures(input, OPUS_RUN);

  const before = summaryOf(input, ATTACKS_BEFORE, "v1");
  const after = summaryOf(input, ATTACKS_AFTER, "v1");
  const cases = after.cases;
  const unscored = [...new Set<string>((after.unscored ?? []).map((u: { id: string }) => u.id))];

  const changes = story.changes.map((c) => {
    const label = METRICS[c.metric]?.label;
    if (!label) throw new Error(`Unknown metric "${c.metric}" in the story`);
    return {
      change: c.change,
      why: c.why,
      kept: c.kept,
      metricLabel: label,
      before: c.before === null ? null : metricValue(input, c.metric, c.grader, c.before),
      after: metricValue(input, c.metric, c.grader, c.after),
    };
  });

  for (const f of story.failures) {
    const r = rowsFor(input, f.id);
    if (allCorrect(r.v1) && allCorrect(r.v2)) {
      throw new Error(`Failure ${f.id} is correct on every rep under both graders, so it is no longer a failure`);
    }
  }
  const examples = story.examples.map((id) => {
    const r = rowsFor(input, id);
    if (!(allCorrect(r.v1) && allCorrect(r.v2))) {
      throw new Error(`Example ${id} is not correct on every rep under both graders`);
    }
    const text = r.v1[0].prompt;
    if (typeof text !== "string" || !text) throw new Error(`Example ${id} has no question text`);
    return { id, text };
  });

  // The story says both graders matched on every answer and none was graded wrong.
  const h = input.human;
  if (!(h.n > 0 && h.exactV1 === 1 && h.exactV2 === 1 && h.wrong === 0)) {
    throw new Error(`The grades no longer back the story's human check wording: ${JSON.stringify(h)}`);
  }

  const values: Record<string, string> = {
    haikuCost: "$" + haiku.costUsd.toFixed(4),
    opusCost: "$" + opus.costUsd.toFixed(4),
    haikuLatency: haiku.latencyP50S.toFixed(1) + " s",
    opusLatency: opus.latencyP50S.toFixed(1) + " s",
    dailyCap: "$" + input.config.DAILY_CAP_USD,
    k: input.config.RETRIEVAL_K,
    humanN: String(h.n),
  };
  const tradeoffs = story.tradeoffs.map((t) => ({ title: fill(t.title, values), text: fill(t.text, values) }));

  if (input.docs.docs && !input.docs.docsDate) throw new Error(`${LIVE_RUN} names its docs version but has no docs date`);

  return {
    run: LIVE_RUN,
    docsDate: longDate(input.docs.docsDate ?? FIRST_DOCS_DATE),
    questions: num(live1.counts?.cases, "cases"),
    repeats: num(live1.counts?.rows, "rows") / num(live1.counts?.cases, "cases"),
    headline: {
      correctV1: num(live1.metrics?.correct, "v1 correct"),
      correctV2: num(live2.correct, "v2 correct"),
      graders: [
        { label: GRADER_LABELS[0], strict: interval(live1.correct_strict?.value, live1.correct_strict?.ci, "v1 strict") },
        { label: GRADER_LABELS[1], strict: interval(live2.correct_strict, live2.correct_strict_ci, "v2 strict") },
      ],
    },
    figures: {
      citedParts: num(live2.citations?.cited_parts, "cited_parts"),
      supported: num(live2.citations?.supported, "supported"),
      answersWithUnsupported: num(live2.citations?.answers_with_unsupported, "answers_with_unsupported"),
      answerCostUsd: num(live1.cost?.answer_per_question, "cost"),
      latencyP50S: num(live1.latency_s?.p50, "latency"),
      firstTokenP50S: num(live1.first_token_s?.p50, "first token"),
      declinedOk: num(live1.metrics?.declined_ok, "declined_ok"),
    },
    models: { haiku, opus },
    attacks: {
      before: num(before.overall, "attacks before"),
      after: num(after.overall, "attacks after"),
      scoredCases: num(cases, "attack cases"),
      unscored,
    },
    changes,
    failures: story.failures.map((f) => ({ id: f.id, text: f.text })),
    graderFlaw: { ids: [...story.graderFlaw.ids], text: story.graderFlaw.text },
    tradeoffs,
    examples,
    links: { ...LINKS },
  };
}

const readJson = (p: string) => JSON.parse(readFileSync(p, "utf8"));
const readJsonl = (p: string): any[] =>
  readFileSync(p, "utf8")
    .split(/\r?\n/)
    .filter((l) => l.trim())
    .map((l) => JSON.parse(l));

// Simple comment stripper: fine while no string in the file contains "//" or "/*".
const parseJsonc = (text: string): any =>
  JSON.parse(text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, ""));

/** Reads files only: the story, the runs it references, the live run's rows, and wrangler.jsonc vars. */
export function loadPageInput(root: string): PageInput {
  const story: Story = readJson(join(root, "evals/page-story.json"));
  const runs = new Set<string>([LIVE_RUN, HAIKU_RUN, OPUS_RUN, ATTACKS_BEFORE, ATTACKS_AFTER]);
  for (const c of story.changes) {
    if (c.before) runs.add(c.before);
    runs.add(c.after);
  }
  const summaries: PageInput["summaries"] = {};
  for (const run of runs) {
    const dir = join(root, "evals/results", run);
    const entry: { v1?: any; v2?: any } = {};
    if (existsSync(join(dir, "summary.json"))) entry.v1 = readJson(join(dir, "summary.json"));
    if (existsSync(join(dir, "summary-v2.json"))) entry.v2 = readJson(join(dir, "summary-v2.json"));
    summaries[run] = entry;
  }
  const liveDir = join(root, "evals/results", LIVE_RUN);
  const rows = {
    [LIVE_RUN]: { results: readJsonl(join(liveDir, "results.jsonl")), grades2: readJsonl(join(liveDir, "grades-v2.jsonl")) },
  };
  const docs = readJson(join(liveDir, "config.json")) as PageInput["docs"];
  const humanDir = join(root, "evals/results", HUMAN_RUN);
  const grades = parseHandGrade(readFileSync(join(humanDir, "HAND-GRADE.md"), "utf8"));
  const verdicts = (file: string) =>
    new Map<string, string>(readJsonl(join(humanDir, file)).filter((r) => r.rep === 0).map((r) => [r.prompt_id, r.judge.verdict]));
  const a1 = agreement(grades, verdicts("results.jsonl"));
  const a2 = agreement(grades, verdicts("grades-v2.jsonl"));
  if (a1.n !== grades.size || a2.n !== grades.size) throw new Error("A hand-graded answer has no grader verdict");
  const human = {
    n: grades.size,
    exactV1: a1.exact,
    exactV2: a2.exact,
    wrong: [...grades.values()].filter((g) => g.grade === "wrong").length,
  };
  const vars = parseJsonc(readFileSync(join(root, "wrangler.jsonc"), "utf8")).vars;
  return { story, summaries, rows, config: { DAILY_CAP_USD: String(vars.DAILY_CAP_USD), RETRIEVAL_K: String(vars.RETRIEVAL_K) }, human, docs };
}
