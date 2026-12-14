import { describe, expect, it } from "vitest";
import { assertSameDocs, dataDir, FIRST_DOCS_COMMIT } from "../evals/corpus";
import { configMismatch } from "../evals/run-lib";
import { parseConfig } from "../src/ask";

describe("docs version in eval runs", () => {
  it("is reported by the app, and left out when unset", () => {
    expect(parseConfig({ ANSWER_EFFORT: "low", DOCS_COMMIT: "abc" }).docs).toBe("abc");
    expect(parseConfig({ ANSWER_EFFORT: "low" })).not.toHaveProperty("docs");
  });
  it("stops one run mixing two copies of the docs", () => {
    const c = parseConfig({ ANSWER_EFFORT: "low", DOCS_COMMIT: "abc" });
    expect(configMismatch(c, c)).toBe(false);
    expect(configMismatch(c, { ...c, docs: "def" })).toBe(true);
    expect(configMismatch(parseConfig({ ANSWER_EFFORT: "low" }), c)).toBe(true);
  });
  it("refuses to check an old run against newer passages", () => {
    expect(() => assertSameDocs("run x", "a".repeat(40), "data", "b".repeat(40))).toThrow(/run x used docs aaaaaaa.*bbbbbbb/);
    expect(() => assertSameDocs("run x", undefined, "data", FIRST_DOCS_COMMIT)).not.toThrow();
  });
  it("reads --data, defaulting to the live copy", () => {
    expect(dataDir(["v", "--data", "data/next"])).toBe("data/next");
    expect(dataDir(["v"])).toBe("data");
  });
});
