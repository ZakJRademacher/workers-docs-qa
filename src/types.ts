export interface Chunk { id: string; url: string; pageTitle: string; headingPath: string[]; anchor: string; text: string }
export interface Source { n: number; url: string; title: string; quotes: string[] } // url includes #anchor
export interface AnswerPart { text: string; sources: number[] }
export interface Answer { parts: AnswerPart[]; sources: Source[]; retrieved: { url: string; title: string }[]; model: string; stopReason: string;
  usage: { input_tokens: number; output_tokens: number }; firstTokenMs: number; totalMs: number }
