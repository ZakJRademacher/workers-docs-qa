# Workers Docs Q&A

![The full page: an answer to a question about the Workers CPU time limit with numbered citations, the docs passages they come from, the eval results with charts, and the trade-offs](docs/images/screenshot.png)

**Live demo:** https://workers-docs-qa.zakjrademacher.workers.dev

Ask a question about Cloudflare Workers and get a short answer. Answers cite the docs sections they draw on.

Unofficial demo, built on Cloudflare's open documentation.

## How it works

- Retrieval: keyword search (D1 FTS5) and vector search (Workers AI bge-base-en-v1.5 embeddings in Vectorize) are fused by reciprocal rank. Duplicate passages are removed and the top 10 go to the model.
- Answers: Claude Haiku 5.5, using Anthropic citations, so answers cite the docs sections they draw on.

## Eval results

30 questions, each run twice: 20 used for tuning and 10 held back.

- Haiku 5.5 with the live prompt answered 93% correctly under grader v2 (partial answers count as half); 87% fully correct, 95% interval 70-95%. The original grader gave 95% (90% fully correct, 74-97%). The earlier prompt scored 94% under grader v2 and Opus 5.5 92%: on 30 questions these gaps are noise, so the honest reading is no measurable difference.
- Grader v2 also sees the quotes an answer cited, so it can catch details the docs don't support (it can also penalise true details that weren't cited: two confirmed cases). It passed known-answer checks (28 of 28 and 8 of 8) and moved scores by 0.8 to 3.3 points, in both directions.
- Citation honesty: 98% of the 235 cited claims in the live-prompt run were fully supported by their quotes and 1% partly; 1 of the 52 answers that had checked citations had a claim not supported. Across all Haiku and Opus runs, 96% to 99% were supported.
- Attack set (12 hand-written cases: prompt injection, off-topic, made-up features, false premises, a planted wrong number, junk input, a harmful request): 86% passed on the earlier prompt. Junk input ("?", emoji) was the weak spot at 25%. One added prompt sentence raised it to 100% on a rerun, with no other attack kind getting worse; on the 30 questions the two graders disagree on the direction (95% vs 93%), both within noise. That prompt has been live since 2026-12-11. The harmful-request case could not be scored by the grading model and needs a human grade.
- On the 10 held-back questions both models scored 95% under the original grader, before and after tuning.
- The passage holding every key fact was retrieved for 88% of answerable questions, up from 77%.
- Answers were graded by a different model (Sonnet 5.5) plus code checks. A person then graded 30 answers from the Opus baseline run without being shown the graders' verdicts, and both graders gave the same grade on all 30 (26 correct, 4 partial; 95% interval for agreement 89-100%). None was graded wrong, so this doesn't show how well the graders catch wrong answers, and it can't say which grader is better.

Details: [evals/results/PHASE5A.md](evals/results/PHASE5A.md) (grader v2, citation honesty, attack set), [evals/results/PHASE3.md](evals/results/PHASE3.md) (before and after tuning) and [evals/results/BASELINE.md](evals/results/BASELINE.md) (baseline).

## Choices and trade-offs

- **Its own search, not Cloudflare's built-in AI search.** Every search setting can be measured and changed one at a time, which is how the fixes above were found. The cost is more code to maintain.
- **Haiku, not Opus.** On the same questions the two score level within noise, and Haiku is faster and far cheaper per answer.
- **A $2 daily spending cap.** Each question reserves its worst-case cost before any search runs, so a burst of visitors can't overspend. When the day's budget is used up, new questions are refused until the next day.
- **Two graders, checked against a person.** The first grader reads only the answer; the second also reads the cited passages. They disagree by a few points in both directions (95% and 93% on the 30 questions), so both are shown. Both matched a person's grades on 30 answers, with the limits noted above.
- **10 passages, not 16.** Sending 16 fixed one more test question, but a gain on the very question that suggested the change is the kind of tuning a held-out set can't confirm.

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

To retake the README screenshot (costs one answer, about $0.001): `npx tsx scripts/screenshot.ts --url http://localhost:8787 --question "<text>" --out docs/images/screenshot.png [--width 1280]`

## Run the evals

Evals call the real model and cost money. The runner prints a cost projection first and will not start a run whose projection would take total eval spend past its budget; the projection is an estimate, so actual spend is recorded after each run. Start the dev server, then:

```
npx tsx evals/run.ts --variant <name> --expect-model <model-id> [--split dev|holdout|all] [--reps 2] [--dry-run]
npx tsx evals/retrieval.ts --variant <name> [--split dev|holdout|all] [--mode vector|hybrid] [--k <n>]
```

`evals/retrieval.ts` checks retrieval only. It makes no answer-model calls, but it does use Workers AI and Vectorize, so it costs very little rather than nothing. It needs a dev server with `DEBUG_RETRIEVE=true`. Add `--dry-run` to `evals/run.ts` to see the cost projection without spending anything.

After a new run, regenerate the page data with `npx tsx evals/page-data.ts`; a test fails if you forget.

## Refresh the docs

The app answers from a copy of the docs, so the copy needs replacing as the docs change. A refresh builds a second database and search index beside the live ones, so it can be scored before anyone sees it, and passages Cloudflare deleted can't linger.

```
npx tsx ingest/build.ts                        # once on a new machine: fetch the docs and rebuild the live copy locally
npx tsx ingest/refresh.ts prepare              # get the newest docs, compare, check the answer key
npx tsx ingest/refresh.ts stage                # upload to a new database and index, then read every passage back
npx wrangler dev --config wrangler.next.jsonc --port 8798 --var DEBUG_RETRIEVE:true
npx tsx evals/retrieval.ts --variant <name> --split all --url http://localhost:8798 --data data/next
npx tsx evals/run.ts --variant <name> --expect-model claude-haiku-5-5 --url http://localhost:8798 --data data/next
npx tsx ingest/refresh.ts promote --variant <name>   # edits files in this repo only; commit and deploy to go live
```

`prepare` writes a report to `data/next/REPORT.md`: what changed, which test answers lost their supporting quote (these block the refresh), and which need rereading because the text around the quote changed (confirm those with `--reread q01,q02`). `promote` refuses if the answer key is broken, the docs shrank by more than 10%, the upload wasn't verified, or any answer in the eval run is missing or used other settings or passages. It shows no opinion on the scores: compare them with `evals/compare.ts` and decide.

To undo, revert the commit and deploy again. Old databases and indexes are never deleted automatically.

## Docs source and licences

Unofficial demo, built on Cloudflare's open documentation. Documentation text by Cloudflare and the [docs contributors](https://github.com/cloudflare/cloudflare-docs/graphs/contributors), licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The docs code is [MIT](https://opensource.org/licenses/MIT) licensed.

Source: [cloudflare/cloudflare-docs](https://github.com/cloudflare/cloudflare-docs), as of 14 December 2026, pinned to commit [081940c15457f2a47fff7a887fd58849532ac951](https://github.com/cloudflare/cloudflare-docs/tree/081940c15457f2a47fff7a887fd58849532ac951). The text was split into chunks for search.

The code in this repository is MIT licensed (see [LICENSE](LICENSE)). The docs text keeps its own CC BY 4.0 licence.
