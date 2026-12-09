const BASE = "https://developers.cloudflare.com/workers/";

/** Map a docs file path (relative to src/content/docs/workers/) to its page URL. */
export function docPathToUrl(relPath: string): string {
  const segments = relPath.replace(/\.mdx?$/, "").split("/");
  if (segments[segments.length - 1] === "index") segments.pop();
  return segments.length ? `${BASE}${segments.join("/")}/` : BASE;
}
