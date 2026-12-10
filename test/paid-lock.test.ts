import { mkdtempSync, existsSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { acquirePaidLock } from "../evals/spend";

describe("acquirePaidLock", () => {
  it("refuses while held, naming the file, and works again after release", () => {
    const path = join(mkdtempSync(join(tmpdir(), "lock-")), "x.lock");
    const release = acquirePaidLock("first", path);
    expect(existsSync(path)).toBe(true);
    expect(() => acquirePaidLock("second", path)).toThrow(path);
    expect(() => acquirePaidLock("second", path)).toThrow(/first/);
    release();
    expect(existsSync(path)).toBe(false);
    acquirePaidLock("third", path)();
  });
  it("treats a stale file as held", () => {
    const path = join(mkdtempSync(join(tmpdir(), "lock-")), "x.lock");
    writeFileSync(path, "{}");
    expect(() => acquirePaidLock("a", path)).toThrow(/delete that file/);
  });
});
