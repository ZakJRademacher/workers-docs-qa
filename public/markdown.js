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

/**
 * @param {string} s
 * @returns {MdNode[]}
 */
function parseInline(s) {
  /** @type {MdNode[]} */
  const out = [];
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
        out.push({ tag: "strong", children: parseInline(s.slice(i + 2, j)) });
        i = j + 2;
        continue;
      }
      push(out, "**");
      i += 2;
      continue;
    } else if (c === "*" || c === "_") {
      const ok = c === "*" || !isAlnum(s[i - 1]);
      if (ok && s[i + 1] !== undefined && !/\s/.test(s[i + 1]) && s[i + 1] !== c) {
        let j = i + 1;
        for (;;) {
          j = s.indexOf(c, j);
          if (j === -1) break;
          if (!/\s/.test(s[j - 1]) && (c === "*" || !isAlnum(s[j + 1]))) break;
          j++;
        }
        if (j > i + 1) {
          out.push({ tag: "em", children: parseInline(s.slice(i + 1, j)) });
          i = j + 1;
          continue;
        }
      }
    } else if (c === "[") {
      const close = s.indexOf("](", i + 1);
      if (close > i) {
        let depth = 1;
        let k = close + 2;
        while (k < s.length && depth > 0) {
          if (s[k] === "(") depth++;
          else if (s[k] === ")") depth--;
          k++;
        }
        if (depth === 0) {
          const inner = parseInline(s.slice(i + 1, close));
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
const HEADING = /^\s{0,3}(#{1,6})\s+(.*?)\s*#*\s*$/;
const ITEM = /^(\s*)([-*]|\d+\.)\s+(.*)$/;
const SEP = /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/;

/** @param {string} row @returns {string[]} */
function splitRow(row) {
  let r = row.trim();
  if (r.startsWith("|")) r = r.slice(1);
  if (r.endsWith("|") && !r.endsWith("\\|")) r = r.slice(0, -1);
  return r.split(/(?<!\\)\|/).map((c) => c.replace(/\\\|/g, "|").trim());
}

/** @param {string[]} lines @param {number} i */
function startsTable(lines, i) {
  const a = lines[i];
  const b = lines[i + 1];
  return b !== undefined && a.includes("|") && b.includes("|") && b.includes("-") && SEP.test(b);
}

/** @param {string[]} lines @param {number} i */
function startsBlock(lines, i) {
  const l = lines[i];
  return FENCE.test(l) || HEADING.test(l) || /^\s{0,3}>/.test(l) || ITEM.test(l) || startsTable(lines, i);
}

/**
 * Parse a list starting at lines[0]; returns the node and lines consumed.
 * @param {string[]} lines
 * @returns {{ node: MdNode, used: number }}
 */
function parseList(lines) {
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
    const children = parseInline(text);
    if (nested.length) children.push(parseList(nested).node);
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

/** @param {string[]} lines @returns {MdNode[]} */
function parseBlocks(lines) {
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
      out.push({ tag: m[1].length <= 2 ? "h3" : "h4", children: parseInline(m[2]) });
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
    } else if (/^\s{0,3}>/.test(line)) {
      /** @type {string[]} */
      const inner = [];
      while (i < lines.length && /^\s{0,3}>/.test(lines[i])) inner.push(lines[i++].replace(/^\s{0,3}> ?/, ""));
      out.push({ tag: "blockquote", children: parseBlocks(inner) });
    } else if (ITEM.test(line)) {
      const { node, used } = parseList(lines.slice(i));
      out.push(node);
      i += used;
    } else {
      /** @type {string[]} */
      const para = [line.trim()];
      i++;
      while (i < lines.length && lines[i].trim() !== "" && !startsBlock(lines, i)) para.push(lines[i++].trim());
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
  return parseBlocks(String(text).split(/\r?\n/));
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
      if (ATTRS.has(k)) el.setAttribute(k, String(v));
    }
    build(n.children ?? [], doc, el);
    parent.appendChild(el);
  }
}
