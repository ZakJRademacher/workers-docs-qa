import { describe, expect, it } from "vitest";
import { cleanQuote, clipQuote, makeScrollable, MARK_CLOSE, MARK_OPEN, renderMarkdown, titleNodes, toDom, withMarkers } from "../public/markdown.js";

const t = (tag: string, children: unknown[], attrs?: Record<string, string>) =>
  attrs ? { tag, attrs, children } : { tag, children };

describe("renderMarkdown", () => {
  it("renders strong and inline code in a paragraph", () => {
    expect(renderMarkdown("a **b** `c`")).toEqual([
      t("p", ["a ", t("strong", ["b"]), " ", t("code", ["c"])]),
    ]);
  });
  it("renders em with * and _", () => {
    expect(renderMarkdown("*a* and _b_")).toEqual([
      t("p", [t("em", ["a"]), " and ", t("em", ["b"])]),
    ]);
  });
  it("maps headings to h3/h4", () => {
    expect(renderMarkdown("# A\n\n## B\n\n### C\n\n##### D")).toEqual([
      t("h3", ["A"]), t("h3", ["B"]), t("h4", ["C"]), t("h4", ["D"]),
    ]);
  });
  it("renders a fenced block, ignoring the language", () => {
    expect(renderMarkdown("```js\nconst a = 1;\n```")).toEqual([
      t("pre", [t("code", ["const a = 1;"])]),
    ]);
  });
  it("runs an unclosed fence to the end", () => {
    expect(renderMarkdown("```\na\n**b**")).toEqual([t("pre", [t("code", ["a\n**b**"])])]);
  });
  it("renders bullet lists", () => {
    expect(renderMarkdown("- one\n- two")).toEqual([
      t("ul", [t("li", ["one"]), t("li", ["two"])]),
    ]);
  });
  it("renders numbered lists with start", () => {
    expect(renderMarkdown("3. x\n4. y")).toEqual([
      t("ol", [t("li", ["x"]), t("li", ["y"])], { start: "3" }),
    ]);
    expect(renderMarkdown("1. x")).toEqual([t("ol", [t("li", ["x"])])]);
  });
  it("nests one level by indentation", () => {
    expect(renderMarkdown("- a\n  - b\n- c")).toEqual([
      t("ul", [t("li", ["a", t("ul", [t("li", ["b"])])]), t("li", ["c"])]),
    ]);
  });
  it("renders blockquotes", () => {
    expect(renderMarkdown("> hi **x**")).toEqual([
      t("blockquote", [t("p", ["hi ", t("strong", ["x"])])]),
    ]);
  });
  it("renders GFM tables", () => {
    expect(renderMarkdown("| Limit | Free |\n| --- | --- |\n| CPU | 10 ms |")).toEqual([
      t("table", [
        t("thead", [t("tr", [t("th", ["Limit"]), t("th", ["Free"])])]),
        t("tbody", [t("tr", [t("td", ["CPU"]), t("td", ["10 ms"])])]),
      ]),
    ]);
    expect(renderMarkdown("Limit | Free\n--|--\nCPU | 10 ms")[0]).toHaveProperty("tag", "table");
  });
  it("keeps http(s) links with target and rel", () => {
    expect(renderMarkdown("[docs](https://developers.cloudflare.com/x)")).toEqual([
      t("p", [t("a", ["docs"], {
        href: "https://developers.cloudflare.com/x", target: "_blank", rel: "noopener noreferrer",
      })]),
    ]);
  });
  it("drops non-http links, keeping the text", () => {
    expect(renderMarkdown("[x](javascript:alert(1))")).toEqual([t("p", ["x"])]);
    expect(renderMarkdown("[x](data:text/html,hi)")).toEqual([t("p", ["x"])]);
  });
  it("keeps raw HTML as literal text", () => {
    for (const s of ["<script>alert(1)</script>", "<img src=x onerror=alert(1)>", "<b>"]) {
      expect(renderMarkdown(s)).toEqual([t("p", [s])]);
    }
  });
  it("leaves unmatched ** literal", () => {
    expect(renderMarkdown("a **b")).toEqual([t("p", ["a **b"])]);
  });
  it("does not throw on any prefix of a sample answer", () => {
    const sample = "Intro **bold** text.\n\n| A | B |\n| --- | --- |\n| 1 | 2 |\n\n- one\n  - sub\n- two\n\n1. x\n2. y\n\n```js\nconst a = `x`;\n```\n\n> quote [l](https://x.y) *e*\n";
    for (let i = 0; i <= sample.length; i++) {
      expect(() => renderMarkdown(sample.slice(0, i))).not.toThrow();
    }
  });
});

