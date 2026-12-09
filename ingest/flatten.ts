export type ReadPartial = (product: string, file: string) => string | null;

const MAX_DEPTH = 3;

// Turns one docs MDX file into plain Markdown: removes frontmatter and imports,
// inlines <Render> partials, and strips component tags but keeps their content.
// Fenced code blocks are never changed.
export function flattenMdx(
  source: string,
  readPartial: ReadPartial,
  depth = 0,
): { title: string; body: string } {
  let text = source.replace(/\r\n?/g, "\n");
  let title = "";

  const fm = text.match(/^---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)/);
  if (fm) {
    const t = fm[1].match(/^title:[ \t]*(.*?)[ \t]*$/m);
    if (t) title = unquote(t[1]);
    text = text.slice(fm[0].length);
  }

  const out = splitFences(text)
    .map((seg) => (seg.code ? seg.text : flattenText(removeImports(seg.text), readPartial, depth)))
    .join("");

  return { title, body: out.trim() };
}

function unquote(s: string): string {
  const m = s.match(/^(["'])(.*)\1$/);
  return m ? m[2] : s;
}

function removeImports(text: string): string {
  return text
    .replace(/^import\s[^;"']*?\sfrom\s*["'][^"']+["'];?[ \t]*(?:\n|$)/gm, "")
    .replace(/^import\s*["'][^"']+["'];?[ \t]*(?:\n|$)/gm, "");
}

interface Segment {
  code: boolean;
  text: string;
}

// Splits text into alternating prose and fenced-code segments (line based).
function splitFences(text: string): Segment[] {
  const lines = text.split("\n");
  const segs: Segment[] = [];
  let cur: string[] = [];
  let curCode = false;
  let fenceChar = "";
  let fenceLen = 0;

  const flush = () => {
    if (cur.length) segs.push({ code: curCode, text: cur.join("") });
    cur = [];
  };

  lines.forEach((line, idx) => {
    const piece = idx < lines.length - 1 ? line + "\n" : line;
    if (!curCode) {
      const m = line.match(/^[ \t]*(`{3,}|~{3,})/);
      if (m) {
        flush();
        curCode = true;
        fenceChar = m[1][0];
        fenceLen = m[1].length;
      }
      cur.push(piece);
    } else {
      cur.push(piece);
      const m = line.match(/^[ \t]*(`{3,}|~{3,})[ \t]*$/);
      if (m && m[1][0] === fenceChar && m[1].length >= fenceLen) {
        flush();
        curCode = false;
      }
    }
  });
  flush();
  return segs;
}

interface Tag {
  end: number;
  name: string;
  closing: boolean;
  selfClosing: boolean;
  attrs: string;
}

function isUpper(c: string | undefined): boolean {
  return c !== undefined && c >= "A" && c <= "Z";
}

// Reads a component tag starting at text[i] === "<". Returns null if it is not
// a well-formed tag whose name starts with an uppercase letter.
function scanTag(text: string, i: number): Tag | null {
  let j = i + 1;
  const closing = text[j] === "/";
  if (closing) j++;
  if (!isUpper(text[j])) return null;
  const nameStart = j;
  while (j < text.length && /[\w.]/.test(text[j])) j++;
  const name = text.slice(nameStart, j);
  const attrStart = j;

  while (j < text.length) {
    const c = text[j];
    if (c === '"' || c === "'") {
      const k = text.indexOf(c, j + 1);
      if (k < 0) return null;
      j = k + 1;
    } else if (c === "{") {
      let depth = 0;
      while (j < text.length) {
        const d = text[j];
        if (d === '"' || d === "'" || d === "`") {
          const k = text.indexOf(d, j + 1);
          if (k < 0) return null;
          j = k + 1;
          continue;
        }
        if (d === "{") depth++;
        else if (d === "}") {
          depth--;
          if (depth === 0) {
            j++;
            break;
          }
        }
        j++;
      }
      if (depth !== 0) return null;
    } else if (c === ">") {
      return { end: j + 1, name, closing, selfClosing: false, attrs: text.slice(attrStart, j) };
    } else if (c === "/" && text[j + 1] === ">") {
      return { end: j + 2, name, closing, selfClosing: true, attrs: text.slice(attrStart, j) };
    } else {
      j++;
    }
  }
  return null;
}

function attr(attrs: string, name: string): string | null {
  const m = attrs.match(
    new RegExp(`(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|\\{\\s*["'\`]([^"'\`]*)["'\`]\\s*\\})`),
  );
  return m ? (m[1] ?? m[2] ?? m[3] ?? null) : null;
}

function flattenText(text: string, readPartial: ReadPartial, depth: number): string {
  let out = "";
  let i = 0;

  while (i < text.length) {
    const c = text[i];

    // Inline code spans are copied as-is.
    if (c === "`") {
      let n = 1;
      while (text[i + n] === "`") n++;
      const run = "`".repeat(n);
      const close = text.indexOf(run, i + n);
      if (close >= 0) {
        out += text.slice(i, close + n);
        i = close + n;
      } else {
        out += run;
        i += n;
      }
      continue;
    }

    // MDX comments are dropped; {props.x} placeholders are dropped but the text around them stays.
    if (c === "{") {
      if (text.startsWith("{/*", i)) {
        const close = text.indexOf("*/}", i + 3);
        if (close >= 0) {
          i = close + 3;
          continue;
        }
      }
      const ph = text.slice(i).match(/^\{props\.[\w.]+\}/);
      if (ph) {
        i += ph[0].length;
        if (/\s$/.test(out)) while (text[i] === " " || text[i] === "	") i++;
        continue;
      }
    }

    const prev = i > 0 ? text[i - 1] : "";
    const looksLikeTag =
      c === "<" &&
      !/[A-Za-z0-9_]/.test(prev) &&
      (isUpper(text[i + 1]) || (text[i + 1] === "/" && isUpper(text[i + 2])));
    const tag = looksLikeTag ? scanTag(text, i) : null;
    if (!tag) {
      out += c;
      i++;
      continue;
    }

    let replacement = "";
    if (!tag.closing && tag.name === "Render") {
      const file = attr(tag.attrs, "file");
      const product = attr(tag.attrs, "product");
      if (file && product && depth < MAX_DEPTH) {
        const partial = readPartial(product, file);
        if (partial !== null) replacement = flattenMdx(partial, readPartial, depth + 1).body;
      }
    } else if (!tag.closing && tag.name === "TabItem") {
      const label = attr(tag.attrs, "label");
      if (label) replacement = `${label}:`;
    }

    if (replacement) {
      out += replacement;
      i = tag.end;
      continue;
    }

    // Removed tag: if it sits alone on its line, drop the whole line.
    const lineStart = out.lastIndexOf("\n") + 1;
    const after = text.slice(tag.end).match(/^[ \t]*(?:\n|$)/);
    if (after && /^[ \t]*$/.test(out.slice(lineStart))) {
      out = out.slice(0, lineStart);
      i = tag.end + after[0].length;
    } else {
      i = tag.end;
    }
  }
  return out.replace(/<code>\s*<\/code>/g, "");
}
