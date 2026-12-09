import { handleAsk } from "./ask";
import { handleIngest } from "./ingest-route";

export interface Env {
  AI: Ai;
  VECTORIZE: VectorizeIndex;
  DB: D1Database;
  ASSETS: Fetcher;
  ANTHROPIC_API_KEY: string;
  ANSWER_MODEL: string;
  ANSWER_EFFORT: string;
  RETRIEVAL_K?: string;
  INGEST_ENABLED?: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (request.method === "POST" && pathname === "/admin/ingest") return handleIngest(request, env);
    if (request.method === "POST" && pathname === "/api/ask") return handleAsk(request, env);
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
