import { describe, expect, it } from "vitest";
import { flattenMdx } from "../ingest/flatten";

const none = () => null;

describe("flattenMdx", () => {
  it("reads the title and drops frontmatter and imports", () => {
    const src = `---
pcx_content_type: concept
title: Limits
sidebar:
  order: 2
---

import { Render } from "~/components";

## Spending limits
`;
    const { title, body } = flattenMdx(src, none);
    expect(title).toBe("Limits");
    expect(body).not.toContain("pcx_content_type");
    expect(body).not.toContain("import {");
    expect(body).toContain("## Spending limits");
  });

  it("drops multi-line imports", () => {
    const src = `---
title: T
---

import {
	Render,
	WranglerConfig,
} from "~/components";
import Foo from "~/x.astro";

Text here.
`;
    const { body } = flattenMdx(src, none);
    expect(body).not.toContain("import");
    expect(body).not.toContain("WranglerConfig");
    expect(body).toContain("Text here.");
  });

  it("inlines a partial, or removes Render when it is missing", () => {
    const src = `<Render file="limits_increase" product="workers" />`;
    expect(flattenMdx(src, () => "Ask for more.").body).toContain("Ask for more.");
    expect(flattenMdx(src, none).body).not.toContain("<Render");
  });

  it("handles multi-line Render with extra attributes and passes product and file", () => {
    const calls: string[] = [];
    const src = `Before
<Render
  file="f1"
  product="workers"
  params={{ a: "x > y" }}
/>
After`;
    const { body } = flattenMdx(src, (p, f) => {
      calls.push(`${p}/${f}`);
      return "PARTIAL";
    });
    expect(calls).toEqual(["workers/f1"]);
    expect(body).toContain("Before\nPARTIAL\nAfter");
  });

  it("flattens partials recursively, with frontmatter and imports, up to depth 3", () => {
    const partials: Record<string, string> = {
      "workers/a": `---\ntitle: A\n---\nimport X from "y";\nA1 <Render file="b" product="workers" />`,
      "workers/b": `B1 <Render file="c" product="workers" />`,
      "workers/c": `C1 <Render file="d" product="workers" />`,
      "workers/d": `D1`,
    };
    const read = (p: string, f: string) => partials[`${p}/${f}`] ?? null;
    const { body } = flattenMdx(`<Render file="a" product="workers" />`, read);
    expect(body).toContain("A1 B1 C1");
    expect(body).not.toContain("D1");
    expect(body).not.toContain("title: A");
    expect(body).not.toContain("import");
  });

  it("does not loop forever on a self-referencing partial", () => {
    const read = () => `x <Render file="self" product="workers" />`;
    const { body } = flattenMdx(`<Render file="self" product="workers" />`, read);
    expect(body).toContain("x");
  });

  it("strips Aside tags but keeps content", () => {
    const { body } = flattenMdx(`<Aside type="note">\nKeep this.\n</Aside>`, none);
    expect(body).toContain("Keep this.");
    expect(body).not.toContain("Aside");
  });

  it("turns TabItem labels into a label line", () => {
    const { body } = flattenMdx(`<TabItem label="npm">\nnpm i x\n</TabItem>`, none);
    expect(body).toContain("npm:\nnpm i x");
    expect(body).not.toContain("TabItem");
  });

  it("handles nested components", () => {
    const src = `<Tabs>\n<TabItem label="npm">\nnpm i x\n</TabItem>\n<TabItem label="yarn">\nyarn add x\n</TabItem>\n</Tabs>`;
    const { body } = flattenMdx(src, none);
    expect(body).toContain("npm:\nnpm i x");
    expect(body).toContain("yarn:\nyarn add x");
    expect(body).not.toContain("<");
  });

  it("keeps fenced code unchanged (backtick, tilde, long, indented)", () => {
    const src = [
      "```html",
      "<div>",
      "<Aside>x</Aside>",
      "import a from 'b';",
      "```",
      "~~~~",
      "<span>",
      "```",
      "<Aside>y</Aside>",
      "~~~~",
      "  ```js",
      "  <DashButton />",
      "  ```",
    ].join("\n");
    const { body } = flattenMdx(src, none);
    expect(body).toBe(src);
  });

  it("still flattens components that wrap a fence", () => {
    const src = `<TypeScriptExample>\n\`\`\`ts\n<Foo />\n\`\`\`\n</TypeScriptExample>`;
    const { body } = flattenMdx(src, none);
    expect(body).toBe("```ts\n<Foo />\n```\n".trimEnd());
  });

  it("removes self-closing components", () => {
    const { body } = flattenMdx(`Before\n\n<DashButton url="/x" />\n\nAfter`, none);
    expect(body).not.toContain("DashButton");
    expect(body).toContain("Before");
    expect(body).toContain("After");
  });

  it("handles attribute values containing > and quotes", () => {
    const src = `<Aside type="note" title='a > b "q"'>\nInside.\n</Aside>`;
    const { body } = flattenMdx(src, none);
    expect(body).toBe("Inside.");
  });

  it("leaves lowercase HTML and inline code untouched", () => {
    const src = `A <div class="x">hi</div> and \`<Aside>\` and Promise<Response>.`;
    const { body } = flattenMdx(src, none);
    expect(body).toBe(src);
  });

  it("handles quoted frontmatter titles and CRLF", () => {
    const { title, body } = flattenMdx(`---\r\ntitle: "Hello: world"\r\n---\r\nBody\r\n`, none);
    expect(title).toBe("Hello: world");
    expect(body).toBe("Body");
  });

  it("returns an empty title when there is no frontmatter", () => {
    expect(flattenMdx("Just text", none)).toEqual({ title: "", body: "Just text" });
  });

  it("drops MDX comments, including multi-line ones", () => {
    const body = flattenMdx("Before.\n\n{/* <!-- hidden\nstuff --> */}\n\nAfter {/* inline */}here.", none).body;
    expect(body).not.toContain("{/*");
    expect(body).not.toContain("hidden");
    expect(body).toContain("Before.");
    expect(body).toContain("After here.");
  });

  it("strips {props.x} placeholders but keeps the surrounding text", () => {
    const body = flattenMdx("choose <code>{props.type}</code>. Use {props.filetype} values.", none).body;
    expect(body).not.toContain("{props.");
    expect(body).not.toContain("<code></code>");
    expect(body).toContain("choose");
    expect(body).toContain("values.");
  });

  it("leaves comments and props placeholders inside code untouched", () => {
    const src = "Run `{props.x}` and:\n\n```js\n{/* keep */} {props.y}\n```";
    const body = flattenMdx(src, none).body;
    expect(body).toContain("`{props.x}`");
    expect(body).toContain("{/* keep */} {props.y}");
  });
});