function textOf(nodes: unknown[]): string {
  return nodes.map((n) => (typeof n === "string" ? n : textOf((n as { children: unknown[] }).children))).join("");
}

// Generous: the guarded regressions took seconds or more, and CI runners are slow.
const BUDGET_MS = 2000;

describe("hardening", () => {
  const fast = (input: string) => {
    const t0 = performance.now();
    expect(() => renderMarkdown(input)).not.toThrow();
    expect(performance.now() - t0).toBeLessThan(BUDGET_MS);
  };
  it("heading with long space run is fast", () => fast("# a" + " ".repeat(20000) + "x"));
  it("heading with a CR after a long space run is fast", () => fast("# " + " ".repeat(100000) + "\rx\r"));
  it("list item with a CR after a long space run is fast", () => fast("- " + " ".repeat(100000) + "\rx\r"));
  it("withMarkers on one long part is fast", () => {
    const t0 = performance.now();
    withMarkers([{ text: "a" + " ".repeat(100000) + "b", sources: [1] }]);
    expect(performance.now() - t0).toBeLessThan(BUDGET_MS);
  });
  it("clipQuote on one long line is fast", () => {
    const t0 = performance.now();
    clipQuote("a" + " ".repeat(100000) + "b");
    expect(performance.now() - t0).toBeLessThan(BUDGET_MS);
  });
  it("still parses headings and items that contain a CR", () => {
    expect(textOf(renderMarkdown("# a\rb"))).toContain("b");
    expect(textOf(renderMarkdown("- a\rb"))).toContain("b");
  });
  it("splits table rows on unescaped pipes only", () => {
    const out = renderMarkdown("| a | b\\|c |\n|---|---|\n| x\\|y | z |");
    expect(textOf(out)).toBe("ab|cx|yz");
  });
  it("many unmatched emphasis openers are fast", () => {
    fast("*a ".repeat(20000));
    fast("_a ".repeat(20000));
  });
  it("many unclosed link openers are fast", () => {
    fast("[a](".repeat(20000));
    fast("[".repeat(20000) + "](x)");
    fast("[a](https://x ".repeat(5000));
  });
  it("table separator lookahead with long spaces is fast", () => fast("a|b\n" + " ".repeat(20000) + "-x|"));
  it("deep quote nesting does not throw and keeps text", () => {
    fast(">".repeat(20000) + "x");
    expect(textOf(renderMarkdown(">".repeat(20000) + "x"))).toContain("x");
  });
  it("deep list nesting does not throw", () => {
    const lines = Array.from({ length: 3000 }, (_, i) => " ".repeat(i + 1) + "- n" + i).join("\n");
    fast(lines);
    expect(textOf(renderMarkdown(lines))).toContain("n2999");
  });
  it("deep inline nesting does not throw", () => fast("*a ".repeat(3000) + "*x".repeat(3000) + "**a".repeat(3000)));
  it("keeps list items with uneven indentation", () => {
    const text = textOf(renderMarkdown("- a\n    - b\n  - c"));
    expect(text).toContain("a");
    expect(text).toContain("b");
    expect(text).toContain("c");
  });
  it("heading still strips closing hashes", () => {
    expect(renderMarkdown("## Title ##")).toEqual([t("h3", ["Title"])]);
    expect(renderMarkdown("# C#")).toEqual([t("h3", ["C#"])]);
  });
});

function fakeDoc() {
  const mk = (tag: string) => ({
    tag, attrs: {} as Record<string, string>, kids: [] as unknown[],
    setAttribute(k: string, v: string) { this.attrs[k] = v; },
    appendChild(n: unknown) { this.kids.push(n); return n; },
  });
  return {
    createElement: (tag: string) => mk(tag),
    createTextNode: (text: string) => ({ text }),
    createDocumentFragment: () => mk("#frag"),
  };
}

