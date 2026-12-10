import { parseConfig, parseK, parseRrfK } from "./ask";
import type { RunConfig } from "./types";
import { titleOf } from "./answer";
import { retrieve as defaultRetrieve } from "./retrieve";
import type { Env } from "./worker";

/** Debug-only overrides, validated like the env vars; an invalid field is ignored. */
export function applyOverrides(base: RunConfig, raw: unknown): RunConfig {
  if (typeof raw !== "object" || raw === null) return base;
  const o = raw as Record<string, unknown>;
  const out = { ...base };
  if (typeof o.k === "number" && Number.isInteger(o.k) && o.k >= 0 && o.k <= 20) out.k = parseK(String(o.k));
  if (o.mode === "vector" || o.mode === "hybrid") out.mode = o.mode;
  if (typeof o.dedupe === "boolean") out.dedupe = o.dedupe;
  if (typeof o.rrfK === "number" && Number.isInteger(o.rrfK) && o.rrfK >= 1 && o.rrfK <= 200) out.rrfK = parseRrfK(String(o.rrfK));
  return out;
}

/** Debug only: what would be retrieved for a question, with no answer model. 404 unless DEBUG_RETRIEVE is "true". */
export async function handleRetrieve(request: Request, env: Env, retrieve: typeof defaultRetrieve = defaultRetrieve): Promise<Response> {
  if (env.DEBUG_RETRIEVE !== "true") return new Response("Not found", { status: 404 });
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid JSON" }, { status: 400 });
  }
  const raw = (body as { question?: unknown } | null)?.question;
  const question = typeof raw === "string" ? raw.trim() : "";
  if (question.length === 0 || question.length > 500) return Response.json({ error: "question must be 1-500 characters" }, { status: 400 });
  const config = applyOverrides(parseConfig(env), (body as { config?: unknown }).config);
  const chunks = config.k === 0 ? [] : await retrieve(env, question, config);
  return Response.json({ config, retrieved: chunks.map((c) => ({ id: c.id, url: c.url, title: titleOf(c) })) });
}
