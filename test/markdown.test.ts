import { describe, expect, it } from "vitest";
import { renderMarkdown, toDom } from "../public/markdown.js";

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
  it("skips tags outside the allow-list but allows div/span/dl/dt/dd", () => {
    const doc = fakeDoc();
    const frag = toDom(
      [{ tag: "script", children: ["x"] }, { tag: "div", children: [{ tag: "dd", children: ["y"] }] }],
      doc as unknown as Document,
    ) as unknown as ReturnType<typeof doc.createElement>;
    expect(frag.kids.map((k) => (k as { tag: string }).tag)).toEqual(["div"]);
  });
});