describe("toDom", () => {
  it("sets only allow-listed attributes", () => {
    const doc = fakeDoc();
    const frag = toDom(
      [{ tag: "a", attrs: { href: "https://x", onclick: "alert(1)", style: "color:red", class: "c" }, children: ["x"] }],
      doc as unknown as Document,
    ) as unknown as ReturnType<typeof doc.createElement>;
    const a = frag.kids[0] as ReturnType<typeof doc.createElement>;
    expect(a.attrs).toEqual({ href: "https://x", class: "c" });
    expect(a.kids).toEqual([{ text: "x" }]);
  });
  it("never sets a non-http(s) href", () => {
    for (const href of ["javascript:alert(1)", "data:text/html,hi", "  JavaScript:x", "/relative"]) {
      const doc = fakeDoc();
      const frag = toDom([{ tag: "a", attrs: { href, class: "c" }, children: ["x"] }], doc as unknown as Document) as unknown as ReturnType<typeof doc.createElement>;
      const a = frag.kids[0] as ReturnType<typeof doc.createElement>;
      expect(a.attrs).toEqual({ class: "c" });
    }
  });
  it("skips tags outside the allow-list but allows div/span/dl/dt/dd", () => {
    const doc = fakeDoc();
    const frag = toDom(
      [{ tag: "script", children: ["x"] }, { tag: "div", children: [{ tag: "dd", children: ["y"] }] }],
      doc as unknown as Document,
    ) as unknown as ReturnType<typeof doc.createElement>;
    expect(frag.kids.map((k) => (k as { tag: string }).tag)).toEqual(["div"]);
  });
});

