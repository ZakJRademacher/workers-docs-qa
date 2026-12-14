export interface Chunk { id: string; url: string; pageTitle: string; headingPath: string[]; anchor: string; text: string }
export interface Source { n: number; url: string; title: string; quotes: string[] } // url includes #anchor
export interface AnswerPart { text: string; sources: number[] }
export interface RunConfig { k: number; mode: "vector" | "hybrid"; dedupe: boolean; effort: string; rrfK: number; docs?: string }
export interface Answer { parts: AnswerPart[]; sources: Source[]; retrieved: { id: string; url: string; title: string }[]; model: string; stopReason: string;
  usage: { input_tokens: number; output_tokens: number }; firstTokenMs: number; totalMs: number; config: RunConfig }
