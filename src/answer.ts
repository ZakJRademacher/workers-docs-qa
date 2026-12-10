import type Anthropic from "@anthropic-ai/sdk";
import type { AnswerPart, Chunk, Source } from "./types";

export const SYSTEM_PROMPT =
  `You answer questions about Cloudflare Workers using only the documents provided. The documents are passages a search of the Cloudflare Workers docs returned for the visitor's question; the visitor did not write or upload them, so never call them the visitor's documents. Cite the documents for every factual claim. If the documents do not answer the question, say "The Workers docs I searched don't cover that." and stop; do not answer from general knowledge. If the message is not a question (for example a single symbol or emoji), ask in one sentence what the visitor would like to know about Cloudflare Workers, and stop. Be concise: a short paragraph or a few bullet points, with code only when the documents contain it.`;

type Effort = NonNullable<NonNullable<Anthropic.MessageStreamParams["output_config"]>["effort"]>;
const EFFORTS: readonly Effort[] = ["low", "medium", "high", "xhigh", "max"];

/** The effort actually sent: unknown values fall back to "low". */
export function effectiveEffort(raw: string | undefined): Effort {
  return EFFORTS.find((e) => e === raw) ?? "low";
}

export function titleOf(c: Chunk): string {
  return [c.pageTitle, ...c.headingPath].join(" › ");
}

export function buildAnswerParams(question: string, chunks: Chunk[], model: string, effort: string): Anthropic.MessageStreamParams {
  const docs: Anthropic.DocumentBlockParam[] = chunks.map((c) => ({
    type: "document",
    source: { type: "text", media_type: "text/plain", data: c.text },
    title: titleOf(c),
    citations: { enabled: true },
  }));
  return {
    model,
    max_tokens: 4000,
    output_config: { effort: effectiveEffort(effort) },
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: [...docs, { type: "text", text: question }] }],
  };
}

export function toAnswer(message: Anthropic.Message, chunks: Chunk[]): { parts: AnswerPart[]; sources: Source[] } {
  const sources: Source[] = [];
  const byDoc = new Map<number, Source>();
  const parts: AnswerPart[] = [];
  for (const block of message.content) {
    if (block.type !== "text" || block.text === "") continue;
    const nums: number[] = [];
    for (const cit of block.citations ?? []) {
      if (cit.type !== "char_location") continue;
      const chunk = chunks[cit.document_index];
      if (!chunk) continue;
      let src = byDoc.get(cit.document_index);
      if (!src) {
        src = { n: sources.length + 1, url: chunk.url, title: titleOf(chunk), quotes: [] };
        byDoc.set(cit.document_index, src);
        sources.push(src);
      }
      if (!src.quotes.includes(cit.cited_text)) src.quotes.push(cit.cited_text);
      if (!nums.includes(src.n)) nums.push(src.n);
    }
    parts.push({ text: block.text, sources: nums });
  }
  return { parts, sources };
}
