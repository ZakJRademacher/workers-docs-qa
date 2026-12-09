import type { Chunk } from "./types";

export const EMBEDDING_MODEL = "@cf/baai/bge-base-en-v1.5";

export function embeddingInput(c: Chunk): string {
  const head = c.headingPath.length ? ` > ${c.headingPath.join(" > ")}` : "";
  return `${c.pageTitle}${head}\n\n${c.text}`;
}

export async function embed(ai: Ai, texts: string[]): Promise<number[][]> {
  const out = (await ai.run(EMBEDDING_MODEL, { text: texts })) as { data: number[][] };
  return out.data;
}
