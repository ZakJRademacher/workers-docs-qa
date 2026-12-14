import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { buildPageData, loadPageInput, LIVE_RUN } from "../evals/page-data-lib";

const root = fileURLToPath(new URL("..", import.meta.url));
const fresh = () => structuredClone(loadPageInput(root));

describe("page data", () => {
  it("matches the committed public/eval-data.json", () => {
    const committed = JSON.parse(readFileSync(new URL("../public/eval-data.json", import.meta.url), "utf8"));
    expect(buildPageData(loadPageInput(root)), "run npx tsx evals/page-data.ts").toEqual(committed);
  });

  it("has the expected figures", () => {
    const d = buildPageData(loadPageInput(root));
    expect(d.run).toBe("haiku-prompt-v3");
    expect(d.headline.correctV1).toBeCloseTo(0.95, 4);
    expect(d.headline.correctV2).toBeCloseTo(0.925, 4);
    expect(d.headline.graders[0].strict.value).toBeCloseTo(0.9, 4);
    expect(d.headline.graders[1].strict.value).toBeCloseTo(0.8667, 4);
    expect(d.headline.graders[1].strict.low).toBeCloseTo(0.7032, 4);
    expect(d.headline.graders[1].strict.high).toBeCloseTo(0.9469, 4);
    expect(d.figures.citedParts).toBe(235);
    expect(d.attacks.before).toBeCloseTo(0.8636, 4);
    expect(d.attacks.after).toBe(1);
    expect(d.attacks.scoredCases).toBe(11);
    expect(d.attacks.unscored).toEqual(["a06"]);
    expect(d.changes[0].before).toBeCloseTo(0.8333, 4);
    expect(d.changes[0].after).toBeCloseTo(0.9, 4);
    expect(d.changes[1].before).toBeCloseTo(0.95, 4);
    expect(d.changes[1].after).toBeCloseTo(0.9, 4);
    expect(d.changes[3].before).toBeNull();
    expect(d.changes[3].after).toBeCloseTo(0.983, 3);
    expect(d.examples[1].text.startsWith("If I use ctx.waitUntil()")).toBe(true);
    expect(d.tradeoffs[0].title).not.toContain("{");
    expect(d.tradeoffs[2].title).toBe("A $2 daily spending cap");
    expect(d.tradeoffs[4].title).toBe("10 passages, not 16");
  });

  it("states the human check from the committed grades", () => {
    const d = buildPageData(loadPageInput(root));
    expect(d.tradeoffs[3].title).toBe("Two graders, checked against a person");
    expect(d.tradeoffs[3].text).toContain("On 30 answers");
    expect(JSON.stringify(d)).not.toContain("still to come");
  });

  it("dates the docs the live run was scored on", () => {
    expect(buildPageData(loadPageInput(root)).docsDate).toBe("9 December 2026");
    const b = fresh();
    b.docs = { docs: "b".repeat(40), docsDate: "2026-12-14T17:00:00Z" };
    expect(buildPageData(b).docsDate).toBe("14 December 2026");
    b.docs = { docs: "b".repeat(40) };
    expect(() => buildPageData(b)).toThrow(/docs date/);
  });

  it("throws when the grades no longer back the human-check wording", () => {
    const a = fresh();
    a.human.exactV2 = 0.9;
    expect(() => buildPageData(a)).toThrow(/human check/);
    const b = fresh();
    b.human.wrong = 1;
    expect(() => buildPageData(b)).toThrow(/human check/);
  });

  it("throws when a listed failure is correct everywhere", () => {
    const input = fresh();
    const live = input.rows[LIVE_RUN];
    for (const r of [...live.results, ...live.grades2]) if (r.prompt_id === "q18") r.judge.verdict = "correct";
    expect(() => buildPageData(input)).toThrow(/q18/);
  });

  it("throws when an example is not correct under both graders", () => {
    const input = fresh();
    input.rows[LIVE_RUN].grades2.find((r) => r.prompt_id === "q01")!.judge.verdict = "partial";
    expect(() => buildPageData(input)).toThrow(/q01/);
  });

  it("throws on an unknown placeholder", () => {
    const input = fresh();
    input.story.tradeoffs[0].text += " {unknown}";
    expect(() => buildPageData(input)).toThrow(/unknown/);
  });

  it("throws on an unknown metric and a missing summary", () => {
    const a = fresh();
    a.story.changes[0].metric = "vibes";
    expect(() => buildPageData(a)).toThrow(/vibes/);
    const b = fresh();
    b.story.changes[0].before = "no-such-run";
    expect(() => buildPageData(b)).toThrow(/no-such-run/);
  });
});
