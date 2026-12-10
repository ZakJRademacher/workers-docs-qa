import { describe, expect, it } from "vitest";
import { BudgetCore, parseCapUsd, parseHourlyLimit, type BudgetState } from "../src/budget";

const DAY1 = Date.UTC(2026, 11, 10, 12, 0, 0);
const fresh = (): BudgetState => ({ day: "", spentUsd: 0, open: {}, visitors: {} });
const make = (state = fresh()) => new BudgetCore(state, { capUsd: 0.01, hourlyLimit: 3 });

describe("BudgetCore daily cap", () => {
  it("refuses a third reservation that would pass the cap", () => {
    const c = make();
    expect(c.reserve(DAY1, "a", 0.004).ok).toBe(true);
    expect(c.reserve(DAY1, "b", 0.004).ok).toBe(true);
    expect(c.reserve(DAY1, "c", 0.004)).toEqual({ ok: false, reason: "daily_cap" });
  });
  it("settling frees the difference", () => {
    const c = make();
    const r = c.reserve(DAY1, "a", 0.004);
    c.reserve(DAY1, "b", 0.004);
    if (!r.ok) throw new Error("x");
    c.settle(DAY1, r.id, 0.001);
    expect(c.spentToday(DAY1)).toBeCloseTo(0.001, 12);
    expect(c.reserve(DAY1, "c", 0.004).ok).toBe(true);
  });
  it("lets exactly one of two concurrent 0.006 reservations through", async () => {
    const c = make();
    const rs = await Promise.all([
      Promise.resolve().then(() => c.reserve(DAY1, "a", 0.006)),
      Promise.resolve().then(() => c.reserve(DAY1, "b", 0.006)),
    ]);
    expect(rs.filter((r) => r.ok).length).toBe(1);
  });
  it("a $0 cap is the kill switch: every real question is refused", () => {
    const c = new BudgetCore(fresh(), { capUsd: 0, hourlyLimit: 10 });
    expect(c.reserve(DAY1, "a", 0.0001)).toEqual({ ok: false, reason: "daily_cap" });
  });
  it("tolerates float sums that land on the cap", () => {
    const c = new BudgetCore(fresh(), { capUsd: 0.009, hourlyLimit: 10 });
    expect(c.reserve(DAY1, "a", 0.001).ok).toBe(true);
    expect(c.reserve(DAY1, "b", 0.004).ok).toBe(true);
    expect(c.reserve(DAY1, "c", 0.004).ok).toBe(true);
  });
  it("settling an unknown id adds the actual cost", () => {
    const c = make();
    c.settle(DAY1, "nope", 0.003);
    expect(c.spentToday(DAY1)).toBeCloseTo(0.003, 12);
  });
  it("rejects non-finite or negative amounts", () => {
    const c = make();
    for (const bad of [NaN, Infinity, -1]) {
      expect(() => c.reserve(DAY1, "a", bad)).toThrow();
      expect(() => c.settle(DAY1, "x", bad)).toThrow();
    }
  });
});

describe("BudgetCore visitor limit", () => {
  it("limits one visitor per rolling hour without touching others", () => {
    const c = make();
    for (const s of [0, 1, 2]) expect(c.reserve(DAY1 + s * 1000, "a", 0.0001).ok).toBe(true);
    expect(c.reserve(DAY1 + 3000, "a", 0.0001)).toEqual({ ok: false, reason: "visitor_limit" });
    expect(c.reserve(DAY1 + 3000, "b", 0.0001).ok).toBe(true);
    expect(c.reserve(DAY1 + 3601_000, "a", 0.0001).ok).toBe(true);
  });
  it("does not count a refused reservation", () => {
    const c = make();
    for (const s of [0, 1, 2]) c.reserve(DAY1 + s * 1000, "a", 0.0001);
    c.reserve(DAY1 + 3000, "a", 0.0001); // refused
    c.reserve(DAY1 + 4000, "a", 0.0001); // refused
    // first ages out at +3600001ms; 2nd and 3rd still count, so one slot opens
    expect(c.reserve(DAY1 + 3600_001, "a", 0.0001).ok).toBe(true);
    expect(c.reserve(DAY1 + 3600_002, "a", 0.0001).ok).toBe(false);
  });
});

describe("BudgetCore time handling", () => {
  it("counts a stale open reservation as spent", () => {
    const c = make();
    c.reserve(DAY1, "a", 0.004);
    expect(c.spentToday(DAY1 + 600_000)).toBe(0);
    expect(c.spentToday(DAY1 + 600_001)).toBeCloseTo(0.004, 12);
    expect(c.spentToday(DAY1 + 600_001)).toBeCloseTo(0.004, 12);
  });
  it("rolls the day at UTC midnight", () => {
    const c = make();
    const r = c.reserve(DAY1, "a", 0.009);
    if (!r.ok) throw new Error("x");
    c.settle(DAY1, r.id, 0.009);
    expect(c.reserve(DAY1, "b", 0.009).ok).toBe(false);
    const day2 = Date.UTC(2026, 11, 11, 0, 0, 0);
    expect(c.reserve(day2, "b", 0.009).ok).toBe(true);
  });
  it("settles a day-1 reservation onto day 2", () => {
    const c = make();
    const r = c.reserve(Date.UTC(2026, 11, 10, 23, 59, 59), "a", 0.009);
    if (!r.ok) throw new Error("x");
    const day2 = Date.UTC(2026, 11, 11, 0, 0, 0);
    c.settle(day2, r.id, 0.002);
    expect(c.spentToday(day2)).toBeCloseTo(0.002, 12);
  });
  it("carries open reservations across midnight", () => {
    const c = make();
    c.reserve(Date.UTC(2026, 11, 10, 23, 59, 59), "a", 0.004);
    expect(c.reserve(Date.UTC(2026, 11, 11, 0, 0, 1), "b", 0.007)).toEqual({ ok: false, reason: "daily_cap" });
    expect(c.spentToday(Date.UTC(2026, 11, 11, 0, 10, 1))).toBeCloseTo(0.004, 12);
  });
});

describe("parseCapUsd", () => {
  it.each([["2", 2], ["0", 0], ["0.004", 0.004], ["10.50", 10.5]])("accepts %j", (raw, n) => expect(parseCapUsd(raw)).toBe(n));
  it.each([undefined, "", "  ", "0x10", "1e3", "-1", "1.", ".5", " 2", "2 ", "abc", "Infinity", "NaN", "1,5"])("rejects %j", (raw) =>
    expect(() => parseCapUsd(raw)).toThrow());
});

describe("parseHourlyLimit", () => {
  it.each([["10", 10], ["0", 0], ["2", 2]])("accepts %j", (raw, n) => expect(parseHourlyLimit(raw)).toBe(n));
  it.each([undefined, "", " ", "0x10", "1e3", "1.5", "-1", "10 ", "abc", "99999999999999999999"])("rejects %j", (raw) =>
    expect(() => parseHourlyLimit(raw)).toThrow());
});
