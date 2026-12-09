import { createHash } from "node:crypto";
import GithubSlugger from "github-slugger";
import type { Chunk } from "../src/types";

const HEADING = /^ {0,3}(#{1,4})[ \t]+(.+?)(?:[ \t]+#+)?[ \t]*$/;
const FENCE = /^ {0,3}(`{3,}|~{3,})/;

interface Section { headingPath: string[]; anchor: string; lines: string[] }

/** Split a page into chunks at ##-#### headings; long sections split at blank lines outside code fences, then at line breaks. */
export function chunkPage(page: { url: string; title: string; body: string }, maxChars = 1600): Chunk[] {
  const slugger = new GithubSlugger();
  const sections: Section[] = [{ headingPath: [], anchor: "", lines: [] }];
  const stack: { level: number; text: string }[] = [];
  let fence: { ch: string; len: number } | null = null;

  for (const line of page.body.split(/\r?\n/)) {
    const f = FENCE.exec(line);
    if (fence) {
      if (f && f[1][0] === fence.ch && f[1].length >= fence.len && line.trim() === f[1]) fence = null;
      sections[sections.length - 1].lines.push(line);
      continue;
    }
    if (f) {
      fence = { ch: f[1][0], len: f[1].length };
      sections[sections.length - 1].lines.push(line);
      continue;
    }
    const h = HEADING.exec(line);
    if (h) {
      const level = Math.max(h[1].length, 2); // h1 is treated like h2
      const text = h[2].trim();
      while (stack.length && stack[stack.length - 1].level >= level) stack.pop();
      stack.push({ level, text });
      sections.push({ headingPath: stack.map((s) => s.text), anchor: slugger.slug(text), lines: [] });
      continue;
    }
    sections[sections.length - 1].lines.push(line);
  }

  const chunks: Chunk[] = [];
  for (const s of sections) {
    for (const text of packBlocks(splitBlocks(s.lines), maxChars)) {
      const index = chunks.length;
      chunks.push({
        id: createHash("sha256").update(`${page.url}|${index}`).digest("hex").slice(0, 32),
        url: s.anchor ? `${page.url}#${s.anchor}` : page.url,
        pageTitle: page.title,
        headingPath: s.headingPath,
        anchor: s.anchor,
        text,
      });
    }
  }
  return chunks;
}

/** Blocks are runs of lines separated by blank lines that sit outside code fences. */
function splitBlocks(lines: string[]): string[] {
  const blocks: string[] = [];
  let cur: string[] = [];
  let fence: { ch: string; len: number } | null = null;
  const flush = () => {
    const t = cur.join("\n").trim();
    if (t) blocks.push(t);
    cur = [];
  };
  for (const line of lines) {
    const f = FENCE.exec(line);
    if (fence) {
      if (f && f[1][0] === fence.ch && f[1].length >= fence.len && line.trim() === f[1]) fence = null;
    } else if (f) {
      fence = { ch: f[1][0], len: f[1].length };
    } else if (line.trim() === "") {
      flush();
      continue;
    }
    cur.push(line);
  }
  flush();
  return blocks;
}

/** Split an oversize non-code block at single line breaks; tables repeat their header and separator. */
function splitLongBlock(block: string, maxChars: number): string[] {
  if (FENCE.test(block)) return [block];
  const lines = block.split("\n");
  const isTable = lines.length > 2 && lines[0].trim().startsWith("|") && /^\s*\|?[\s:|-]+\|[\s:|-]*$/.test(lines[1]) && lines[1].includes("-");
  const header = isTable ? lines.slice(0, 2).join("\n") : "";
  const body = isTable ? lines.slice(2) : lines;
  const pieces: string[] = [];
  let cur = header;
  let hasRow = false;
  for (const line of body) {
    if (hasRow && cur.length + 1 + line.length > maxChars) {
      pieces.push(cur);
      cur = header;
      hasRow = false;
    }
    cur = cur ? cur + "\n" + line : line;
    hasRow = true;
  }
  if (hasRow) pieces.push(cur);
  return pieces;
}

/** Greedily join blocks up to maxChars; a code block longer than maxChars stays whole in its own chunk. */
function packBlocks(blocks: string[], maxChars: number): string[] {
  const out: string[] = [];
  let cur = "";
  for (const b of blocks) {
    if (b.length > maxChars) {
      if (cur) out.push(cur);
      out.push(...splitLongBlock(b, maxChars));
      cur = "";
    } else if (!cur) {
      cur = b;
    } else if (cur.length + 2 + b.length <= maxChars) {
      cur += "\n\n" + b;
    } else {
      out.push(cur);
      cur = b;
    }
  }
  if (cur) out.push(cur);
  return out;
}
