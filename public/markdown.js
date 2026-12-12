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
const MARKER = /\uE000(\d+)\uE001/g;
const STRAY = /[\uE000\uE001]/g;
/** All citation markers found in a string, concatenated. @param {string} str */
const markersIn = (str) => (str.match(MARKER) ?? []).join("");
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
          const rawUrl = s.slice(close + 2, k - 1);
          const urlMarks = markersIn(rawUrl);
          const href = safeHref(rawUrl.replace(MARKER, "").replace(STRAY, ""));
          let rawText = s.slice(i + 1, close);
          let textMarks = "";
          if (href) {
            // Markers in link text move to just after the link (no nested anchors).
            textMarks = markersIn(rawText);
            rawText = rawText.replace(MARKER, "");
          }
          const inner = parseInline(rawText, depth + 1);
          if (href) {
            out.push({
              tag: "a",
              attrs: { href, target: "_blank", rel: "noopener noreferrer" },
              children: inner,
            });
          } else {
            for (const n of inner) push(out, n);
          }
          push(out, textMarks + urlMarks);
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
// `[^]*` (not `.*$`): a \r or U+2028 in the line must not make the match backtrack.
const HEADING = /^\s{0,3}(#{1,6})\s+([^]*)/;
const ITEM = /^(\s*)([-*]|\d+\.)\s+([^]*)/;

/** @param {string} row @returns {string[]} */
function splitRow(row) {
  let r = row.trim();
  if (r.startsWith("|")) r = r.slice(1);
  if (r.endsWith("|") && !r.endsWith("\\|")) r = r.slice(0, -1);
  // Manual split: "\|" is a literal pipe. (No regex lookbehind: old Safari cannot parse it.)
  /** @type {string[]} */
  const cells = [];
  let cell = "";
  for (let k = 0; k < r.length; k++) {
    if (r[k] === "\\" && r[k + 1] === "|") {
      cell += "|";
      k++;
    } else if (r[k] === "|") {
      cells.push(cell.trim());
      cell = "";
    } else {
      cell += r[k];
    }
  }
  cells.push(cell.trim());
  return cells;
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
    /** @type {(string[] | MdNode)[]} nested list lines, or a finished fenced block */
    const blocks = [];
    while (i < lines.length && lines[i].trim() !== "") {
      const n = ITEM.exec(lines[i]);
      const indent = /^\s*/.exec(lines[i])?.[0].length ?? 0;
      if (indent <= base) break;
      if (FENCE.test(lines[i])) {
        // An indented fence belongs to the item: keep every line up to the closing fence.
        i++;
        /** @type {string[]} */
        const body = [];
        while (i < lines.length && !FENCE.test(lines[i])) {
          const l = lines[i++];
          body.push(l.slice(Math.min(indent, /^\s*/.exec(l)?.[0].length ?? 0)));
        }
        const closing = i < lines.length ? markersIn(lines[i]) : "";
        i++;
        blocks.push({ tag: "pre", children: [{ tag: "code", children: body.length ? [body.join("\n")] : [] }] });
        if (closing) blocks.push(closing);
      } else if (n) {
        const last = blocks[blocks.length - 1];
        if (Array.isArray(last)) last.push(lines[i]);
        else blocks.push([lines[i]]);
        i++;
      } else if (blocks.length === 0) {
        text += " " + lines[i].trim();
        i++;
      } else {
        break;
      }
    }
    const children = [];
    if (depth >= MAX_DEPTH) {
      // Too deep: keep the nested lines as text rather than recursing.
      for (const b of blocks) if (Array.isArray(b)) for (const l of b) text += " " + l.trim();
    }
    children.push(...parseInline(text));
    for (const b of blocks) {
      if (!Array.isArray(b)) {
        children.push(b);
        continue;
      }
      if (depth >= MAX_DEPTH) continue;
      // Nested lines may have uneven indentation: parse them all, never drop any.
      let at = 0;
      while (at < b.length) {
        const sub = parseList(b.slice(at), depth + 1);
        children.push(sub.node);
        at += sub.used;
      }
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
      // A marker glued to the closing fence is kept and ends up after the pre.
      const closing = i < lines.length ? markersIn(lines[i]) : "";
      i++;
      out.push({ tag: "pre", children: [{ tag: "code", children: body.length ? [body.join("\n")] : [] }] });
      if (closing) out.push({ tag: "p", children: [closing] });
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
        // A marker after the row's last "|" lands in an extra cell: fold it back.
        if (cells.length > head.length) {
          cells[head.length - 1] += markersIn(cells.slice(head.length).join(""));
        }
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

export const MARK_OPEN = "\uE000";
export const MARK_CLOSE = "\uE001";

/**
 * Join answer parts into one string, with a citation marker per source placed
 * before each part's trailing whitespace.
 * @param {{ text: string, sources: number[] }[]} parts
 * @returns {string}
 */
export function withMarkers(parts) {
  let out = "";
  for (const p of parts) {
    const text = String(p.text);
    const body = text.trimEnd();
    out += body + (p.sources ?? []).map((n) => MARK_OPEN + n + MARK_CLOSE).join("") + text.slice(body.length);
  }
  return out;
}

/** @typedef {{ url: string }} Source */

/** @param {number} n @param {Source[]} sources @returns {MdNode | null} */
function citeNode(n, sources) {
  const src = sources[n - 1];
  const href = src && typeof src.url === "string" ? safeHref(src.url) : null;
  if (!href) return null;
  return {
    tag: "sup",
    attrs: { class: "cite" },
    children: [{
      tag: "a",
      attrs: { href, target: "_blank", rel: "noopener noreferrer", "aria-label": "Source " + n },
      children: ["[" + n + "]"],
    }],
  };
}

/** Strip markers from literal text; returns clean text and the cite nodes found. @param {string} str @param {Source[]} sources */
function extract(str, sources) {
  /** @type {MdNode[]} */
  const cites = [];
  const text = str.replace(MARKER, (_, d) => {
    const c = citeNode(parseInt(d, 10), sources);
    if (c) cites.push(c);
    return "";
  }).replace(STRAY, "");
  return { text, cites };
}

/** Inline-level pass: markers become sups where they fall, except after code. @param {MdNode[]} nodes @param {Source[]} sources @returns {MdNode[]} */
function citeInline(nodes, sources) {
  /** @type {MdNode[]} */
  const out = [];
  for (const n of nodes) {
    if (typeof n === "string") {
      let last = 0;
      let m;
      MARKER.lastIndex = 0;
      while ((m = MARKER.exec(n)) !== null) {
        push(out, n.slice(last, m.index).replace(STRAY, ""));
        const c = citeNode(parseInt(m[1], 10), sources);
        if (c) out.push(c);
        last = m.index + m[0].length;
      }
      push(out, n.slice(last).replace(STRAY, ""));
    } else if (n.tag === "pre") {
      // A fenced block nested in a list item: markers in it move out after the pre.
      const [code] = n.children;
      const [clean, ...cites] = citeInline(typeof code === "string" || !code ? [] : [code], sources);
      out.push({ ...n, children: clean ? [clean] : [] }, ...cites.filter((c) => typeof c !== "string" && c.tag === "sup"));
    } else if (n.tag === "code") {
      const text = n.children.map((c) => (typeof c === "string" ? c : "")).join("");
      const { text: clean, cites } = extract(text, sources);
      out.push({ ...n, children: clean === "" ? [] : [clean] }, ...cites);
    } else {
      out.push({ ...n, children: citeInline(n.children, sources) });
    }
  }
  return out;
}

/** @param {MdNode} n @param {MdNode[]} cites @returns {boolean} true if attached */
function attach(n, cites) {
  if (typeof n === "string") return false;
  switch (n.tag) {
    case "p": case "h3": case "h4": case "td": case "th":
      n.children.push(...cites);
      return true;
    case "li": {
      const at = n.children.findIndex((c) => typeof c !== "string" && (c.tag === "ul" || c.tag === "ol"));
      n.children.splice(at === -1 ? n.children.length : at, 0, ...cites);
      return true;
    }
    case "ul": case "ol": case "tr": case "thead": case "tbody": case "table": {
      const kids = n.tag === "table" ? [...n.children].reverse() : [n.children[n.children.length - 1]];
      for (const k of kids) if (k && attach(k, cites)) return true;
      return false;
    }
    case "blockquote": {
      const k = n.children[n.children.length - 1];
      if (k && attach(k, cites)) return true;
      n.children.push(...cites);
      return true;
    }
    default:
      return false;
  }
}

/** Block-level pass. @param {MdNode[]} blocks @param {Source[]} sources @returns {MdNode[]} */
function citeBlocks(blocks, sources) {
  /** @type {MdNode[]} */
  const out = [];
  for (const b of blocks) {
    if (typeof b === "string") continue;
    if (b.tag === "p" && b.children.every((c) => typeof c === "string" && c.replace(MARKER, "").replace(STRAY, "").trim() === "")) {
      // Markers alone between blocks: attach to the previous block, or drop.
      const { cites } = extract(b.children.join(""), sources);
      const prev = out[out.length - 1];
      if (cites.length && prev) {
        if (!attach(prev, cites)) out.push(...cites);
      }
      continue;
    }
    if (b.tag === "pre") {
      const [code] = b.children;
      const [clean, ...cites] = citeInline(typeof code === "string" || !code ? [] : [code], sources);
      out.push({ ...b, children: clean ? [clean] : [] }, ...cites.filter((c) => typeof c !== "string" && c.tag === "sup"));
    } else if (b.tag === "blockquote") {
      out.push({ ...b, children: citeBlocks(b.children, sources) });
    } else {
      out.push(...citeInline([b], sources));
    }
  }
  return out;
}

/**
 * @param {string} text
 * @param {{ sources?: Source[] }} [opts] sources are 1-based targets of citation markers
 * @returns {MdNode[]}
 */
export function renderMarkdown(text, opts) {
  const str = String(text);
  const blocks = parseBlocks(str.split(/\r?\n/), 0);
  if (!STRAY.test(str)) return blocks;
  STRAY.lastIndex = 0;
  return citeBlocks(blocks, opts?.sources ?? []);
}

/**
 * Display-only cleanup of docs text: line breaks become spaces, <sup>x</sup>
 * becomes " (x)", any other tag markup is dropped and its inner text kept.
 * The result is plain text for renderMarkdown; nothing is set as HTML.
 * @param {string} text
 * @returns {string}
 */
export function cleanQuote(text) {
  return String(text)
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<sup>([^<>]*)<\/sup>/gi, (_m, note, at, whole) => (at > 0 && /\s/.test(whole[at - 1]) ? "" : " ") + "(" + note + ")")
    .replace(/<\/?[a-zA-Z][^<>]*>/g, "");
}

/**
 * A docs heading as nodes for a source title. The title is itself a link, so
 * a link inside it keeps only its label; code spans become code elements.
 * @param {string} text
 * @returns {MdNode[]}
 */
export function titleNodes(text) {
  /** @type {MdNode[]} */
  const out = [];
  const flat = String(text).replace(/\[([^\[\]]*)\]\([^()\s]*\)/g, "$1");
  // split keeps the captured code text at the odd positions.
  flat.split(/`([^`\n]+)`/).forEach((s, i) => {
    if (i % 2) push(out, { tag: "code", children: [s] });
    else push(out, s.replace(/<\/?[a-zA-Z][^<>]*>/g, "").replace(/\\([*_`[\]<>#\\])/g, "$1"));
  });
  return out;
}

/**
 * Cut quoted text at a line boundary. A table always keeps its header and
 * separator rows.
 * @param {string} text
 * @param {number} [maxLines]
 * @returns {{ text: string, clipped: boolean }}
 */
export function clipQuote(text, maxLines = 6) {
  const lines = String(text).trimEnd().split(/\r?\n/);
  const isTable = lines.length > 1 && lines[0].includes("|") && startsTable(lines, 0);
  const keep = Math.max(maxLines, isTable ? 2 : 1);
  if (lines.length <= keep) return { text: String(text), clipped: false };
  return { text: lines.slice(0, keep).join("\n"), clipped: true };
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

/**
 * Scroll boxes (pre, table) are not focusable in every browser: make them
 * reachable by keyboard so wide content can be scrolled without a mouse.
 * @param {ParentNode} root
 */
export function makeScrollable(root) {
  for (const el of root.querySelectorAll("pre, table")) {
    el.setAttribute("tabindex", "0");
    el.setAttribute("role", "region");
    el.setAttribute("aria-label", el.tagName === "PRE" ? "Code" : "Table");
  }
}
