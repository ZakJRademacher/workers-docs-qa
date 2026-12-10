import { readFileSync } from "node:fs";

export const FIRST_TAGS = ["limits", "config", "runtime-api", "bindings", "dev-workflow", "multi-page", "decline"];

export interface EvalCase {
  id: string; // "q01".."q30"
  split: "dev" | "holdout";
  tags: string[]; // tags[0] is one of FIRST_TAGS
  question: string;
  expected_answer: string;
  key_facts: string[];
  expected_sources: string[]; // page URLs, no anchor
  should_decline: boolean;
  /** Quotes from the docs that back the key facts; checked against the chunks. */
  evidence?: { url: string; quote: string; facts: number[] }[];
}

export function loadCases(path = "evals/cases.jsonl"): EvalCase[] {
  return readFileSync(path, "utf8").split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l) as EvalCase);
}

export function pageUrl(url: string): string {
  return url.split("#")[0];
}

export function validateCases(
  cases: EvalCase[],
  knownPageUrls: Set<string>,
  chunks?: { url: string; text: string }[],
): string[] {
  const errors: string[] = [];
  const seen = new Set<string>();
  for (const c of cases) {
    if (!/^q(0[1-9]|[12]\d|30)$/.test(c.id)) errors.push(`${c.id}: id must be q01..q30`);
    if (seen.has(c.id)) errors.push(`${c.id}: duplicate id`);
    seen.add(c.id);
    if (!FIRST_TAGS.includes(c.tags[0])) errors.push(`${c.id}: first tag "${c.tags[0]}" is not an allowed tag`);
    if (c.should_decline) {
      if (c.expected_sources.length || c.key_facts.length) errors.push(`${c.id}: decline case must have empty expected_sources and key_facts`);
    } else {
      if (c.key_facts.length < 1) errors.push(`${c.id}: answerable case needs at least 1 key fact`);
      if (c.expected_sources.length < 1) errors.push(`${c.id}: answerable case needs at least 1 expected source`);
    }
    for (const u of c.expected_sources) {
      if (!knownPageUrls.has(u)) errors.push(`${c.id}: unknown source page ${u}`);
    }
    if (!c.should_decline) {
      for (const [i, e] of (c.evidence ?? []).entries()) {
        const f = e.facts;
        const ok = Array.isArray(f) && f.length > 0 && f.every((n) => Number.isInteger(n) && n >= 0 && n < c.key_facts.length);
        if (!ok) errors.push(`${c.id}: evidence item ${i} needs a non-empty facts array of valid key_facts indices`);
      }
    }
    if (chunks && c.evidence) {
      for (const e of c.evidence) {
        const ok = chunks.some((k) => pageUrl(k.url) === e.url && k.text.includes(e.quote));
        if (!ok) errors.push(`${c.id}: evidence quote not found at ${e.url}: "${e.quote.slice(0, 60)}"`);
      }
    }
  }
  const dev = cases.filter((c) => c.split === "dev").length;
  const hold = cases.filter((c) => c.split === "holdout").length;
  if (dev !== 20 || hold !== 10) errors.push(`expected 20 dev and 10 holdout, got ${dev} dev and ${hold} holdout`);
  const declines = cases.filter((c) => c.should_decline);
  if (declines.length < 4) errors.push(`need at least 4 decline cases, got ${declines.length}`);
  if (!declines.some((c) => c.split === "dev") || !declines.some((c) => c.split === "holdout"))
    errors.push("decline cases must appear in both splits");
  return errors;
}
