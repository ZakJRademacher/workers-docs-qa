// Markdown subset renderer. It turns text into a tree of plain objects and
// never produces HTML: toDom builds elements with createElement/createTextNode
// only, so model or docs text can never become markup.

/**
 * @typedef {string | { tag: string, attrs?: Record<string, string>, children: MdNode[] }} MdNode
 */

const RENDER_TAGS = new Set([
  "p", "h3", "h4", "strong", "em", "code", "pre", "ul", "ol", "li",
  "table", "thead", "tbody", "tr", "th", "td", "a", "sup", "blockquote", "br",
]);
// toDom also builds section scaffolding for the page; any other tag is skipped.
const DOM_TAGS = new Set([...RENDER_TAGS, "div", "span", "dl", "dt", "dd"]);
const ATTRS = new Set([
  "href", "class", "target", "rel", "start", "id", "aria-label",
  "data-example", "data-lo", "data-hi", "data-v",
]);

/** @param {MdNode[]} out @param {MdNode} n */
function push(out, n) {
  if (typeof n === "string") {
    if (n === "") return;
    if (typeof out[out.length - 1] === "string") {
      out[out.length - 1] += n;
      return;
    }
  }
  out.push(n);
}

const isAlnum = (/** @type {string | undefined} */ c) => c !== undefined && /[A-Za-z0-9]/.test(c);

/** @param {string} url */
function safeHref(url) {
  try {
    const u = new URL(url.trim());
    return u.protocol === "http:" || u.protocol === "https:" ? u.href : null;
  } catch {
    return null;
  }
}

const MAX_DEPTH = 8;
const MAX_URL_SCAN = 2000;

/**
 * @param {string} s
 * @param {number} [depth]
 * @returns {MdNode[]}
 */
function parseInline(s, depth = 0) {
  // Past the nesting cap the rest stays literal text (nothing is lost).
  if (depth > MAX_DEPTH) return s === "" ? [] : [s];
  /** @type {MdNode[]} */
  const out = [];
  // No valid closer exists at or after these indexes, so later openers skip the scan.
  /** @type {Record<string, number>} */
  const noCloser = { "*": Infinity, _: Infinity };
  let nextClose = -2; // cached indexOf("](") result
  let cachedClose = -1;
  /** @type {number | null} */
  let cachedEnd = null;
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === "`") {
      const j = s.indexOf("`", i + 1);
      if (j > i + 1) {
        out.push({ tag: "code", children: [s.slice(i + 1, j)] });
        i = j + 1;
        continue;
      }
    } else if (c === "*" && s[i + 1] === "*") {
      const j = s.indexOf("**", i + 2);
      if (j > i + 2) {
        out.push({ tag: "strong", children: parseInline(s.slice(i + 2, j), depth + 1) });
        i = j + 2;
        continue;
      }
      push(out, "**");
      i += 2;
      continue;
    } else if (c === "*" || c === "_") {
      const ok = c === "*" || !isAlnum(s[i - 1]);
      if (ok && i + 1 < noCloser[c] && s[i + 1] !== undefined && !/\s/.test(s[i + 1]) && s[i + 1] !== c) {
        let j = i + 1;
        for (;;) {
          j = s.indexOf(c, j);
          if (j === -1) break;
          if (!/\s/.test(s[j - 1]) && (c === "*" || !isAlnum(s[j + 1]))) break;
          j++;
        }
        if (j > i + 1) {
          out.push({ tag: "em", children: parseInline(s.slice(i + 1, j), depth + 1) });
          i = j + 1;
          continue;
        }
        noCloser[c] = Math.min(noCloser[c], i + 1);
      }
    } else if (c === "[") {
      if (nextClose !== -1 && nextClose < i + 1) nextClose = s.indexOf("](", i + 1);
      const close = nextClose;
      if (close > i) {
        if (cachedClose !== close) {
          cachedClose = close;
          let paren = 1;
          let k = close + 2;
          const stop = Math.min(s.length, close + 2 + MAX_URL_SCAN);
          while (k < stop && paren > 0) {
            if (s[k] === "(") paren++;
            else if (s[k] === ")") paren--;
            k++;
          }
          cachedEnd = paren === 0 ? k : null;
        }
        const k = cachedEnd;
        if (k !== null) {
          const inner = parseInline(s.slice(i + 1, close), depth + 1);
          const href = safeHref(s.slice(close + 2, k - 1));
          if (href) {
            out.push({
              tag: "a",
              attrs: { href, target: "_blank", rel: "noopener noreferrer" },
              children: inner,
            });
          } else {
            for (const n of inner) push(out, n);
          }
          i = k;
          continue;
        }
      }
    }
    push(out, c);
    i++;
  }
  return out;
}

