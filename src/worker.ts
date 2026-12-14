import type { BudgetDO } from "./budget-do";
import { handleAsk } from "./ask";
import { handleIngest } from "./ingest-route";
import { handleRetrieve } from "./retrieve-route";

export interface Env {
  AI: Ai;
  VECTORIZE: VectorizeIndex;
  DB: D1Database;
  ASSETS: Fetcher;
  BUDGET: DurableObjectNamespace<BudgetDO>;
  ASK_LIMITER: RateLimit;
  DAILY_CAP_USD: string;
  VISITOR_HOURLY_LIMIT: string;
  ANTHROPIC_API_KEY: string;
  ANSWER_MODEL: string;
  ANSWER_EFFORT: string;
  RETRIEVAL_K?: string;
  RETRIEVAL_MODE?: string;
  RETRIEVAL_DEDUPE?: string;
  RETRIEVAL_RRF_K?: string;
  /** The cloudflare-docs commit this index was built from. Reported with each answer, so an eval run proves which docs it used. */
  DOCS_COMMIT?: string;
  INGEST_ENABLED?: string;
  DEBUG_RETRIEVE?: string;
}

export { BudgetDO } from "./budget-do";

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (request.method === "POST" && pathname === "/admin/ingest") return handleIngest(request, env);
    if (request.method === "POST" && pathname === "/api/ask") return handleAsk(request, env, undefined, ctx);
    if (request.method === "POST" && pathname === "/api/retrieve") return handleRetrieve(request, env);
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
