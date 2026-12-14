import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { buildEvalNodes, chartPos, codeSpans, mountEvalSections, pct } from "../public/eval-section.js";

const data = JSON.parse(readFileSync("public/eval-data.json", "utf8"));

type N = string | { tag: string; attrs?: Record<string, string>; children: N[] };
const text = (n: N): string => (typeof n === "string" ? n : n.children.map(text).join(""));
const find = (nodes: N[], tag: string, out: Exclude<N, string>[] = []) => {
  for (const n of nodes) {
    if (typeof n === "string") continue;
    if (n.tag === tag) out.push(n);
    find(n.children, tag, out);
  }
  return out;
};

describe("pct and chartPos", () => {
  it("rounds to whole percents", () => {
    expect(pct(0.925)).toBe("93%");
    expect(pct(0.7032)).toBe("70%");
  });
  it("maps a 50-100% axis to 0-100, clamped", () => {
    expect(chartPos(0.5)).toBe(0);
    expect(chartPos(1)).toBe(100);
    expect(chartPos(0.3)).toBe(0);
    expect(chartPos(1.2)).toBe(100);
    expect(Math.abs(chartPos(0.87) - 74)).toBeLessThanOrEqual(0.5);
  });
});

describe("buildEvalNodes", () => {
  const { how, tradeoffs } = buildEvalNodes(data);
  const howText = how.map(text).join("\n");
  it("shows both graders with ranges", () => {
    expect(howText).toContain("87% (70–95%)");
    expect(howText).toContain("90% (74–97%)");
    expect(howText).toContain("On 30 test questions, each asked 2 times, 87% of answers");
    expect(howText).toContain("Grader 2 (also reads the sources): 87%, likely between 70% and 95%");
  });
  it("says which copy of the docs the scores come from", () => {
    expect(howText).toContain("Scored on the docs as of 9 December 2026.");
  });
  it("shows figures", () => {
    expect(howText).toContain("235 citations");
    expect(howText).toContain("$0.0008");
    expect(howText).toContain("2.6 s per answer");
    expect(howText).toContain("Every off-topic question declined");
    expect(howText).toContain("Haiku and Opus score level within noise: 90% (74–97%) vs 88% (72–96%)");
  });
  it("chart rows carry positions", () => {
    const rows = find(how, "div").filter((d) => d.attrs?.["data-lo"] !== undefined);
    expect(rows).toHaveLength(2);
    expect(Number(rows[1].attrs!["data-v"])).toBeCloseTo(73.3, 1);
  });
  it("has the change table with 4 body rows and dashes for null", () => {
    const body = find(how, "tbody")[0];
    expect(find(body.children, "tr")).toHaveLength(4);
    expect(find(how, "th").map(text)).toEqual(["Change", "Why", "Measured", "Before", "After", "Kept"]);
    expect(text(body)).toContain("–");
    expect(text(body)).toContain("No");
  });
  it("lists failures, the attack line and links", () => {
    expect(howText).toContain("q18: ");
    expect(howText).toContain("Grader 2 sometimes marks");
    expect(howText).toContain("86% before the last prompt fix, 100% after, on 11 scored cases. A spot check, not proof of safety.");
    expect(find(how, "a").map((a) => a.attrs!.href)).toEqual([data.links.phase3, data.links.phase5a, data.links.results]);
  });
  it("has 5 trade-offs", () => {
    expect(find(tradeoffs, "dt")).toHaveLength(5);
    expect(find(tradeoffs, "dd")).toHaveLength(5);
  });
  it("words declined when not all", () => {
    const d = structuredClone(data);
    d.figures.declinedOk = 0.9;
    expect(buildEvalNodes(d).how.map(text).join("")).toContain("90% of off-topic questions declined");
  });
});

describe("codeSpans", () => {
  it("turns backtick pairs into code nodes", () => {
    expect(codeSpans("like `workers_dev` here")).toEqual(["like ", { tag: "code", children: ["workers_dev"] }, " here"]);
    expect(codeSpans("`a` and `b`")).toHaveLength(3);
  });
  it("leaves unpaired backticks literal", () => {
    expect(codeSpans("a ` b")).toEqual(["a ` b"]);
    expect(codeSpans("plain")).toEqual(["plain"]);
  });
  it("is used for story text in the built nodes", () => {
    const { how, tradeoffs } = buildEvalNodes(data);
    const all = [...how, ...tradeoffs].map(text).join("");
    expect(all).not.toContain("`");
    expect(find(how, "code").length).toBeGreaterThan(0);
  });
});

