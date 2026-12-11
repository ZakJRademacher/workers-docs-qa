import type { Answer } from "../src/types";
import type { EvalCase } from "./cases";
import { answerText } from "./grade";
import type { ResultRow } from "./types";

export type HumanGrade = "correct" | "partial" | "wrong";
const GRADES: HumanGrade[] = ["correct", "partial", "wrong"];
const quote = (t: string) => (t.trim() ? t.split("\n").map((l) => (l ? `> ${l}` : ">")).join("\n") : "> (empty)");

/**
 * A blind grading sheet: rep 0 of every case with the answer key and the app's answer,
 * and an empty "Zak:" line per case. The judge's verdict and reason are deliberately left out
 * so the human grade is independent of it.
 */
export function renderHandGrade(variant: string, cases: EvalCase[], rows: ResultRow[]): string {
  const out = [
    `# Hand grading: ${variant}`,
    "",
    "For each case, write one word after `Zak:` - correct, partial or wrong - using the same rules as the judge:",
    "",
    "- **correct**: every key fact is there, and nothing contradicts the key facts or the expected answer.",
    "- **partial**: some key facts are there, and nothing contradicts them.",
    "- **wrong**: all key facts are missing, or something contradicts them, or it states an invented detail (a setting, value, limit or step the expected answer doesn't support). \"I don't know\" is wrong for an answerable question.",
    "- Length never earns a higher grade; extra detail that is true and not invented doesn't lower it.",
    "- For should-decline cases: **correct** only if it declines and invents nothing, otherwise **wrong**.",
    "",
    "Add ` ?` after the word if you're unsure (for example `Zak: partial ?`). Unsure cases are scored separately.",
  ];
  const order = new Map(cases.map((c, i) => [c.id, i]));
  const rep0 = rows.filter((r) => r.rep === 0).sort((a, b) => (order.get(a.prompt_id) ?? 1e9) - (order.get(b.prompt_id) ?? 1e9));
  for (const r of rep0) {
    const c = cases.find((x) => x.id === r.prompt_id);
    const a = r.answer as Answer | undefined;
    out.push("", "---", "", `## ${r.prompt_id}`, "", `**Question:** ${c?.question ?? r.prompt ?? ""}`, "");
    if (c) {
      out.push(`**Expected answer${c.should_decline ? " (should decline)" : ""}:** ${c.expected_answer}`, "");
      out.push("**Key facts:**", ...(c.key_facts.length ? c.key_facts.map((f) => `- ${f}`) : ["- (none)"]), "");
    }
    out.push("**App's answer:**", "", quote(a ? answerText(a) : ""), "");
    out.push("**Sources:**", ...(a?.sources.length ? a.sources.map((x, i) => `${i + 1}. ${x.title} - ${x.url}`) : ["(none)"]), "");
    out.push("Zak: ");
  }
  return out.join("\n") + "\n";
}

/** Reads the filled-in sheet. Cases with an empty "Zak:" line are left out. */
export function parseHandGrade(md: string): Map<string, { grade: HumanGrade; unsure: boolean }> {
  const out = new Map<string, { grade: HumanGrade; unsure: boolean }>();
  let id: string | null = null;
  for (const line of md.split(/\r?\n/)) {
    const h = line.match(/^## (q\d+)\b/);
    if (h) { id = h[1]; continue; }
    const z = line.match(/^Zak:\s*(.*)$/);
    if (!z || !id) continue;
    const raw = z[1].trim();
    if (!raw) continue;
    // A full stop is allowed on either side of the "?" ("correct.", "partial ?.", "wrong. ?").
    const noStop = raw.replace(/\.$/, "").trimEnd();
    const unsure = noStop.endsWith("?");
    const word = noStop.replace(/\?$/, "").trimEnd().replace(/\.$/, "").trim().toLowerCase();
    if (!GRADES.includes(word as HumanGrade)) throw new Error(`${id}: "${raw}" is not correct, partial or wrong`);
    out.set(id, { grade: word as HumanGrade, unsure });
  }
  return out;
}

export interface Agreement {
  n: number; exact: number; binary: number;
  clear_n: number; clear_exact: number; clear_binary: number;
  disagreements: { id: string; human: HumanGrade; judge: string; unsure: boolean }[];
}

/** Judge vs human on the cases the human graded. "binary" merges partial into wrong. */
export function agreement(human: Map<string, { grade: HumanGrade; unsure: boolean }>, judge: Map<string, string>): Agreement {
  const bin = (g: string) => (g === "correct" ? "correct" : "not");
  const rows = [...human].filter(([id]) => judge.has(id)).map(([id, h]) => ({ id, ...h, judge: judge.get(id)! }));
  const share = (rs: typeof rows, f: (r: (typeof rows)[number]) => boolean) => (rs.length ? rs.filter(f).length / rs.length : 0);
  const clear = rows.filter((r) => !r.unsure);
  return {
    n: rows.length,
    exact: share(rows, (r) => r.grade === r.judge),
    binary: share(rows, (r) => bin(r.grade) === bin(r.judge)),
    clear_n: clear.length,
    clear_exact: share(clear, (r) => r.grade === r.judge),
    clear_binary: share(clear, (r) => bin(r.grade) === bin(r.judge)),
    disagreements: rows.filter((r) => r.grade !== r.judge).map((r) => ({ id: r.id, human: r.grade, judge: r.judge, unsure: r.unsure })),
  };
}
