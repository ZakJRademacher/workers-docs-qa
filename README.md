# Workers Docs Q&A

![The app answering a question about the Workers CPU time limit, with numbered citations and the docs passages they come from](docs/images/screenshot.png)

**Live demo:** https://workers-docs-qa.zakjrademacher.workers.dev

Ask a question about Cloudflare Workers and get a short answer. Answers cite the docs sections they draw on.

Unofficial demo, built on Cloudflare's open documentation.

## How it works

- Retrieval: keyword search (D1 FTS5) and vector search (Workers AI bge-base-en-v1.5 embeddings in Vectorize) are fused by reciprocal rank. Duplicate passages are removed and the top 10 go to the model.
- Answers: Claude Haiku 5.5, using Anthropic citations, so answers cite the docs sections they draw on.

## Eval results

30 questions, each run twice: 20 used for tuning and 10 held back.

- Haiku 5.5 answered 95% correctly, counting partial answers as half; 90% fully correct, 95% interval 74-97%. Opus 5.5 scored 93%: on 30 questions that gap is noise, so the honest reading is no measurable difference.
- On the 10 held-back questions both models scored 95%, before and after tuning.
- A one-sentence prompt wording fix after the audit scored 93% on rerun; the two changed cases are explained in PHASE3.md (a judge flip on cited docs details, and one omitted fact).
- The passage holding every key fact was retrieved for 88% of answerable questions, up from 77%.
- Answers were graded by a different model (Sonnet 5.5) plus code checks. The grading model has not yet been checked against a blind human grading, so treat its scores as provisional.

Details: [evals/results/PHASE3.md](evals/results/PHASE3.md) (before and after tuning) and [evals/results/BASELINE.md](evals/results/BASELINE.md) (baseline).

## Cost protection

- A burst limit of 5 questions a minute per visitor.
- 10 questions per visitor per hour.
- A $2 daily spending cap, held in a Durable Object. After the burst limit and input checks, and before retrieval or the model runs, it reserves an upper bound on the answer's cost (the question, the largest the retrieved passages can be, and the full answer length), and it records the real cost afterwards. A visitor who is refused never reaches retrieval or the model.
- Questions must arrive as JSON, and from this page when sent by a browser, so another website cannot make its visitors spend the budget.
- Kill switch: set `DAILY_CAP_USD` to `"0"` in `wrangler.jsonc` and redeploy; every question is then refused before any work.
- The $2 cap covers the Anthropic answer cost. Retrieval uses Cloudflare's own metered services and runs only after a question is admitted.

The hourly and daily counts keep only a salted hash of the visitor's IP address. The per-minute burst limit uses Cloudflare's rate limiter, which keys on the IP for its 60-second window.

## Run and test

```
npm install
# put ANTHROPIC_API_KEY=... in .dev.vars (see .dev.vars.example)
npx wrangler dev
npm test
npm run typecheck
```

## Run the evals

Evals call the real model and cost money. The runner prints a cost projection first and will not start a run whose projection would take total eval spend past its budget; the projection is an estimate, so actual spend is recorded after each run. Start the dev server, then:

```
npx tsx evals/run.ts --variant <name> --expect-model <model-id> [--split dev|holdout|all] [--reps 2] [--dry-run]
npx tsx evals/retrieval.ts --variant <name> [--split dev|holdout|all] [--mode vector|hybrid] [--k <n>]
```

`evals/retrieval.ts` checks retrieval only. It makes no answer-model calls, but it does use Workers AI and Vectorize, so it costs very little rather than nothing. It needs a dev server with `DEBUG_RETRIEVE=true`. Add `--dry-run` to `evals/run.ts` to see the cost projection without spending anything.

## Docs source and licences

Unofficial demo, built on Cloudflare's open documentation. Documentation text by Cloudflare and the [docs contributors](https://github.com/cloudflare/cloudflare-docs/graphs/contributors), licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The docs code is [MIT](https://opensource.org/licenses/MIT) licensed.

Source: [cloudflare/cloudflare-docs](https://github.com/cloudflare/cloudflare-docs), pinned to commit [ae1044c99e65fb32bd1c3d7f32dd8aacb1013ced](https://github.com/cloudflare/cloudflare-docs/tree/ae1044c99e65fb32bd1c3d7f32dd8aacb1013ced). The text was split into chunks for search.

The code in this repository is MIT licensed (see [LICENSE](LICENSE)). The docs text keeps its own CC BY 4.0 licence.
