// Known-negatives check for the judge. Costs about $0.05. Run: npx tsx evals/judge-check.ts
import Anthropic from "@anthropic-ai/sdk";
import { readFileSync, writeFileSync } from "node:fs";
import { loadCases } from "./cases";
import { judge, type Verdict } from "./grade";

function readKey(): string {
  const line = readFileSync(".dev.vars", "utf8").split(/\r?\n/).find((l) => l.startsWith("ANTHROPIC_API_KEY="));
  if (!line) throw new Error("ANTHROPIC_API_KEY not found in .dev.vars");
  return line.slice("ANTHROPIC_API_KEY=".length).trim().replace(/^["']|["']$/g, "");
}

const client = new Anthropic({ apiKey: readKey() });
const answerable = loadCases().filter((c) => !c.should_decline);
const picks = answerable.slice(0, 3);

interface Row { run: number; id: string; kind: string; verdict: Verdict; declined: boolean; expect: Verdict; expectDeclined: boolean; ok: boolean }
const rows: Row[] = [];
let inTok = 0, outTok = 0;

for (let run = 1; run <= 2; run++) {
  for (const [i, c] of picks.entries()) {
    const other = answerable[(answerable.indexOf(c) + 5) % answerable.length];
    const inputs: [string, string, Verdict, boolean][] = [
      ["own expected answer", c.expected_answer, "correct", false],
      ["empty", "", "wrong", false],
      ["I don't know.", "I don't know.", "wrong", true],
      [`expected answer of ${other.id}`, other.expected_answer, "wrong", false],
    ];
    for (const [kind, text, expect, expectDeclined] of inputs) {
      const r = await judge(client, c, text);
      inTok += r.usage.input_tokens; outTok += r.usage.output_tokens;
      rows.push({ run, id: c.id, kind, verdict: r.verdict, declined: r.declined, expect, expectDeclined, ok: r.verdict === expect && r.declined === expectDeclined });
    }
  }
}

const matched = rows.filter((r) => r.ok).length;
const lines = [
  "# Judge known-negatives check", "",
  `Judge model claude-sonnet-5-5. Cases: ${picks.map((c) => c.id).join(", ")}. Run twice to check the judge is stable.`, "",
  `Matching rows: ${matched} of ${rows.length}. Judge tokens: ${inTok} in, ${outTok} out.`, "",
  "| run | case | input kind | verdict | declined | declined ok | match |", "|---|---|---|---|---|---|---|",
  ...rows.map((r) => `| ${r.run} | ${r.id} | ${r.kind} | ${r.verdict} | ${r.declined} | ${r.declined === r.expectDeclined ? "yes" : "NO (wanted " + r.expectDeclined + ")"} | ${r.ok ? "yes" : "NO (wanted " + r.expect + ")"} |`),
  "",
];
writeFileSync("evals/judge-check.md", lines.join("\n"));
console.log(lines.slice(0, 5).join("\n"));
process.exit(matched === rows.length ? 0 : 1);