const FENCE = /^\s*```/;
const HEADING = /^\s{0,3}(#{1,6})\s+(.*)$/;
const ITEM = /^(\s*)([-*]|\d+\.)\s+(.*)$/;

/** @param {string} row @returns {string[]} */
function splitRow(row) {
  let r = row.trim();
  if (r.startsWith("|")) r = r.slice(1);
  if (r.endsWith("|") && !r.endsWith("\\|")) r = r.slice(0, -1);
  return r.split(/(?<!\\)\|/).map((c) => c.replace(/\\\|/g, "|").trim());
}

/** Heading text without a closing run of #s (only when separated by a space). @param {string} text */
function headingText(text) {
  const t = text.trimEnd();
  let k = t.length;
  while (k > 0 && t[k - 1] === "#") k--;
  return k < t.length && (k === 0 || /\s/.test(t[k - 1])) ? t.slice(0, k).trimEnd() : t;
}

/** @param {string[]} lines @param {number} i */
function startsTable(lines, i) {
  const a = lines[i];
  const b = lines[i + 1];
  return b !== undefined && a.includes("|") && b.includes("|") && b.includes("-") &&
    splitRow(b).every((c) => /^:?-+:?$/.test(c));
}

/** @param {string[]} lines @param {number} i @param {number} depth */
function startsBlock(lines, i, depth) {
  const l = lines[i];
  return FENCE.test(l) || HEADING.test(l) || (depth < MAX_DEPTH && /^\s{0,3}>/.test(l)) || ITEM.test(l) || startsTable(lines, i);
}

/**
 * Parse a list starting at lines[0]; returns the node and lines consumed.
 * @param {string[]} lines
 * @param {number} depth
 * @returns {{ node: MdNode, used: number }}
 */
function parseList(lines, depth) {
  const first = /** @type {RegExpMatchArray} */ (ITEM.exec(lines[0]));
  const base = first[1].length;
  const ordered = /\d/.test(first[2]);
  /** @type {MdNode[]} */
  const items = [];
  let i = 0;
  while (i < lines.length) {
    const m = ITEM.exec(lines[i]);
    if (!m || m[1].length !== base || /\d/.test(m[2]) !== ordered) break;
    let text = m[3];
    i++;
    /** @type {string[]} */
    const nested = [];
    while (i < lines.length && lines[i].trim() !== "") {
      const n = ITEM.exec(lines[i]);
      const indent = /^\s*/.exec(lines[i])?.[0].length ?? 0;
      if (indent <= base) break;
      if (n) nested.push(lines[i]);
      else if (nested.length === 0) text += " " + lines[i].trim();
      else break;
      i++;
    }
    if (depth >= MAX_DEPTH) {
      // Too deep: keep the nested lines as text rather than recursing.
      for (const l of nested) text += " " + l.trim();
      nested.length = 0;
    }
    const children = parseInline(text);
    // Nested lines may have uneven indentation: parse them all, never drop any.
    let at = 0;
    while (at < nested.length) {
      const sub = parseList(nested.slice(at), depth + 1);
      children.push(sub.node);
      at += sub.used;
    }
    items.push({ tag: "li", children });
  }
  /** @type {MdNode} */
  const node = { tag: ordered ? "ol" : "ul", children: items };
  if (ordered) {
    const start = parseInt(first[2], 10);
    if (start !== 1) node.attrs = { start: String(start) };
  }
  return { node, used: Math.max(i, 1) };
}

/** @param {string[]} lines @param {number} depth quote nesting @returns {MdNode[]} */
function parseBlocks(lines, depth) {
  /** @type {MdNode[]} */
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line.trim() === "") {
      i++;
    } else if (FENCE.test(line)) {
      i++;
      /** @type {string[]} */
      const body = [];
      while (i < lines.length && !FENCE.test(lines[i])) body.push(lines[i++]);
      i++;
      out.push({ tag: "pre", children: [{ tag: "code", children: body.length ? [body.join("\n")] : [] }] });
    } else if (HEADING.test(line)) {
      const m = /** @type {RegExpExecArray} */ (HEADING.exec(line));
      out.push({ tag: m[1].length <= 2 ? "h3" : "h4", children: parseInline(headingText(m[2])) });
      i++;
    } else if (startsTable(lines, i)) {
      const head = splitRow(line);
      i += 2;
      /** @type {MdNode[]} */
      const rows = [];
      while (i < lines.length && lines[i].trim() !== "" && lines[i].includes("|")) {
        const cells = splitRow(lines[i]);
        const tds = head.map((_, c) => ({ tag: "td", children: parseInline(cells[c] ?? "") }));
        rows.push({ tag: "tr", children: tds });
        i++;
      }
      out.push({
        tag: "table",
        children: [
          { tag: "thead", children: [{ tag: "tr", children: head.map((h) => ({ tag: "th", children: parseInline(h) })) }] },
          { tag: "tbody", children: rows },
        ],
      });
    } else if (depth < MAX_DEPTH && /^\s{0,3}>/.test(line)) {
      /** @type {string[]} */
      const inner = [];
      while (i < lines.length && /^\s{0,3}>/.test(lines[i])) inner.push(lines[i++].replace(/^\s{0,3}> ?/, ""));
      out.push({ tag: "blockquote", children: parseBlocks(inner, depth + 1) });
    } else if (ITEM.test(line)) {
      const { node, used } = parseList(lines.slice(i), 0);
      out.push(node);
      i += used;
    } else {
      /** @type {string[]} */
      const para = [line.trim()];
      i++;
      while (i < lines.length && lines[i].trim() !== "" && !startsBlock(lines, i, depth)) para.push(lines[i++].trim());
      out.push({ tag: "p", children: parseInline(para.join(" ")) });
    }
  }
  return out;
}

/**
 * @param {string} text
 * @param {{ sources?: { url: string }[] }} [opts] accepted for citation markers (not used yet)
 * @returns {MdNode[]}
 */
export function renderMarkdown(text, opts) {
  void opts;
  return parseBlocks(String(text).split(/\r?\n/), 0);
}

/**
 * Build DOM from a node tree. Tags outside the allow-list are skipped along
 * with their children; attributes outside the allow-list are never set.
 * @param {MdNode[]} nodes
 * @param {Document} doc
 * @returns {DocumentFragment}
 */
export function toDom(nodes, doc) {
  const frag = doc.createDocumentFragment();
  build(nodes, doc, frag);
  return frag;
}

/** @param {MdNode[]} nodes @param {Document} doc @param {Node} parent */
function build(nodes, doc, parent) {
  for (const n of nodes) {
    if (typeof n === "string") {
      parent.appendChild(doc.createTextNode(n));
      continue;
    }
    if (!n || !DOM_TAGS.has(n.tag)) continue;
    const el = doc.createElement(n.tag);
    for (const [k, v] of Object.entries(n.attrs ?? {})) {
      if (!ATTRS.has(k)) continue;
      if (k === "href" && safeHref(String(v)) === null) continue;
      el.setAttribute(k, String(v));
    }
    build(n.children ?? [], doc, el);
    parent.appendChild(el);
  }
}
