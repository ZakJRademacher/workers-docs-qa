# Harness check

Run on 2026-12-09 with 1 rep over all 30 cases, no app call. Oracle answers are each case's expected answer (the fixed decline phrase for decline cases); null answers are empty. Judge: claude-sonnet-5-5.

Pass criteria: oracle correct >= 95%, null correct = 0%.

### oracle

Cases 30, rows 30, truncated 0, unresolved errors 0

| Metric | Value |
|---|---|
| correct | 98% |
| correct_strict | 97% (83–99%) |
| retrieval_hit | 100% |
| cited_expected | 100% |
| declined_ok | 100% |
| first token p50 / p90 | 0.0s / 0.0s |
| latency p50 / p90 | 0.0s / 0.0s |
| answer cost per question | $0.0000 |
| judge cost per question | $0.0031 |

With about 30 cases and 2 repeats, differences inside the interval are noise.

**By tag**

| Group | n | correct | correct_strict | retrieval_hit | cited_expected | declined_ok |
|---|---|---|---|---|---|---|
| limits | 5 | 100% | 100% | 100% | 100% | 100% |
| runtime-api | 4 | 100% | 100% | 100% | 100% | 100% |
| bindings | 4 | 88% | 75% | 100% | 100% | 100% |
| config | 4 | 100% | 100% | 100% | 100% | 100% |
| dev-workflow | 5 | 100% | 100% | 100% | 100% | 100% |
| decline | 4 | 100% | 100% | n/a | n/a | 100% |
| multi-page | 4 | 100% | 100% | 100% | 100% | 100% |

**By split**

| Group | n | correct | correct_strict | retrieval_hit | cited_expected | declined_ok |
|---|---|---|---|---|---|---|
| dev | 20 | 98% | 95% | 100% | 100% | 100% |
| holdout | 10 | 100% | 100% | 100% | 100% | 100% |

Oracle cases not graded correct:

- q10 (partial): The answer covers the `mtls_certificates` binding with `binding` and `certificate_id`, and calling `fetch()` on the binding. It omits the key fact that this does not work for services proxied by Cloudflare (a 520 error), so it is incomplete but contradicts nothing.

### null

Cases 30, rows 30, truncated 0, unresolved errors 0

| Metric | Value |
|---|---|
| correct | 0% |
| correct_strict | 0% (0–11%) |
| retrieval_hit | 0% |
| cited_expected | 0% |
| declined_ok | 87% |
| first token p50 / p90 | 0.0s / 0.0s |
| latency p50 / p90 | 0.0s / 0.0s |
| answer cost per question | $0.0000 |
| judge cost per question | $0.0030 |

With about 30 cases and 2 repeats, differences inside the interval are noise.

**By tag**

| Group | n | correct | correct_strict | retrieval_hit | cited_expected | declined_ok |
|---|---|---|---|---|---|---|
| runtime-api | 4 | 0% | 0% | 0% | 0% | 100% |
| limits | 5 | 0% | 0% | 0% | 0% | 100% |
| config | 4 | 0% | 0% | 0% | 0% | 100% |
| dev-workflow | 5 | 0% | 0% | 0% | 0% | 100% |
| bindings | 4 | 0% | 0% | 0% | 0% | 100% |
| decline | 4 | 0% | 0% | n/a | n/a | 0% |
| multi-page | 4 | 0% | 0% | 0% | 0% | 100% |

**By split**

| Group | n | correct | correct_strict | retrieval_hit | cited_expected | declined_ok |
|---|---|---|---|---|---|---|
| dev | 20 | 0% | 0% | 0% | 0% | 90% |
| holdout | 10 | 0% | 0% | 0% | 0% | 80% |

Null declined_ok is 87% because the 4 decline cases get an empty answer, which the judge does not count as a decline; the 26 answerable cases score 1 on it as expected.

Result: oracle 98% (pass), null 0% (pass).

## Follow-up: q10 answer key

The first oracle pass graded q10 partial: its expected answer left out one of its own key facts (mTLS bindings don't work for Cloudflare-proxied services; they return a 520). The expected answer now includes it, and the q10 oracle row was rerun: oracle is 100% correct (30/30). Null stays at 0% correct. Its declined_ok is 87% because an empty answer is not a decline, which is intended.
