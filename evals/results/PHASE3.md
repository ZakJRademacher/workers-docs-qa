# Phase 3: fixing what the baseline found

Run on 2026-12-09 and 10, against the same 30 cases and docs commit as `BASELINE.md`. Settings were tuned on the 20 development cases only. The 10 holdout cases ran once at the baseline and once at the end.

## Before and after (all 30 cases, 2 repeats)

| Metric | Opus 5.5 before | Opus 5.5 after | Haiku 5.5 before | Haiku 5.5 after |
|---|---|---|---|---|
| Correct (partial = half) | 92% | **93%** | 89% | **95%** |
| Fully correct (95% interval) | 85% (68–94%) | 88% (72–96%) | 83% (66–93%) | 90% (74–97%) |
| Right page retrieved | 96% | 100% | 96% | 100% |
| Every key fact's passage retrieved | 77% | 88% | 77% | 88% |
| Cited a right page | 88% | 96% | 90% | 92% |
| Declined when it should | 100% | 98% | 100% | 100% |
| Total time, median | 4.5 s | 4.7 s | 2.4 s | 2.5 s |
| Answer cost per question | $0.0308 | $0.0335 | $0.0008 | $0.0008 |

"Before" is vector search, top 8 chunks. "After" is keyword + vector search fused by reciprocal rank, identical chunks removed, top 10 chunks. "Every key fact's passage retrieved" uses chunk ids and requires a passage for every key fact (see "Measurement fixes"). Its "before" value comes from the free retrieval-only check, which reproduces the baseline runs' retrieval exactly.

**Reading it honestly:** both models improved, Haiku more (89% to 95%), and nothing on the holdout got worse. But the before and after intervals overlap, so with 30 cases this is evidence of an improvement, not proof. The retrieval numbers are firmer: they don't depend on the judge, and they moved from 77% to 88% of questions with every fact's passage found.

## Per case: what got fixed, what got worse

| Run | Development cases | Holdout cases |
|---|---|---|
| Haiku | 86% to 95%. Fixed: q02, q06, q13 (half), q19. Worse: none. | 95% to 95%. No change. |
| Opus | 90% to 93%. Fixed: q07, q13 (half), q19. Worse: q20. | 95% to 95%. No change. |

- **q19** (free-plan variable limit and where local secrets go) is fixed on both models. Removing duplicate chunks freed the slots that repeated copies of the same "local secrets" paragraph were taking, and the limits table row now gets in.
- **q07** (`workers_dev` turning off when routes are added) is fixed on Opus. Keyword search finds the passage that states it.
- **q20** got worse on Opus, and it's probably a grading question, not a regression. Asked whether Cloudflare will raise Workers prices next year, Opus said the docs don't announce a general increase, then mentioned the one dated pricing change the docs do contain (Workers Logs, from December 1, 2026). The rubric counts any docs fact offered for an opinion question as an attempted answer, so it's graded wrong. A human may well call it a good answer. Flagged for review, rubric unchanged.

## What was changed, in order, and what each change did

Each retrieval change was first measured with the free retrieval-only check (`evals/retrieval.ts`: no answer model, no judge, no spend) on the 18 answerable development cases. Only the winner got paid answer runs.

| Step | Every-fact coverage (dev, of 18) | Kept? |
|---|---|---|
| Baseline: vector, k=8 | 13 | |
| Remove identical chunks (dedupe), k=8 | 14 | Yes |
| More chunks, vector only: k=12 / k=20 | 14 / 15 | No: k=20 sends 2.5 times the text for one more case |
| Keyword + vector hybrid, k=8 | 15 | Yes |
| Hybrid + dedupe, k=10 | **16** | **Yes (final)** |
| Hybrid + dedupe, k=16 | 17 | Not yet (see "Next") |
| Hybrid + dedupe, k=12, fusion constant 10 | 17 | Not yet (see "Next") |
| Answer effort medium instead of low (Haiku, answer runs) | n/a | No: 95% to 90%, 3 cases worse, first word 0.6 s later |

## Measurement fixes found along the way

Two problems in the eval itself showed up during this phase. Both made the baseline look better than it was, and both are now fixed:

