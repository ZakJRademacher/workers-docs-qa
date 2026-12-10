import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MAX_CHUNK_BYTES } from "../src/budget-estimate";

const path = new URL("../data/chunks.jsonl", import.meta.url);
const have = existsSync(path);
// JSON-escaped, as the chunk appears inside the request body that ask.ts measures.
const bytes = (s: string) => new TextEncoder().encode(JSON.stringify(s)).length;

describe("chunk sizes", () => {
  (have ? it : it.skip)("every chunk fits the reservation bound (data/chunks.jsonl is built locally and not in git)", () => {
    let largest = 0;
    for (const line of readFileSync(path, "utf8").split("\n").filter(Boolean)) {
      const c = JSON.parse(line) as { text: string; pageTitle: string; headingPath: string[]; url: string };
      const size = bytes(c.text) + bytes(c.pageTitle) + bytes(c.headingPath.join(" › ")) + bytes(c.url) + 512;
      largest = Math.max(largest, size);
    }
    expect(largest).toBeLessThanOrEqual(MAX_CHUNK_BYTES);
  });
});
