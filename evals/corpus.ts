import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Chunk } from "../src/types";
import type { DocsVersion } from "../ingest/refresh-lib";

/** Runs saved before answers reported their docs version all used this commit. */
export const FIRST_DOCS_COMMIT = "ae1044c99e65fb32bd1c3d7f32dd8aacb1013ced";

export const FIRST_DOCS_DATE = "2026-12-09T21:35:49Z";

/** `--data <dir>`: which copy of the docs to check against. `data` is the live copy; `data/next` is the one being tested. */
export function dataDir(args = process.argv.slice(2)): string {
  const i = args.indexOf("--data");
  return i >= 0 && args[i + 1] ? args[i + 1] : "data";
}

export function loadManifest(dir: string): DocsVersion {
  return JSON.parse(readFileSync(join(dir, "manifest.json"), "utf8")) as DocsVersion;
}

export function loadChunks(dir: string): Chunk[] {
  return readFileSync(join(dir, "chunks.jsonl"), "utf8").split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l) as Chunk);
}

/** Throw when saved results and the passages on disk come from different docs: ids are reused across versions, so a check would match the wrong text without any error. */
export function assertSameDocs(what: string, usedDocs: string | undefined, dir: string, commit: string): void {
  const used = usedDocs ?? FIRST_DOCS_COMMIT;
  if (used !== commit) throw new Error(`${what} used docs ${used.slice(0, 7)}, but ${dir} holds ${commit.slice(0, 7)}. Rebuild the matching copy with ingest/build.ts and pass it with --data.`);
}
