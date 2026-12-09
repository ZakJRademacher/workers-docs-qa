import { describe, expect, it } from "vitest";
import { docPathToUrl } from "../ingest/urls";

describe("docPathToUrl", () => {
  it("maps docs file paths to page URLs", () => {
    expect(docPathToUrl("platform/limits.mdx")).toBe("https://developers.cloudflare.com/workers/platform/limits/");
    expect(docPathToUrl("index.mdx")).toBe("https://developers.cloudflare.com/workers/");
    expect(docPathToUrl("observability/logs/index.mdx")).toBe("https://developers.cloudflare.com/workers/observability/logs/");
    expect(docPathToUrl("configuration/environment-variables.md")).toBe("https://developers.cloudflare.com/workers/configuration/environment-variables/");
  });
});
