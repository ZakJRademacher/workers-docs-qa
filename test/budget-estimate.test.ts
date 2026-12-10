import { describe, expect, it } from "vitest";
import { MAX_CHUNK_BYTES, OVERHEAD_TOKENS, boundTokens, boundUsd, requestBytes } from "../src/budget-estimate";
import { costUsd } from "../src/prices";

describe("constants", () => {
  it("are the agreed bounds", () => {
    expect(MAX_CHUNK_BYTES).toBe(16384);
    expect(OVERHEAD_TOKENS).toBe(4000);
  });
});

describe("boundTokens", () => {
  it("is base bytes + k * 16384 + 4000", () => {
    expect(boundTokens(6000, 10)).toBe(173840); // 6000 + 163840 + 4000
  });
});

describe("boundUsd", () => {
  it("prices k=10 on Haiku", () => {
    // 173,840 x 0.1/1M = 0.017384, plus 4,000 x 0.5/1M = 0.002
    expect(boundUsd("claude-haiku-5-5", 6000, 10, 4000)).toBeCloseTo(0.019384, 12);
  });
  it("prices k=0 on Opus", () => {
    // 10,000 x 4/1M = 0.04, plus 4,000 x 20/1M = 0.08
    expect(boundUsd("claude-opus-5-5", 6000, 0, 4000)).toBeCloseTo(0.12, 12);
  });
  it("throws on an unknown model", () => {
    expect(() => boundUsd("gpt-nope", 6000, 0, 4000)).toThrow(/no price/);
  });
});

describe("requestBytes", () => {
  it("counts UTF-8 bytes, not characters", () => {
    const messages = [{ role: "user", content: "q" }];
    const e = requestBytes({ system: "e".repeat(10), messages });
    const accented = requestBytes({ system: "é".repeat(10), messages });
    expect(accented - e).toBe(10);
  });
});

describe("costUsd via src/prices", () => {
  it("prices a dated Haiku snapshot", () => {
    expect(costUsd("claude-haiku-5-5-20261201", { input_tokens: 1_000_000, output_tokens: 0 })).toBeCloseTo(0.1, 12);
  });
});

describe("priceFor", () => {
  it("throws for names on Object.prototype", async () => {
    const { priceFor } = await import("../src/prices");
    expect(() => priceFor("constructor")).toThrow();
  });
});
