import { describe, expect, it } from "vitest";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const PUBLIC = join(__dirname, "..", "public");
const read = (p: string) => readFileSync(join(PUBLIC, p), "utf8");

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

describe("security headers", () => {
  const headers = existsSync(join(PUBLIC, "_headers")) ? read("_headers") : "";
  const lines = headers.split(/\r?\n/);
  it.each([
    "  Content-Security-Policy: default-src 'self'; img-src 'self' data:; style-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",
    "  X-Content-Type-Options: nosniff",
    "  Referrer-Policy: strict-origin-when-cross-origin",
  ])("has the exact line %s", (line) => {
    expect(lines).toContain(line);
  });
  it("applies to every path", () => {
    expect(lines[0]).toBe("/*");
  });
});

describe("self-hosted fonts", () => {
  it.each(["bricolage-grotesque", "public-sans"])("%s woff2 is a real font file", (n) => {
    const p = join(PUBLIC, "fonts", `${n}.woff2`);
    expect(existsSync(p)).toBe(true);
    const buf = readFileSync(p);
    expect(buf.length).toBeGreaterThanOrEqual(10 * 1024);
    expect(buf.subarray(0, 4).toString("latin1")).toBe("wOF2");
  });
  it.each(["bricolage-grotesque", "public-sans"])("%s has its OFL licence", (n) => {
    const p = join(PUBLIC, "fonts", `OFL-${n}.txt`);
    expect(existsSync(p)).toBe(true);
    expect(readFileSync(p, "utf8")).toContain("SIL OPEN FONT LICENSE");
  });
});

describe("no HTML injection in the page code", () => {
  it("no innerHTML-family calls in any text file in public/", () => {
    const files = walk(PUBLIC).filter((f) => !f.endsWith(".woff2"));
    expect(files.length).toBeGreaterThan(0);
    for (const f of files) {
      expect(readFileSync(f, "utf8"), f).not.toMatch(
        /innerHTML|outerHTML|insertAdjacentHTML|document\.write/,
      );
    }
  });
});

describe("CSP-safe index.html", () => {
  const html = read("index.html");
  it("has no inline style attribute or style block", () => {
    expect(html).not.toMatch(/ style=/);
    expect(html).not.toMatch(/<style/i);
  });
  it("has no inline script", () => {
    for (const tag of html.match(/<script\b[^>]*>/gi) ?? []) {
      expect(tag).toMatch(/src=/);
    }
  });
});

describe("no third-party requests from html or css", () => {
  const files = walk(PUBLIC).filter((f) => /\.(html|css)$/.test(f));
  it("scans at least the page and its stylesheet", () => {
    expect(files.length).toBeGreaterThanOrEqual(2);
  });
  it("no Google Fonts", () => {
    for (const f of files) {
      expect(readFileSync(f, "utf8"), f).not.toMatch(/fonts\.googleapis|fonts\.gstatic/);
    }
  });
  it("only allow-listed http URLs", () => {
    const allowed = ["github.com", "creativecommons.org", "opensource.org"];
    for (const f of files) {
      for (const m of readFileSync(f, "utf8").matchAll(/https?:\/\/([^/\s"'<>)]+)/g)) {
        expect(allowed, `${f}: ${m[0]}`).toContain(m[1]);
      }
    }
  });
});

describe("example questions", () => {
  const html = read("index.html");
  const examples = JSON.parse(read("eval-data.json")).examples as { id: string; text: string }[];
  it("has four examples", () => {
    expect(examples).toHaveLength(4);
  });
  it.each(examples.map((e) => [e.id, e.text]))("%s appears verbatim in a button[data-example]", (id, text) => {
    const buttons = [...html.matchAll(/<button\b[^>]*\bdata-example\b[^>]*>([\s\S]*?)<\/button>/g)];
    const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
    expect(buttons.map((m) => m[1].trim())).toContain(esc(text));
    expect(html).toContain(`data-example="${id}"`);
  });
});

describe("accessibility wiring", () => {
  const html = read("index.html");
  it("result is not a live region; a status element announces the outcome", () => {
    expect(html).not.toMatch(/aria-live/);
    expect(html).toMatch(/<p id="status"[^>]*role="status"/);
  });
});

describe("browser compatibility", () => {
  it("has no regex lookbehind in public/*.js (Safari < 16.4 cannot parse it)", () => {
    for (const f of readdirSync(PUBLIC).filter((n) => n.endsWith(".js"))) {
      expect(read(f), f).not.toMatch(/\(\?<[=!]/);
    }
  });
});