describe("citation markers", () => {
  const src = [{ url: "https://d/x" }, { url: "https://d/y" }];
  const sup = (n: number, url = src[n - 1].url) =>
    t("sup", [t("a", [`[${n}]`], { href: url, target: "_blank", rel: "noopener noreferrer", "aria-label": "Source " + n })], { class: "cite" });
  const M = (n: number) => MARK_OPEN + n + MARK_CLOSE;

  it("withMarkers puts markers before trailing whitespace", () => {
    expect(withMarkers([{ text: "gets 10 ms", sources: [1] }, { text: " of CPU.\n\n", sources: [2] }]))
      .toBe("gets 10 ms\uE0001\uE001 of CPU.\uE0002\uE001\n\n");
  });
  it("turns a marker into a sup link", () => {
    expect(renderMarkdown("a" + M(1), { sources: src })).toEqual([t("p", ["a", sup(1)])]);
  });
  it("moves a marker out of inline code", () => {
    expect(renderMarkdown("`fetch()" + M(1) + "`", { sources: src })).toEqual([t("p", [t("code", ["fetch()"]), sup(1)])]);
  });
  it("moves a marker out of a fenced block", () => {
    expect(renderMarkdown("```\nfoo" + M(2) + "\n```", { sources: src })).toEqual([
      t("pre", [t("code", ["foo"])]), sup(2),
    ]);
  });
  it("drops a marker with a missing source, leaving no stray characters", () => {
    expect(renderMarkdown("a" + M(3) + " b", { sources: src })).toEqual([t("p", ["a b"])]);
    expect(renderMarkdown("a" + M(1), {})).toEqual([t("p", ["a"])]);
  });
  it("drops a marker whose url is not http(s)", () => {
    expect(renderMarkdown("a" + M(1), { sources: [{ url: "javascript:alert(1)" }] })).toEqual([t("p", ["a"])]);
  });
  it("removes stray marker characters", () => {
    expect(renderMarkdown("\uE000abc\uE001 d", { sources: src })).toEqual([t("p", ["abc d"])]);
    expect(renderMarkdown("x" + MARK_OPEN + "12", { sources: src })).toEqual([t("p", ["x12"])]);
  });
  it("keeps markers inside table cells and list items", () => {
    const tbl = renderMarkdown("| a | b |\n|---|---|\n| x" + M(1) + " | y |", { sources: src });
    const tr = (tbl[0] as any).children[1].children[0];
    expect(tr.children[0]).toEqual(t("td", ["x", sup(1)]));
    expect(renderMarkdown("- item" + M(2), { sources: src })).toEqual([t("ul", [t("li", ["item", sup(2)])])]);
  });
  it("attaches a between-blocks marker to the previous block, or drops it", () => {
    expect(renderMarkdown("para\n\n" + M(1) + "\n\nnext", { sources: src })).toEqual([
      t("p", ["para", sup(1)]), t("p", ["next"]),
    ]);
    expect(renderMarkdown("- a\n- b\n\n" + M(2), { sources: src })).toEqual([
      t("ul", [t("li", ["a"]), t("li", ["b", sup(2)])]),
    ]);
    expect(renderMarkdown(M(1) + "\n\nnext", { sources: src })).toEqual([t("p", ["next"])]);
  });
  it("keeps a marker that ends a part with a closing fence", () => {
    const parts = [{ text: "```js\nfoo()\n```", sources: [1] }, { text: "\n\nafter", sources: [] }];
    expect(renderMarkdown(withMarkers(parts), { sources: src })).toEqual([
      t("pre", [t("code", ["foo()"])]), sup(1), t("p", ["after"]),
    ]);
    expect(renderMarkdown(withMarkers(parts.slice(0, 1)), { sources: src })).toEqual([
      t("pre", [t("code", ["foo()"])]), sup(1),
    ]);
  });
  it("keeps a marker that ends a part with a table row", () => {
    const out = renderMarkdown(withMarkers([{ text: "| a | b |\n|---|---|\n| x | y |", sources: [2] }]), { sources: src });
    const tr = (out[0] as any).children[1].children[0];
    expect(tr.children).toEqual([t("td", ["x"]), t("td", ["y", sup(2)])]);
  });
  it("keeps a marker inside a link url out of the href", () => {
    expect(renderMarkdown("[a](https://e.com/p" + M(1) + ")", { sources: src })).toEqual([
      t("p", [t("a", ["a"], { href: "https://e.com/p", target: "_blank", rel: "noopener noreferrer" }), sup(1)]),
    ]);
  });
  it("moves a marker in link text to after the link", () => {
    expect(renderMarkdown("[docs" + M(1) + "](https://d/x)", { sources: src })).toEqual([
      t("p", [t("a", ["docs"], { href: "https://d/x", target: "_blank", rel: "noopener noreferrer" }), sup(1)]),
    ]);
  });
  it("stays fast with many markers", () => {
    const text = ("word " + M(1) + " ").repeat(20000);
    const t0 = performance.now();
    renderMarkdown(text, { sources: src });
    expect(performance.now() - t0).toBeLessThan(BUDGET_MS);
  });
});

describe("clipQuote", () => {
  it("leaves short text alone", () => {
    expect(clipQuote("one line")).toEqual({ text: "one line", clipped: false });
  });
  it("clips a long table but keeps header and separator", () => {
    const rows = ["| a | b |", "|---|---|", ...Array.from({ length: 18 }, (_, i) => `| ${i} | x |`)];
    const r = clipQuote(rows.join("\n"), 6);
    expect(r.clipped).toBe(true);
    expect(r.text.split("\n")).toEqual(rows.slice(0, 6));
    expect(clipQuote(rows.join("\n"), 1).text.split("\n")).toEqual(rows.slice(0, 2));
  });
  it("cuts plain text at a line boundary", () => {
    expect(clipQuote("a\nb\nc\nd", 2)).toEqual({ text: "a\nb", clipped: true });
  });
});

describe("cleanQuote", () => {
  it("turns br variants into spaces", () => {
    expect(cleanQuote("a<br>b<br/>c<br />d")).toBe("a b c d");
  });
  it("renders sup as a parenthesised note", () => {
    expect(cleanQuote("Requests<sup>1, 2, 3, 4</sup>")).toBe("Requests (1, 2, 3, 4)");
  });
  it("drops other tags and keeps inner text", () => {
    expect(cleanQuote("<strong>bold</strong> and <a href=\"x\">link</a>")).toBe("bold and link");
  });
  it("leaves comparisons and plain text alone", () => {
    expect(cleanQuote("if a < b and c > d")).toBe("if a < b and c > d");
  });
  it("handles a space before sup without doubling it", () => {
    expect(cleanQuote("Requests <sup>1</sup>")).toBe("Requests (1)");
  });
  it("is linear on whitespace runs ending in an unclosed sup", () => {
    const input = " ".repeat(100000) + "<sup>x";
    const t = performance.now();
    cleanQuote(input);
    expect(performance.now() - t).toBeLessThan(BUDGET_MS);
  });
});

