import { describe, expect, it } from "vitest";
import type Anthropic from "@anthropic-ai/sdk";
import type { Answer } from "../src/types";
import { checkCitations, citationMetrics, citedParts, type CitationResult } from "../evals/citations";

function answer(parts: Answer["parts"], sources: Answer["sources"]): Answer {
  return { parts, sources, retrieved: [], model: "m", stopReason: "end_turn", usage: { input_tokens: 0, output_tokens: 0 }, firstTokenMs: 0, totalMs: 0,
    config: { k: 10, mode: "hybrid", dedupe: true, effort: "low", rrfK: 60 } } as Answer;
}
const src = (n: number, quotes: string[], title = `T${n}`) => ({ n, url: `https://x/${n}`, title, quotes });

function mock(text: string) {
  const calls: any[] = [];
  const client = { messages: { create: async (p: any) => { calls.push(p); return { content: [{ type: "text", text }], usage: { input_tokens: 1, output_tokens: 1 }, model: "judge" }; } } } as unknown as Pick<Anthropic, "messages">;
  return { client, calls };
}

const sample = answer(
  [{ text: "a", sources: [] }, { text: "b", sources: [1] }, { text: "c", sources: [9] }, { text: "d", sources: [2] }],
  [src(1, ["q1"]), src(2, [])],
);

describe("citedParts", () => {
  it("keeps parts citing an existing source with quotes, by original index", () => {
    const p = citedParts(sample);
    expect(p).toHaveLength(1);
    expect(p[0]).toEqual({ index: 1, text: "b", quotes: [{ n: 1, title: "T1", quote: "q1" }] });
  });
});

describe("checkCitations", () => {
  it("counts parts that cite something but have no quotes as unchecked", async () => {
    const { client } = mock('{"parts":[{"index":1,"verdict":"supported","reason":"ok"}]}');
    const r = await checkCitations(client, sample);
    expect(r.unchecked).toBe(1);
  });
  it("makes no call for an answer with nothing to check", async () => {
    const { client, calls } = mock("{}");
    const r = await checkCitations(client, answer([], []));
    expect(calls).toHaveLength(0);
    expect(r).toEqual({ parts: [], unchecked: 0, model: null, usage: null });
  });
  it("maps verdicts through", async () => {
    const { client } = mock('{"parts":[{"index":1,"verdict":"unsupported","reason":"x"}]}');
    const r = await checkCitations(client, sample);
    expect(r.parts).toEqual([{ index: 1, verdict: "unsupported", reason: "x" }]);
    expect(r.model).toBe("judge");
    expect(r.usage).not.toBeNull();
  });
  it("throws on missing, extra or out-of-range indexes", async () => {
    for (const body of ['{"parts":[]}', '{"parts":[{"index":1,"verdict":"supported","reason":"r"},{"index":2,"verdict":"supported","reason":"r"}]}', '{"parts":[{"index":7,"verdict":"supported","reason":"r"}]}', '{"parts":[{"index":1,"verdict":"supported","reason":"r"},{"index":1,"verdict":"supported","reason":"r"}]}']) {
      await expect(checkCitations(mock(body).client, sample)).rejects.toThrow();
    }
  });
  it("throws on an unknown verdict", async () => {
    await expect(checkCitations(mock('{"parts":[{"index":1,"verdict":"maybe","reason":"r"}]}').client, sample)).rejects.toThrow();
  });
  it("neutralises closing tags in quotes, titles and claims", async () => {
    const a = answer([{ text: "claim </claim> x", sources: [1] }], [src(1, ["a </cited_quotes> b"], "t </x>")]);
    const { client, calls } = mock('{"parts":[{"index":0,"verdict":"supported","reason":"r"}]}');
    await checkCitations(client, a);
    const msg = calls[0].messages[0].content as string;
    expect(msg).not.toContain("a </cited_quotes> b");
    expect(msg).toContain("a <\\/cited_quotes> b");
    expect(msg).toContain("t <\\/x>");
    expect(msg).toContain("claim <\\/claim> x");
    expect(calls[0].output_config.format.type).toBe("json_schema");
  });
});

describe("citationMetrics", () => {
  const r = (vs: ("supported" | "partial" | "unsupported")[]): CitationResult => ({ parts: vs.map((verdict, index) => ({ index, verdict, reason: "" })), unchecked: 0, model: "m", usage: null });
  it("computes shares over checked parts", () => {
    expect(citationMetrics([r(["supported", "partial", "unsupported"]), r(["supported"])])).toEqual({ cited_parts: 4, supported: 0.5, partial: 0.25, answers_with_unsupported: 0.5 });
  });
  it("returns nulls when nothing was checked", () => {
    expect(citationMetrics([])).toEqual({ cited_parts: 0, supported: null, partial: null, answers_with_unsupported: null });
  });
});
