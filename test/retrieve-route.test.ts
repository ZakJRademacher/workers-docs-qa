import { describe, expect, it, vi } from "vitest";
import { parseConfig } from "../src/ask";
import { handleRetrieve } from "../src/retrieve-route";
import type { Chunk } from "../src/types";

const chunk: Chunk = { id: "c1", url: "https://x/a/#h", pageTitle: "Page", headingPath: ["H"], anchor: "h", text: "t" };
const post = (body: unknown) => new Request("http://localhost/api/retrieve", { method: "POST", body: typeof body === "string" ? body : JSON.stringify(body) });

describe("parseConfig", () => {
  it("defaults", () => {
    expect(parseConfig({} as any)).toEqual({ k: 8, mode: "vector", dedupe: false, effort: "low", rrfK: 60 });
  });
  it("parses set values", () => {
    expect(parseConfig({ RETRIEVAL_K: "5", RETRIEVAL_MODE: "hybrid", RETRIEVAL_DEDUPE: "true", ANSWER_EFFORT: "high" } as any))
      .toEqual({ k: 5, mode: "hybrid", dedupe: true, effort: "high", rrfK: 60 });
  });
  it("mode is vector for anything but hybrid; dedupe only for 'true'; effort falls back to low", () => {
    expect(parseConfig({ RETRIEVAL_MODE: "HYBRID", RETRIEVAL_DEDUPE: "yes", ANSWER_EFFORT: "bogus" } as any))
      .toEqual({ k: 8, mode: "vector", dedupe: false, effort: "low", rrfK: 60 });
  });
});

describe("parseConfig rrfK", () => {
  it("defaults to 60 and accepts integers 1-200", () => {
    expect(parseConfig({} as any).rrfK).toBe(60);
    expect(parseConfig({ RETRIEVAL_RRF_K: "1" } as any).rrfK).toBe(1);
    expect(parseConfig({ RETRIEVAL_RRF_K: "200" } as any).rrfK).toBe(200);
    expect(parseConfig({ RETRIEVAL_RRF_K: "25" } as any).rrfK).toBe(25);
  });
  it.each(["0", "201", "-5", "2.5", "abc", "", "1e2"])("falls back to 60 for %j", (v) => {
    expect(parseConfig({ RETRIEVAL_RRF_K: v } as any).rrfK).toBe(60);
  });
});

describe("handleRetrieve", () => {
  it("404 and no retrieval when DEBUG_RETRIEVE is unset", async () => {
    const retrieve = vi.fn();
    const r = await handleRetrieve(post({ question: "q" }), {} as any, retrieve);
    expect(r.status).toBe(404);
    expect(retrieve).not.toHaveBeenCalled();
  });
  it("404 when DEBUG_RETRIEVE is not exactly 'true'", async () => {
    const r = await handleRetrieve(post({ question: "q" }), { DEBUG_RETRIEVE: "1" } as any, vi.fn());
    expect(r.status).toBe(404);
  });
  it("returns config and retrieved urls/titles when enabled", async () => {
    const retrieve = vi.fn(async () => [chunk]);
    const env: any = { DEBUG_RETRIEVE: "true", RETRIEVAL_K: "3" };
    const r = await handleRetrieve(post({ question: "q" }), env, retrieve);
    expect(r.status).toBe(200);
    const body: any = await r.json();
    expect(body.config).toEqual({ k: 3, mode: "vector", dedupe: false, effort: "low", rrfK: 60 });
    expect(body.retrieved).toEqual([{ id: chunk.id, url: "https://x/a/#h", title: "Page › H" }]);
    expect(retrieve).toHaveBeenCalledWith(env, "q", body.config);
  });
  it("applies valid overrides over the env config and returns the effective config", async () => {
    const retrieve = vi.fn(async () => [chunk]);
    const env: any = { DEBUG_RETRIEVE: "true", RETRIEVAL_K: "3" };
    const r = await handleRetrieve(post({ question: "q", config: { k: 12, mode: "hybrid", dedupe: true } }), env, retrieve);
    const body: any = await r.json();
    expect(body.config).toEqual({ k: 12, mode: "hybrid", dedupe: true, effort: "low", rrfK: 60 });
    expect(retrieve).toHaveBeenCalledWith(env, "q", body.config);
  });
  it("accepts an rrfK override and ignores invalid ones", async () => {
    const env: any = { DEBUG_RETRIEVE: "true", RRF: "x" };
    const ok = await handleRetrieve(post({ question: "q", config: { rrfK: 10 } }), env, vi.fn(async () => []));
    expect((await ok.json() as any).config.rrfK).toBe(10);
    for (const bad of [0, 201, 2.5, "10", null]) {
      const r = await handleRetrieve(post({ question: "q", config: { rrfK: bad } }), { DEBUG_RETRIEVE: "true", RETRIEVAL_RRF_K: "30" } as any, vi.fn(async () => []));
      expect((await r.json() as any).config.rrfK).toBe(30);
    }
  });
  it("ignores invalid override values field by field", async () => {
    const env: any = { DEBUG_RETRIEVE: "true", RETRIEVAL_K: "3" };
    const r = await handleRetrieve(post({ question: "q", config: { k: 99, mode: "bogus", dedupe: "true", effort: "high" } }), env, vi.fn(async () => []));
    expect((await r.json() as any).config).toEqual({ k: 3, mode: "vector", dedupe: false, effort: "low", rrfK: 60 });
    const r2 = await handleRetrieve(post({ question: "q", config: { k: 2.5 } }), env, vi.fn(async () => []));
    expect((await r2.json() as any).config.k).toBe(3);
    const r3 = await handleRetrieve(post({ question: "q", config: "junk" }), env, vi.fn(async () => []));
    expect((await r3.json() as any).config.k).toBe(3);
  });
  it("k override of 0 returns nothing without retrieving", async () => {
    const retrieve = vi.fn();
    const r = await handleRetrieve(post({ question: "q", config: { k: 0 } }), { DEBUG_RETRIEVE: "true" } as any, retrieve);
    expect((await r.json() as any).retrieved).toEqual([]);
    expect(retrieve).not.toHaveBeenCalled();
  });
  it("400 on a bad body", async () => {
    const env: any = { DEBUG_RETRIEVE: "true" };
    expect((await handleRetrieve(post("nope"), env, vi.fn())).status).toBe(400);
    expect((await handleRetrieve(post({ question: "  " }), env, vi.fn())).status).toBe(400);
  });
});
