import { describe, expect, it } from "vitest";
import { evidenceHit, factCoverage } from "../evals/evidence";

const chunks = [
  { id: "a1", url: "https://d/a/#one", text: "alpha limit is 10 ms here" },
  { id: "a2", url: "https://d/a/#two", text: "unrelated text" },
  { id: "b1", url: "https://d/b/#x", text: "limit is 10 ms" },
];
const u = (...urls: string[]) => urls.map((url) => ({ url }));
const c = (over: any = {}): any => ({ id: "q01", should_decline: false, evidence: [{ url: "https://d/a/", quote: "limit is 10 ms" }], ...over });

describe("evidenceHit", () => {
  it("1 when a retrieved chunk contains the quote on that page", () => {
    expect(evidenceHit(c(), u("https://d/a/#one"), chunks)).toBe(1);
  });
  it("0 on a miss", () => {
    expect(evidenceHit(c(), u("https://d/b/#x"), chunks)).toBe(0);
  });
  it("0 for the right page but a different chunk", () => {
    expect(evidenceHit(c(), u("https://d/a/#two"), chunks)).toBe(0);
  });
  it("null for decline cases", () => {
    expect(evidenceHit(c({ should_decline: true }), u("https://d/a/#one"), chunks)).toBeNull();
  });
  it("0 when the case has no evidence", () => {
    expect(evidenceHit(c({ evidence: undefined }), u("https://d/a/#one"), chunks)).toBe(0);
  });
});

describe("factCoverage", () => {
  const fc = [
    { id: "a1", url: "https://d/a/#one", text: "free plan has 5 triggers" },
    { id: "a2", url: "https://d/a/#two", text: "declare in the crons array" },
    { id: "b1", url: "https://d/b/#x", text: "free plan has 5 triggers" },
  ];
  const k = (over: any = {}): any => ({
    id: "q18", should_decline: false, key_facts: ["five", "crons", "unsourced"],
    evidence: [
      { url: "https://d/a/", quote: "has 5 triggers", facts: [0] },
      { url: "https://d/a/", quote: "crons array", facts: [1] },
    ],
    ...over,
  });
  it("counts only facts whose quote chunk was retrieved; unsourced facts are not checkable", () => {
    expect(factCoverage(k(), u("https://d/a/#two"), fc)).toEqual({ covered: 1, checkable: 2 });
    expect(factCoverage(k(), u("https://d/a/#one", "https://d/a/#two"), fc)).toEqual({ covered: 2, checkable: 2 });
    expect(factCoverage(k(), u("https://d/b/#x"), fc)).toEqual({ covered: 0, checkable: 2 });
  });
  it("a quote supporting several facts covers them all", () => {
    const c = k({ evidence: [{ url: "https://d/a/", quote: "has 5 triggers", facts: [0, 2] }] });
    expect(factCoverage(c, u("https://d/a/#one"), fc)).toEqual({ covered: 2, checkable: 2 });
  });
  it("any of a fact's quotes is enough", () => {
    const c = k({ evidence: [
      { url: "https://d/a/", quote: "has 5 triggers", facts: [0] },
      { url: "https://d/a/", quote: "crons array", facts: [0] },
    ] });
    expect(factCoverage(c, u("https://d/a/#two"), fc)).toEqual({ covered: 1, checkable: 1 });
  });
  it("null for decline cases; zero checkable with no evidence", () => {
    expect(factCoverage(k({ should_decline: true }), u("https://d/a/#one"), fc)).toBeNull();
    expect(factCoverage(k({ evidence: undefined }), u("https://d/a/#one"), fc)).toEqual({ covered: 0, checkable: 0 });
  });
});

describe("chunk ids", () => {
  // two chunks share a URL (a long section split in two); only the first holds the quote
  const sib = [
    { id: "s1", url: "https://d/a/#sec", text: "the limit is 10 ms" },
    { id: "s2", url: "https://d/a/#sec", text: "later part of the same section" },
  ];
  it("a sibling chunk with the same URL but a different id does not count when ids are present", () => {
    expect(evidenceHit(c(), [{ id: "s2", url: "https://d/a/#sec" }], sib)).toBe(0);
    expect(evidenceHit(c(), [{ id: "s1", url: "https://d/a/#sec" }], sib)).toBe(1);
  });
  it("factCoverage also matches by id", () => {
    const k: any = { id: "q", should_decline: false, evidence: [{ url: "https://d/a/", quote: "limit is 10 ms", facts: [0] }] };
    expect(factCoverage(k, [{ id: "s2", url: "https://d/a/#sec" }], sib)).toEqual({ covered: 0, checkable: 1 });
    expect(factCoverage(k, [{ id: "s1", url: "https://d/a/#sec" }], sib)).toEqual({ covered: 1, checkable: 1 });
  });
  it("entries without an id fall back to URL matching", () => {
    expect(evidenceHit(c(), [{ url: "https://d/a/#sec" }], sib)).toBe(1);
  });
});
