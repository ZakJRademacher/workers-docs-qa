import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { priceFor } from "../src/prices";

// Simple comment stripper: fine while no string in the file contains "//" or "/*".
const parseJsonc = (text: string): any =>
  JSON.parse(text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, ""));
const config = parseJsonc(readFileSync(new URL("../wrangler.jsonc", import.meta.url), "utf8"));

describe("parseJsonc", () => {
  it("parses a commented sample", () => {
    expect(parseJsonc('{\n  // line\n  "a": 1, /* block */ "b": 2 // tail\n}')).toEqual({ a: 1, b: 2 });
  });
});

describe("production config", () => {
  it("leaves the admin and debug routes off", () => {
    expect(config.vars).not.toHaveProperty("INGEST_ENABLED");
    expect(config.vars).not.toHaveProperty("DEBUG_RETRIEVE");
  });
  it("uses a priced, non-free answer model", () => {
    const p = priceFor(config.vars.ANSWER_MODEL);
    expect(p.in).toBeGreaterThan(0);
    expect(p.out).toBeGreaterThan(0);
  });
  it("sets the daily cap and the hourly visitor limit", () => {
    expect(config.vars.DAILY_CAP_USD).toBe("2");
    expect(config.vars.VISITOR_HOURLY_LIMIT).toBe("10");
  });
  it("closes the version preview URLs", () => {
    expect(config.preview_urls).toBe(false);
  });
  it("limits bursts to 5 per 60 seconds", () => {
    expect(config.ratelimits).toEqual([{ name: "ASK_LIMITER", namespace_id: "1001", simple: { limit: 5, period: 60 } }]);
  });
  it("binds the budget Durable Object and migrates it", () => {
    expect(config.durable_objects.bindings).toEqual([{ name: "BUDGET", class_name: "BudgetDO" }]);
    expect(config.migrations).toEqual([{ tag: "v1", new_sqlite_classes: ["BudgetDO"] }]);
  });
});