describe("titleNodes", () => {
  const code = (s: string) => ({ tag: "code", children: [s] });
  it("shows code spans as code, without backticks", () => {
    expect(titleNodes("Context (ctx) › `waitUntil`")).toEqual(["Context (ctx) › ", code("waitUntil")]);
  });
  it("keeps only the label of a link, because the title is already a link", () => {
    expect(titleNodes("Via the [Wrangler configuration file](/workers/wrangler/configuration/)")).toEqual(["Via the Wrangler configuration file"]);
    expect(titleNodes("SQL API › [`kv_delete`](/x/#delete)")).toEqual(["SQL API › ", code("kv_delete")]);
  });
  it("drops tags and escapes outside code, and leaves code alone", () => {
    expect(titleNodes("`WorkerCode` › <code>globalOutbound</code>")).toEqual([code("WorkerCode"), " › globalOutbound"]);
    expect(titleNodes("with \\*.workers.dev")).toEqual(["with *.workers.dev"]);
    expect(titleNodes("`env.<BINDING>`")).toEqual([code("env.<BINDING>")]);
  });
  it("leaves plain titles and lone backticks as they are", () => {
    expect(titleNodes("Limits & pricing")).toEqual(["Limits & pricing"]);
    expect(titleNodes("a ` b")).toEqual(["a ` b"]);
  });
  it("stays fast on hostile input", () => {
    const t0 = performance.now();
    for (const s of ["[", "`", "<a", "[x](", "\\"]) titleNodes(s.repeat(30000));
    expect(performance.now() - t0).toBeLessThan(2000);
  });
});

describe("code fences inside list items", () => {
  const src = [{ url: "https://d/x" }];
  const M = (n: number) => MARK_OPEN + n + MARK_CLOSE;
  const code = (n: unknown) => JSON.stringify(n);
  it("renders an indented fence as a nested pre", () => {
    const out = renderMarkdown("1. Install:\n   ```sh\n   npx wrangler dev\n   ```\n2. Next") as any[];
    expect(out).toHaveLength(1);
    const [li1, li2] = out[0].children;
    expect(li1.children[0]).toBe("Install:");
    expect(li1.children[1]).toEqual({ tag: "pre", children: [{ tag: "code", children: ["npx wrangler dev"] }] });
    expect(textOf(li2.children)).toBe("Next");
    expect(code(out)).not.toContain("```");
  });
  it("keeps lines and dedents by the item indent", () => {
    const out = renderMarkdown("- A\n  ```\n  a\n    b\n  ```\n") as any[];
    expect(out[0].children[0].children[1].children[0].children).toEqual(["a\n  b"]);
  });
  it("puts a marker after the closing fence outside the pre", () => {
    const out = renderMarkdown("- A\n  ```\n  x\n  ```" + M(1), { sources: src }) as any[];
    const li = out[0].children[0];
    expect(li.children[1].tag).toBe("pre");
    expect(code(li.children.slice(2))).toContain("cite");
    expect(code(out)).not.toContain(MARK_OPEN);
  });
});

describe("makeScrollable", () => {
  const el = (tag: string) => {
    const attrs: Record<string, string> = {};
    return { tagName: tag.toUpperCase(), attrs, setAttribute: (k: string, v: string) => { attrs[k] = v; } };
  };
  it("makes pre and table scroll boxes keyboard-focusable and labelled", () => {
    const pre = el("pre");
    const table = el("table");
    const root = { querySelectorAll: (sel: string) => (sel === "pre, table" ? [pre, table] : []) };
    makeScrollable(root as any);
    expect(pre.attrs).toEqual({ tabindex: "0", role: "region", "aria-label": "Code" });
    expect(table.attrs).toEqual({ tabindex: "0", role: "region", "aria-label": "Table" });
  });
});
