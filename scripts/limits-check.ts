// Checks the cost limits against a running Worker (the real runtime: rate-limit binding and Durable Object).
//   npx tsx scripts/limits-check.ts burst   --url http://localhost:8796   (free: empty bodies)
//   npx tsx scripts/limits-check.ts cap     --url http://localhost:8796   (server: DAILY_CAP_USD 0.004, RETRIEVAL_K 0, fresh state)
//   npx tsx scripts/limits-check.ts visitor --url http://localhost:8797   (server: VISITOR_HOURLY_LIMIT 2, RETRIEVAL_K 0, fresh state)
// With RETRIEVAL_K 0 each reservation is about $0.00245 (4,000 output tokens at Haiku's price plus a 4,000-token input bound),
// so exactly one fits under a $0.004 cap. Costs about $0.001 per answered question.

export {}; // a module, so top-level await is allowed

const BURST = "Too many questions at once. Please wait a minute and try again.";
const VISITOR = "You've reached 10 questions this hour. Please come back later.";
const CAP = "The demo has reached today's spending limit. It resets at midnight UTC. The evaluation results on this page still work.";

const mode = process.argv[2];
const urlIdx = process.argv.indexOf("--url");
const base = urlIdx > 0 ? process.argv[urlIdx + 1] : "http://localhost:8796";

type Outcome = { kind: "done" } | { kind: "error"; message: string } | { kind: "http"; status: number; error?: string };

async function ask(question: string | null): Promise<Outcome> {
  const res = await fetch(`${base}/api/ask`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: question === null ? "{}" : JSON.stringify({ question }),
  });
  if (!res.ok || !res.headers.get("content-type")?.includes("text/event-stream")) {
    let error: string | undefined;
    try { error = ((await res.json()) as { error?: string }).error; } catch { /* not JSON */ }
    return { kind: "http", status: res.status, error };
  }
  const text = await res.text();
  if (/^event: done$/m.test(text)) return { kind: "done" };
  const m = text.match(/^event: error\ndata: (.*)$/m);
  return { kind: "error", message: m ? (JSON.parse(m[1]) as { message: string }).message : `no done or error event: ${text.slice(0, 200)}` };
}

function check(ok: boolean, what: string): void {
  console.log(`${ok ? "PASS" : "FAIL"}  ${what}`);
  if (!ok) process.exitCode = 1;
}

const Q = "What is the CPU time limit on the free plan?";

if (mode === "burst") {
  const results = await Promise.all(Array.from({ length: 7 }, () => ask(null)));
  const limited = results.filter((r) => r.kind === "http" && r.status === 429 && r.error === BURST).length;
  console.log(results.map((r) => (r.kind === "http" ? r.status : r.kind)).join(" "));
  check(limited >= 1, `7 rapid requests: ${limited} got the burst 429`);
} else if (mode === "cap") {
  const results = await Promise.all([ask(Q), ask(Q), ask(Q)]);
  console.log(JSON.stringify(results));
  const done = results.filter((r) => r.kind === "done").length;
  const capped = results.filter((r) => r.kind === "error" && r.message === CAP).length;
  check(done === 1 && capped === 2, `3 concurrent questions under a $0.004 cap: ${done} answered, ${capped} refused by the cap`);
} else if (mode === "visitor") {
  const results: Outcome[] = [];
  for (let i = 0; i < 3; i++) results.push(await ask(Q));
  console.log(JSON.stringify(results));
  check(results[0].kind === "done" && results[1].kind === "done", "first 2 questions answered");
  check(results[2].kind === "error" && results[2].message === VISITOR, "3rd question refused by the hourly visitor limit");
} else {
  console.error("usage: limits-check.ts burst|cap|visitor [--url URL]");
  process.exit(2);
}
