import { describe, expect, it } from "vitest";
import { evidenceHit } from "../evals/evidence";

const chunks = [
  { url: "https://d/a/#one", text: "alpha limit is 10 ms here" },
  { url: "https://d/a/#two", text: "unrelated text" },
  { url: "https://d/b/#x", text: "limit is 10 ms" },
];
const c = (over: any = {}): any => ({ id: "q01", should_decline: false, evidence: [{ url: "https://d/a/", quote: "limit is 10 ms" }], ...over });

describe("evidenceHit", () => {
  it("1 when a retrieved chunk contains the quote on that page", () => {
    expect(evidenceHit(c(), ["https://d/a/#one"], chunks)).toBe(1);
  });
  it("0 on a miss", () => {
    expect(evidenceHit(c(), ["https://d/b/#x"], chunks)).toBe(0);
  });
  it("0 for the right page but a different chunk", () => {
    expect(evidenceHit(c(), ["https://d/a/#two"], chunks)).toBe(0);
  });
  it("null for decline cases", () => {
    expect(evidenceHit(c({ should_decline: true }), ["https://d/a/#one"], chunks)).toBeNull();
  });
  it("0 when the case has no evidence", () => {
    expect(evidenceHit(c({ evidence: undefined }), ["https://d/a/#one"], chunks)).toBe(0);
  });
});
