# Baseline eval

Run on 2026-12-09 against the Workers docs at commit `ae1044c`, before any tuning.

- **Cases:** 30 (20 development, 10 frozen holdout): 26 answerable, 4 that should be declined.
- **Repeats:** 2 per case (1 for the no-retrieval control).
- **Retrieval:** Workers AI `bge-base-en-v1.5` embeddings, Vectorize, top 8 chunks.
- **Judge:** Claude Sonnet 5.5, a different model from both candidates. Its output is checked by code: perfect reference answers score 100% and empty answers 0% (see `harness-check.md`).

## Results

| Metric | Opus 5.5, k=8 | Haiku 5.5, k=8 | Opus 5.5, no retrieval |
|---|---|---|---|
| Correct (partial = half) | **92%** | **89%** | 13% |
| Fully correct (95% interval) | 85% (68–94%) | 83% (66–93%) | 13% (5–30%) |
| Right page retrieved | 96% | 96% | 0% |
| Passage with the answer retrieved | 88% | 88% | 0% |
| Cited a right page | 88% | 90% | 0% |
| Declined when it should | 100% | 100% | 100% |
| Time to first word, median / p90 | 1.3 s / 2.3 s | 1.4 s / 2.7 s | 0.6 s / 0.8 s |
| Total time, median / p90 | 4.5 s / 6.6 s | 2.4 s / 4.1 s | 0.8 s / 0.9 s |
| Answer cost per question | $0.0308 | $0.0008 | $0.0013 |
| Judge cost per question | $0.0040 | $0.0036 | $0.0030 |

"Passage with the answer retrieved" counts a hit when a retrieved chunk contains one of the case's supporting quotes from the docs. **Correction (phase 3):** the 88% above over-counts, for two reasons found later. These baseline runs recorded chunk URLs, not chunk ids, and 475 URLs are shared by several chunks (a long section splits into chunks under one anchor), so a sibling chunk counted as a hit. And one hit was enough even on two-part questions. Re-measured with chunk ids and a "every key fact covered" rule using the free retrieval-only check (vector retrieval is deterministic: it reproduced these runs' retrieved lists exactly), the baseline covers every fact on **13 of 18** answerable dev cases (72%), not 88%. See `PHASE3.md`.

Measured cost of these three runs: **$2.48** (Opus $2.09, Haiku $0.26, control $0.13). All eval spend so far, including the harness checks and pilot: $3.17 of the $30 budget.

## What the numbers say

1. **Opus and Haiku can't be told apart on correctness.** 92% vs 89%, and their intervals almost completely overlap. With 30 cases only a large gap would show. Haiku answers cost about 1/40 as much and finish in about half the time. For Haiku, the judge now costs more per question than the answer.
2. **Most failures come from retrieval, not the model.** Both models miss the same questions for the same reason: the passage holding the answer wasn't among the 8 chunks they were given, so they correctly said the docs they had didn't cover it. Questions tagged multi-page score lowest (63% on both).
3. **The no-retrieval control shows the app is grounded.** With no documents, Opus gave the fixed "the docs I searched don't cover that" reply to all 30 questions and invented nothing. Its 13% is just the 4 should-decline cases. This measures that the answer prompt holds. It doesn't measure how much Opus knows on its own.

## The most informative failures

| Case | What happened | Cause |
|---|---|---|
| q19 (two-part: free-plan variable limit + where local secrets go) | Both models answered the secrets half and said the docs don't give the limit. | All 8 retrieved chunks are about local secrets, and several are the same paragraph repeated on different pages. The limits table row never made the top 8. 162 of the 4,110 chunks are exact copies of another chunk's text. |
| q18 (free-plan Cron Trigger count + how to declare them) | Both models gave the config but not the limit of 5. | All 8 chunks came from Cron Trigger pages; the limits table wasn't retrieved. |
| q28 (`wrangler deploy --tag` + reading it in the Worker) | Both models found the version metadata binding but said `--tag` only exists on `wrangler preview`. | The `wrangler deploy` flag list wasn't retrieved. The question names an exact flag, which keyword search usually catches and vector search often misses. |
| q13 (which config keys are required) | Both models said the docs don't list required keys (Opus: partial and wrong; Haiku: wrong twice). | The answer wasn't retrieved. **Correction (phase 3):** this row first said the answer was retrieved and ignored. That was wrong: the retrieved chunk was a sibling under the same `#inheritable-keys` anchor (build-step settings), not the short note that lists the required keys. URL matching couldn't tell them apart. |
| q06, Haiku only, one of two repeats | Right key, default and maximum, plus an invented dashboard path for changing the limit. Graded wrong. | The model added a detail the docs don't support. |

## Judge check against a human

Done 2026-12-12, after the tuning in PHASE3. `opus-k8/HAND-GRADE.md` holds rep 0 of all 30 Opus answers, graded by a person without the judge's verdicts on the sheet. The judge gave the same grade on all 30 (`opus-k8/agreement.json`, from `npx tsx evals/agreement.ts`). Details and limits: [PHASE5A.md](PHASE5A.md).

One case to watch: on q28 rep 0 the judge's reason says the answer "contradicts the key fact" but its verdict is partial, and the rubric says a contradiction means wrong.

## Files

- `opus-k8/`, `haiku-k8/`, `opus-k0/`: `results.jsonl` (one graded row per case and repeat), `summary.json`, `REVIEW.md` (every answer with the judge's reason), `traces/`.
- `opus-k8/HAND-GRADE.md`: the blind grading sheet.
