import { describe, expect, it } from "vitest";
import { reserveUsd } from "../src/budget-estimate";
import { costUsd } from "../src/prices";

// Builds params whose stringified {system, messages} is exactly `chars` long.
function paramsOfLength(chars: number, maxTokens = 4000) {
  const messages = [{ role: "user", content: "q" }];
  const wrapper = JSON.stringify({ system: "", messages }).length;
  const system = "x".repeat(chars - wrapper);
  const params = { system, messages, max_tokens: maxTokens };
  expect(JSON.stringify({ system: params.system, messages: params.messages }).length).toBe(chars);
  return params;
}

describe("reserveUsd", () => {
  it("prices a 30,000-char request on Haiku", () => {
    expect(reserveUsd("claude-haiku-5-5", paramsOfLength(30_000))).toBeCloseTo(0.0037, 12);
  });
  it("prices the same request on Opus", () => {
    expect(reserveUsd("claude-opus-5-5", paramsOfLength(30_000))).toBeCloseTo(0.148, 12);
  });
  it("rounds an odd character count up", () => {
    // 30,001 chars -> 15,001 + 2,000 tokens in, 4,000 out
    const expected = (17_001 * 0.1 + 4_000 * 0.5) / 1_000_000;
    expect(reserveUsd("claude-haiku-5-5", paramsOfLength(30_001))).toBeCloseTo(expected, 12);
  });
  it("throws on an unknown model", () => {
    expect(() => reserveUsd("gpt-nope", paramsOfLength(30_000))).toThrow(/no price/);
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