1. **Chunks were identified by URL.** 475 URLs are shared by 1,390 of the 4,110 chunks, because a long section splits into several chunks under one anchor. A sibling chunk counted as "the answer was retrieved". This is why `BASELINE.md` first claimed q13's answer was retrieved and ignored by both models. It wasn't: the retrieved chunk was the neighbouring build-step settings. Answers now record chunk ids.
2. **One passage was enough on a two-part question.** q18 and q19 each ask two things. Retrieving the passage for one half counted as a hit. Each supporting quote is now tagged with the key facts it supports, and the metric requires every fact.

Also added: every answer records the settings that produced it, and a run refuses to mix settings in one results folder.

## What still fails

| Case | What happens | Why |
|---|---|---|
| q18 (free-plan Cron Trigger limit) | Both models give the config but say the limit isn't in the docs. | Keyword search ranks the limits row first, but fusion with constant 60 gives a #1 from one list less weight than chunks that rank moderately in both, so it misses the top 10. k=16, or a fusion constant of 10, fixes it in the retrieval check. |
| q13 (required config keys) | Partial on both models. | The note listing the required keys is a 290-character chunk under the heading "Inheritable keys", and no setting tried retrieves it. A chunking fix (attaching short notes to their neighbours) is the likely cure. |
| q28, holdout (`wrangler deploy --tag`) | Partial on both models. | Half its facts are now retrieved (was none). The `--tag` flag line still isn't. |

## Next experiments (not run)

- **q18:** k=16 or a fusion constant of 10. Both cover 17 of 18 in the retrieval check. Not adopted, because the gain is one case and that case is what suggested the change. They need a fresh run, judged on everything else as well.
- **q13:** merge chunks shorter than about 300 characters into their neighbour at ingest.

## Model choice for the public demo

**Decided 2026-12-10: Haiku 5.5** is now the default answer model. The evidence: On correctness there is no measurable difference from Opus (95% vs 93% on 30 questions, well inside the noise). It answers in about half the time, and each answer costs about 1/40 as much. Under the planned $2-a-day public cap, that's roughly 2,500 questions a day on Haiku against about 60 on Opus (answer cost only; the judge only runs in evals).

## Cost

Phase 3 eval spend: $2.89 (Haiku development runs $0.38, final runs $2.51). Total eval spend so far: **$6.06 of the $30 budget**.

## Caveats

- The judge-versus-human check was done later, on 2026-12-12: the same grade on all 30 baseline Opus answers. It had no wrong answers in it, so it doesn't show how well the judge catches them. See [PHASE5A.md](PHASE5A.md). The retrieval figures don't use the judge.
- 30 cases, 2 repeats: only large differences can be told apart from luck.

## Files

- `retrieval/`: every retrieval-only sweep (settings, per-case coverage, retrieved chunk ids).
- `haiku-hybrid-k10/`, `haiku-hybrid-k10-medium/`: development answer runs.
- `opus-final/`, `haiku-final/`: final runs on all 30 cases, each with `config.json`, `results.jsonl`, `summary.json`, `REVIEW.md` and traces.
- Commands: `npx tsx evals/retrieval.ts`, `npx tsx evals/compare.ts <before> <after> --split dev`, `npx tsx evals/evidence-hit.ts <variant>`.

## Prompt wording change (2026-12-10)

A pre-publish audit found the model calling the retrieved passages "the documents you uploaded". The system prompt gained one sentence saying the documents are passages a docs search returned, not the visitor's. Rerun on Haiku (`haiku-prompt-v2`, 60 rows, $0.28): 95% to 93%. The wording is fixed (checked by hand on the question that showed it).

Neither changed case comes from the new sentence:

- **q05** rep 1 went from correct to wrong. The answer had both key facts. The judge marked it down for extra details (`?format=json`, Local Explorer, minimum Wrangler 4.139.0) that are in the docs and were cited, and that it had accepted in the previous run. The judge sees only the answer key, not the retrieved passages, so it can't tell cited docs details from invented ones. This is a judge weakness, and one more reason the human grading check matters.
- **q19** rep 1 went from correct to partial: the answer left out the 5 KB per-variable size. Ordinary run-to-run variation.
