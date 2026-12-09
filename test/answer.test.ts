import { describe, expect, it } from "vitest";
import type Anthropic from "@anthropic-ai/sdk";
import { buildAnswerParams, toAnswer, SYSTEM_PROMPT } from "../src/answer";
import type { Chunk } from "../src/types";

const c0: Chunk = { id: "a", url: "https://x/a/#h", pageTitle: "Limits", headingPath: ["CPU", "Free"], anchor: "h", text: "Free text" };
const c1: Chunk = { id: "b", url: "https://x/b/", pageTitle: "Pricing", headingPath: [], anchor: "", text: "Paid text" };

function cite(doc: number, quote: string): Anthropic.TextCitation {
  return { type: "char_location", cited_text: quote, document_index: doc, document_title: null, file_id: null, start_char_index: 0, end_char_index: quote.length };
}
function msg(content: Anthropic.ContentBlock[]): Anthropic.Message {
  return { id: "m", type: "message", role: "assistant", model: "m", content, stop_reason: "end_turn", stop_sequence: null,
    usage: { input_tokens: 1, output_tokens: 1 } } as unknown as Anthropic.Message;
}
function text(t: string, citations: Anthropic.TextCitation[] | null): Anthropic.TextBlock {
  return { type: "text", text: t, citations };
}

describe("buildAnswerParams", () => {
  it("falls back to low for an unknown effort", () => {
    expect(buildAnswerParams("Q", [c0], "m", "turbo").output_config).toEqual({ effort: "low" });
  });
  it("sends chunks as citation-enabled documents then the question", () => {
    const p = buildAnswerParams("Q", [c0, c1], "claude-haiku-5-5", "low");
    expect(p.model).toBe("claude-haiku-5-5");
    expect(p.max_tokens).toBe(4000);
    expect(p.output_config).toEqual({ effort: "low" });
    expect(p.system).toBe(SYSTEM_PROMPT);
    expect(p).not.toHaveProperty("thinking");
    expect(p).not.toHaveProperty("temperature");
    expect(p.messages).toHaveLength(1);
    expect(p.messages[0].role).toBe("user");
    expect(p.messages[0].content).toEqual([
      { type: "document", source: { type: "text", media_type: "text/plain", data: "Free text" }, title: "Limits › CPU › Free", citations: { enabled: true } },
      { type: "document", source: { type: "text", media_type: "text/plain", data: "Paid text" }, title: "Pricing", citations: { enabled: true } },
      { type: "text", text: "Q" },
    ]);
  });
});

describe("toAnswer", () => {
  it("numbers sources by first appearance and merges distinct quotes", () => {
    const m = msg([
      text("Ten ms ", [cite(1, "ten")]),
      text("on Free.", [cite(1, "ten"), cite(1, "free")]),
      text("Use Paid.", [cite(0, "paid")]),
    ]);
    const a = toAnswer(m, [c0, c1]);
    expect(a.sources).toEqual([
      { n: 1, url: "https://x/b/", title: "Pricing", quotes: ["ten", "free"] },
      { n: 2, url: "https://x/a/#h", title: "Limits › CPU › Free", quotes: ["paid"] },
    ]);
    expect(a.parts.map((p) => p.sources)).toEqual([[1], [1], [2]]);
    expect(a.parts.map((p) => p.text)).toEqual(["Ten ms ", "on Free.", "Use Paid."]);
  });

  it("handles text with no citations", () => {
    const a = toAnswer(msg([text("Nope", null)]), [c0]);
    expect(a.sources).toEqual([]);
    expect(a.parts).toEqual([{ text: "Nope", sources: [] }]);
  });

  it("ignores out-of-range citations, empty text and thinking blocks", () => {
    const m = msg([
      { type: "thinking", thinking: "hm", signature: "s" } as Anthropic.ContentBlock,
      text("", null),
      text("Hi.", [cite(5, "x"), cite(-1, "y"), cite(0, "z")]),
    ]);
    const a = toAnswer(m, [c0]);
    expect(a.parts).toEqual([{ text: "Hi.", sources: [1] }]);
    expect(a.sources).toHaveLength(1);
    expect(a.sources[0].quotes).toEqual(["z"]);
  });
});
