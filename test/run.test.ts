import { describe, expect, it } from "vitest";
import { costUsd } from "../evals/prices";
import { checkBudget, configMismatch, estimateCost, failedAttemptCost, modelMatches, rowKey, selectPending, SseParser } from "../evals/run-lib";

describe("SseParser", () => {
  it("parses delta, done and error events", () => {
    const p = new SseParser();
    const ev = p.feed('event: delta\ndata: {"text":"Hi"}\n\nevent: done\ndata: {"model":"m"}\n\nevent: error\ndata: {"message":"boom"}\n\n');
    expect(ev).toEqual([
      { event: "delta", data: { text: "Hi" } },
      { event: "done", data: { model: "m" } },
      { event: "error", data: { message: "boom" } },
    ]);
  });
  it("handles chunks split mid-event and CRLF", () => {
    const p = new SseParser();
    expect(p.feed('event: del')).toEqual([]);
    expect(p.feed('ta\r\ndata: {"te')).toEqual([]);
    expect(p.feed('xt":"A"}\r\n\r\nevent: done\r\ndata: {"x":1}\r\n')).toEqual([{ event: "delta", data: { text: "A" } }]);
    expect(p.feed("\r\n")).toEqual([{ event: "done", data: { x: 1 } }]);
  });
});

describe("selectPending", () => {
  const cases = [{ id: "q01" }, { id: "q02" }] as { id: string }[];
  it("keeps file order, reps 0..R-1, skipping rows already in results", () => {
    const done = new Set([rowKey("q01", 0)]);
    expect(selectPending(cases as never, 2, done).map((t) => rowKey(t.case.id, t.rep))).toEqual(["q01:1", "q02:0", "q02:1"]);
  });
  it("retries a pair that is only in errors (it is not in the done set)", () => {
    expect(selectPending(cases as never, 1, new Set([rowKey("q01", 0)])).map((t) => t.case.id)).toEqual(["q02"]);
    expect(selectPending(cases as never, 1, new Set()).map((t) => t.case.id)).toEqual(["q01", "q02"]);
  });
});

describe("budget", () => {
  it("estimateCost matches the hand-worked value", () => {
    expect(estimateCost(10, 2, "claude-opus-5-5")).toBeCloseTo(0.882, 9);
  });
  it("costUsd uses per-million prices and throws on unknown models", () => {
    expect(costUsd("claude-sonnet-5-5", { input_tokens: 1_000_000, output_tokens: 1_000_000 })).toBeCloseTo(12, 9);
    expect(costUsd("claude-opus-5-5-20261201", { input_tokens: 1000, output_tokens: 0 })).toBeCloseTo(0.004, 9);
    expect(() => costUsd("gpt-x", { input_tokens: 1, output_tokens: 1 })).toThrow();
  });
  it("refuses when projection plus spent exceeds 30", () => {
    expect(checkBudget(10, 20).ok).toBe(true);
    expect(checkBudget(10.01, 20).ok).toBe(false);
    expect(checkBudget(5, 29).ok).toBe(false);
  });
});

describe("modelMatches", () => {
  it("accepts exact ids and dated snapshots only", () => {
    expect(modelMatches("claude-opus-5-5", "claude-opus-5-5")).toBe(true);
    expect(modelMatches("claude-opus-5-5-20261201", "claude-opus-5-5")).toBe(true);
    expect(modelMatches("claude-haiku-5-5", "claude-opus-5-5")).toBe(false);
    expect(modelMatches("claude-opus-5-50", "claude-opus-5-5")).toBe(false);
  });
});

describe("configMismatch", () => {
  const a = { k: 8, mode: "vector", dedupe: false, effort: "low", rrfK: 60 } as const;
  it("false when there is no first config or nothing differs", () => {
    expect(configMismatch(undefined, a)).toBe(false);
    expect(configMismatch(a, { ...a })).toBe(false);
  });
  it.each([["k", 5], ["mode", "hybrid"], ["dedupe", true], ["effort", "high"]])("true when %s differs", (f, v) => {
    expect(configMismatch(a, { ...a, [f]: v } as any)).toBe(true);
  });
  it("true when rrfK differs", () => {
    expect(configMismatch(a, { ...a, rrfK: 20 })).toBe(true);
  });
  it("a missing rrfK on either side counts as 60", () => {
    const { rrfK: _drop, ...old } = a;
    expect(configMismatch(old as any, a)).toBe(false);
    expect(configMismatch(a, old as any)).toBe(false);
    expect(configMismatch(old as any, { ...a, rrfK: 20 })).toBe(true);
    expect(configMismatch({ ...a, rrfK: 20 }, old as any)).toBe(true);
  });
  it("true when the answer has no config but a first one is recorded", () => {
    expect(configMismatch(a, undefined as any)).toBe(true);
  });
});

describe("failedAttemptCost", () => {
  it("charges one answer per attempt: retries + 1", () => {
    const one = failedAttemptCost("claude-haiku-5-5", 0);
    expect(one).toBeCloseTo(estimateCost(1, 1, "claude-haiku-5-5") - estimateCost(1, 1, "none"), 10);
    expect(failedAttemptCost("claude-haiku-5-5", 2)).toBeCloseTo(3 * one, 10);
  });
});
