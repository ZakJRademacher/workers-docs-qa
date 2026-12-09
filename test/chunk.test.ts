import { describe, expect, it } from "vitest";
import { chunkPage } from "../ingest/chunk";

const U = "https://developers.cloudflare.com/workers/platform/limits/";
const page = (body: string) => ({ url: U, title: "Limits", body });

describe("chunkPage", () => {
  it("splits at headings with heading paths, anchors and urls", () => {
    const c = chunkPage(page("Intro.\n## CPU time\nTen ms.\n### Free plan\nDetail."));
    expect(c).toHaveLength(3);
    expect(c[0].anchor).toBe("");
    expect(c[0].url).toBe(U);
    expect(c[0].headingPath).toEqual([]);
    expect(c[1].headingPath).toEqual(["CPU time"]);
    expect(c[1].anchor).toBe("cpu-time");
    expect(c[1].url).toBe(U + "#cpu-time");
    expect(c[1].text).toBe("Ten ms.");
    expect(c[2].headingPath).toEqual(["CPU time", "Free plan"]);
    expect(c[2].anchor).toBe("free-plan");
    expect(c[2].pageTitle).toBe("Limits");
  });

  it("splits a long section at blank lines", () => {
    const p = (ch: string) => ch.repeat(700);
    const c = chunkPage(page(`## A\n${p("a")}\n\n${p("b")}\n\n${p("c")}`), 1600);
    expect(c).toHaveLength(2);
    for (const x of c) {
      expect(x.text.length).toBeLessThanOrEqual(1600);
      expect(x.anchor).toBe("a");
      expect(x.url).toBe(U + "#a");
    }
  });

  it("keeps a long code fence whole as its own chunk", () => {
    const code = "x".repeat(2000);
    const c = chunkPage(page(`## A\nBefore.\n\n\`\`\`js\n${code}\n\`\`\`\n\nAfter.`));
    const big = c.find((x) => x.text.includes(code))!;
    expect(big.text.length).toBeGreaterThanOrEqual(2000);
    expect(big.text).toContain("```js");
    expect(big.text.trimEnd().endsWith("```")).toBe(true);
  });

  it("does not split on headings or blank lines inside fences (backtick or tilde)", () => {
    const c = chunkPage(page("## Real\nText.\n```md\n## Not a heading\n\nmore\n```\n~~~\n### Also not\n~~~"));
    expect(c).toHaveLength(1);
    expect(c[0].headingPath).toEqual(["Real"]);
    expect(c[0].text).toContain("## Not a heading");
  });

  it("gives duplicate headings github-slugger suffixes", () => {
    const c = chunkPage(page("## Note\nA\n## Note\nB"));
    expect(c.map((x) => x.anchor)).toEqual(["note", "note-1"]);
  });

  it("drops empty sections and treats h1 like h2", () => {
    const c = chunkPage(page("# Top\n## Empty\n## Full\nText"));
    expect(c).toHaveLength(1);
    expect(c[0].headingPath).toEqual(["Full"]);
    const d = chunkPage(page("# Top\nHello"));
    expect(d[0].headingPath).toEqual(["Top"]);
  });

  it("makes stable, unique 32-hex ids", () => {
    const body = "Intro.\n## A\nx\n## B\ny\n## C\nz";
    const a = chunkPage(page(body));
    const b = chunkPage(page(body));
    expect(a.map((x) => x.id)).toEqual(b.map((x) => x.id));
    for (const x of a) expect(x.id).toMatch(/^[0-9a-f]{32}$/);
    expect(new Set(a.map((x) => x.id)).size).toBe(a.length);
  });

  it("keeps the host page url for inlined partial text", () => {
    const c = chunkPage(page("## Limits\nPartial text inlined here."));
    expect(c[0].url.startsWith(U)).toBe(true);
  });

  it("splits an oversize non-code block at single line breaks", () => {
    const lines = Array.from({ length: 10 }, (_, i) => `line ${i} ` + "w".repeat(300));
    const c = chunkPage(page(`## A\n${lines.join("\n")}`), 1600);
    expect(c.length).toBeGreaterThan(1);
    for (const x of c) expect(x.text.length).toBeLessThanOrEqual(1600);
    expect(c.map((x) => x.text).join("\n")).toBe(lines.join("\n"));
  });

  it("repeats the table header and separator in each piece of a long table", () => {
    const head = "| Name | Value |\n| --- | --- |";
    const rows = Array.from({ length: 30 }, (_, i) => `| row${i} | ${"v".repeat(100)} |`);
    const c = chunkPage(page(`## T\n${head}\n${rows.join("\n")}`), 1600);
    expect(c.length).toBeGreaterThan(1);
    for (const x of c) {
      expect(x.text.length).toBeLessThanOrEqual(1600);
      expect(x.text.startsWith(head)).toBe(true);
    }
    const all = c.map((x) => x.text).join("\n");
    for (const r of rows) expect(all).toContain(r);
  });

  it("still keeps a long code fence whole", () => {
    const code = Array.from({ length: 50 }, () => "y".repeat(80)).join("\n");
    const c = chunkPage(page(`## A\n\`\`\`js\n${code}\n\`\`\``), 1600);
    expect(c).toHaveLength(1);
    expect(c[0].text).toContain(code);
  });
});