class FakeEl {
  children: any[] = [];
  attrs: Record<string, string> = {};
  props: Record<string, string> = {};
  parent: FakeEl | null = null;
  style = { setProperty: (k: string, v: string) => { this.props[k] = v; } };
  tagName: string;
  constructor(public tag: string) { this.tagName = tag.toUpperCase(); }
  setAttribute(k: string, v: string) { this.attrs[k] = v; }
  getAttribute(k: string) { return this.attrs[k] ?? null; }
  appendChild(c: any) {
    if (c.tag === "#frag") { for (const k of c.children) this.appendChild(k); c.children = []; return c; }
    if (c instanceof FakeEl) c.parent = this;
    this.children.push(c);
    return c;
  }
  remove() { if (this.parent) this.parent.children = this.parent.children.filter((c) => c !== this); }
  querySelectorAll(sel: string): FakeEl[] {
    const cls = sel.slice(1);
    const out: FakeEl[] = [];
    for (const c of this.children) {
      if (!(c instanceof FakeEl)) continue;
      if ((c.attrs.class ?? "").split(" ").includes(cls)) out.push(c);
      out.push(...c.querySelectorAll(sel));
    }
    return out;
  }
  querySelector(sel: string) { return this.querySelectorAll(sel)[0] ?? null; }
  get elements() { return this.children.filter((c) => c instanceof FakeEl); }
}
const fakeDoc = (tradeoffsThrows = false) => {
  const how = new FakeEl("section");
  how.appendChild(new FakeEl("h2"));
  const tradeoffs = new FakeEl("section");
  if (tradeoffsThrows) tradeoffs.appendChild = () => { throw new Error("boom"); };
  return {
    how,
    tradeoffs,
    doc: {
      getElementById: (id: string) => (id === "how" ? how : id === "tradeoffs" ? tradeoffs : null),
      createElement: (t: string) => new FakeEl(t),
      createTextNode: (s: string) => ({ text: s }),
      createDocumentFragment: () => new FakeEl("#frag"),
    },
  };
};
const flat = (n: any): string => (n.text ?? "") + (n.children ?? []).map(flat).join("");
const okFetch = (async () => ({ ok: true, json: async () => data })) as any;

describe("mountEvalSections", () => {
  it("shows the fallback with a link when the fetch fails", async () => {
    const { doc, how } = fakeDoc();
    await mountEvalSections(doc as any, (() => Promise.reject(new Error("offline"))) as any);
    expect(flat(how)).toContain("The test results didn't load. They're in the repository's write-up.");
    const find2 = (n: any): any => (n.tag === "a" ? n : (n.children ?? []).map(find2).find(Boolean));
    expect(find2(how).attrs.href).toBe("https://github.com/ZakJRademacher/workers-docs-qa/blob/main/evals/results/PHASE5A.md");
  });
  it("sets --lo/--hi/--v on every chart row and makes the table box focusable", async () => {
    const { doc, how, tradeoffs } = fakeDoc();
    await mountEvalSections(doc as any, okFetch);
    const rows = how.querySelectorAll(".chart-row");
    expect(rows).toHaveLength(2);
    for (const r of rows) {
      for (const k of ["--lo", "--hi", "--v"]) expect(r.props[k]).toMatch(/^\d+(\.\d+)?%$/);
      expect(r.props["--lo"]).toBe(r.attrs["data-lo"] + "%");
    }
    const wrap = how.querySelector(".table-wrap")!;
    expect(wrap.attrs).toMatchObject({ tabindex: "0", role: "region", "aria-label": "What was changed" });
    expect(tradeoffs.querySelectorAll(".x")).toEqual([]);
    expect(flat(tradeoffs)).toContain("Haiku, not Opus");
  });
  it("clears a half-filled section before showing the fallback", async () => {
    const { doc, how } = fakeDoc(true);
    await mountEvalSections(doc as any, okFetch);
    const tags = how.elements.map((e: FakeEl) => e.tag);
    expect(tags).toEqual(["h2", "p"]);
    expect(flat(how)).toContain("didn't load");
  });
});
