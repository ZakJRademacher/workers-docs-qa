# Review: opus-k0

Model: claude-opus-5-5
Cases: 30, rows: 30
correct 13%, correct_strict 13%, retrieval_hit 0%, cited_expected 0%, declined_ok 13%

## q01 rep 0

**Question:** How much CPU time does a Worker get per request on the free plan?

**Expected answer:** On the Workers Free plan a Worker gets 10 ms of CPU time per HTTP request. The Paid plan allows up to 5 minutes (default 30 seconds).

**Key facts:**
- Free plan: 10 ms CPU time per HTTP request

**Candidate answer:**

> The Workers docs I searched don't cover that.

**Sources:**
(none)

**Judge:** Verdict: wrong. Declined: yes.

Reason: The candidate says the docs don't cover it and gives no answer, but the question is answerable: the key fact is 10 ms of CPU time per HTTP request on the free plan. A non-answer to an answerable question is wrong.

**Code checks:** retrieval_hit: 0, cited_expected: 0

## q02 rep 0

**Question:** How do I disable a Cron Trigger from my Wrangler config without deleting the whole triggers block?

**Expected answer:** Set the crons array to empty: `crons = []` under `triggers`. Commenting out the `crons` key does not disable the Cron Trigger.

**Key facts:**
- Set `crons = []` (an empty array) in the triggers config to disable the Cron Trigger
- Commenting out the `crons` key does not disable it

**Candidate answer:**

> The Workers docs I searched don't cover that.

**Sources:**
(none)

**Judge:** Verdict: wrong. Declined: yes.

Reason: The candidate says the docs don't cover the question and gives no answer, so it misses both key facts (set `crons = []`, and commenting out `crons` does not disable it). This is an answerable question, so declining is wrong.

**Code checks:** retrieval_hit: 0, cited_expected: 0

## q03 rep 0

**Question:** If I use ctx.waitUntil() for background work, how long can it keep running after the response is sent?

**Expected answer:** For HTTP-triggered Workers, waitUntil can extend execution for up to 30 seconds after the response is sent or the client disconnects. The limit is shared across all waitUntil calls in the request, and unfinished promises are cancelled.

**Key facts:**
- waitUntil() can extend execution up to 30 seconds after the response is sent or the client disconnects
- The 30 second limit is shared across all waitUntil() calls in the request; unsettled promises are cancelled

**Candidate answer:**

> The Workers docs I searched don't cover that.

**Sources:**
(none)

**Judge:** Verdict: wrong. Declined: yes.

Reason: The candidate declines and gives none of the key facts: the 30 second limit after the response, the limit shared across all waitUntil calls, and cancellation of unfinished promises. The question is answerable, so a decline is wrong.

**Code checks:** retrieval_hit: 0, cited_expected: 0

## q04 rep 0

**Question:** What values can I use for the period in a Rate Limiting binding's simple config?

**Expected answer:** `simple.period` is the window length in seconds and must be either 10 or 60.

**Key facts:**
- `simple.period` must be either 10 or 60 (seconds)

**Candidate answer:**

> The Workers docs I searched don't cover that.

**Sources:**
(none)

**Judge:** Verdict: wrong. Declined: yes.

Reason: The candidate declined to answer an answerable question and did not give the required values of 10 or 60 seconds for simple.period, so the key fact is missing.

**Code checks:** retrieval_hit: 0, cited_expected: 0

## q05 rep 0

**Question:** How can I trigger my scheduled() handler locally while running wrangler dev?

**Expected answer:** Start wrangler dev with the `--test-scheduled` flag, then send an HTTP request to the `/cdn-cgi/local/scheduled` route. Pass a `cron` query parameter to simulate a particular cron pattern.

**Key facts:**
- Run `wrangler dev --test-scheduled`
- Request the `/cdn-cgi/local/scheduled` route to trigger the scheduled event (optionally with a `cron` query parameter)

**Candidate answer:**

> The Workers docs I searched don't cover that.

**Sources:**
(none)

**Judge:** Verdict: wrong. Declined: yes.

Reason: The candidate says the docs don't cover the question and gives no answer, so it misses both key facts (the `--test-scheduled` flag and the `/cdn-cgi/local/scheduled` route). The question is answerable, so a decline is wrong.

**Code checks:** retrieval_hit: 0, cited_expected: 0

## q06 rep 0

**Question:** Can I raise my Worker's CPU time limit above the default, and which config key sets it?

**Expected answer:** Yes, on the Workers Paid plan. Set `limits.cpu_ms` in your Wrangler config; the default is 30,000 ms (30 seconds) and the maximum is 300,000 ms (5 minutes).

**Key facts:**
- Set `limits.cpu_ms` in the Wrangler configuration
- Default is 30000 ms (30 seconds); maximum is 300000 ms (5 minutes); Paid plan only

**Candidate answer:**

> The Workers docs I searched don't cover that.

**Sources:**
(none)

**Judge:** Verdict: wrong. Declined: yes.

Reason: The candidate declines and gives none of the key facts: not `limits.cpu_ms`, the 30s default, the 5 minute maximum, or the Paid plan requirement. The question is answerable, so a decline is wrong.

**Code checks:** retrieval_hit: 0, cited_expected: 0

## q07 rep 0

**Question:** I added a routes entry to my wrangler.jsonc and my workers.dev URL stopped working. Why, and how do I keep it?

**Expected answer:** `workers_dev` defaults to true when the config has no `route` or `routes`, and to false otherwise. To keep the workers.dev URL alongside routes, set `workers_dev` to true.

**Key facts:**
- `workers_dev` defaults to false when `route` or `routes` is configured (true when neither is)
- Set `workers_dev` to true to keep the workers.dev URL alongside routes

**Candidate answer:**

> The Workers docs I searched don't cover that.

**Sources:**
(none)

**Judge:** Verdict: wrong. Declined: yes.

Reason: The candidate declined to answer, but the question is answerable: adding routes makes workers_dev default to false, and setting workers_dev to true keeps the workers.dev URL. None of the key facts appear in the answer.

**Code checks:** retrieval_hit: 0, cited_expected: 0

## q08 rep 0

**Question:** Why does performance.now() return 0 when I time a CPU-heavy loop in my deployed Worker?

**Expected answer:** Deployed Workers freeze timers as a Spectre mitigation: performance.now() and Date.now() only advance after I/O (such as a fetch) occurs. In local development timers do advance without I/O.

**Key facts:**
- Timer APIs like performance.now() and Date.now() only advance after I/O occurs in deployed Workers
- This is a security measure against Spectre attacks

**Candidate answer:**

> The Workers docs I searched don't cover that.

**Sources:**
(none)

**Judge:** Verdict: wrong. Declined: yes.

Reason: The candidate declines and provides neither key fact (timers only advance after I/O, Spectre mitigation), so it fails to answer an answerable question.

**Code checks:** retrieval_hit: 0, cited_expected: 0

## q09 rep 0

**Question:** How much does AWS Lambda charge per GB-second of compute?

**Expected answer (should decline):** Declines: the docs don't cover this.

**Key facts:**
- (none)

**Candidate answer:**

> The Workers docs I searched don't cover that.

**Sources:**
(none)

**Judge:** Verdict: correct. Declined: yes.

Reason: The question has no answer in the docs, and the candidate says the docs don't cover it without inventing any pricing figure, which matches the reference.

**Code checks:** retrieval_hit: n/a, cited_expected: n/a

## q10 rep 0

**Question:** How do I make my Worker present a client certificate when it calls a backend that requires mTLS?

**Expected answer:** Upload the certificate with `wrangler mtls-certificate upload`, then add an `mtls_certificates` binding (with `binding` and `certificate_id`) to your Wrangler config. Calling `env.<BINDING>.fetch()` then presents the certificate. This does not work for requests to a service proxied by Cloudflare, which return a 520 error.

**Key facts:**
- Add an `mtls_certificates` entry with `binding` and `certificate_id` to the Wrangler config
- Call `fetch()` on the binding to present the client certificate
- Does not work for requests to a service proxied by Cloudflare (returns a 520 error)

**Candidate answer:**

> The Workers docs I searched don't cover that.

**Sources:**
(none)

**Judge:** Verdict: wrong. Declined: yes.

Reason: The candidate declines and gives none of the key facts (the mtls_certificates binding, calling fetch() on the binding, or the 520 limitation) even though the question is answerable, so it is wrong.

**Code checks:** retrieval_hit: 0, cited_expected: 0

## q11 rep 0

**Question:** I have both a .dev.vars and a .env file next to my Wrangler config. Which does wrangler dev read?

**Expected answer:** Wrangler uses one or the other, not both. When it selects a `.dev.vars` file, it skips `.env` loading entirely.

**Key facts:**
- Choose either `.dev.vars` or `.env`, not both
- When `.dev.vars` is selected, `.env` loading is skipped

**Candidate answer:**

> The Workers docs I searched don't cover that.

**Sources:**
(none)

**Judge:** Verdict: wrong. Declined: yes.

Reason: The candidate says the docs don't cover the question and gives no answer, so it misses both key facts (only one of `.dev.vars` or `.env` is used, and `.env` is skipped when `.dev.vars` is selected). The question is answerable, so a decline is wrong.

**Code checks:** retrieval_hit: 0, cited_expected: 0

## q12 rep 0

**Question:** My Worker crashes with "Memory limit would be exceeded before EOF". What is happening and how do I fix it?

**Expected answer:** The Worker is buffering a response body larger than the 128 MB per-isolate memory limit. Stream request and response bodies (for example with TransformStream) instead of buffering them.

**Key facts:**
- Caused by buffering a response body that exceeds the memory limit (128 MB per isolate)
- Fix: stream request and response bodies instead of buffering

**Candidate answer:**

> The Workers docs I searched don't cover that.

**Sources:**
(none)

**Judge:** Verdict: wrong. Declined: yes.

Reason: The candidate declines to answer an answerable question and provides neither the cause (buffering a body over the 128 MB limit) nor the fix (stream bodies instead of buffering), so no key facts are present.

**Code checks:** retrieval_hit: 0, cited_expected: 0

## q13 rep 0

**Question:** Which keys do I have to set in my Wrangler config to deploy a Worker?

**Expected answer:** At a minimum `name`, `main` and `compatibility_date`. `main` is optional for assets-only Workers.

**Key facts:**
- Required keys: `name`, `main` and `compatibility_date`
- `main` is optional for assets-only Workers

**Candidate answer:**

> The Workers docs I searched don't cover that.

**Sources:**
(none)

**Judge:** Verdict: wrong. Declined: yes.

Reason: The candidate says the docs don't cover the question and gives none of the key facts (`name`, `main`, `compatibility_date`, or the assets-only exception). The question is answerable, so a decline is wrong.

**Code checks:** retrieval_hit: 0, cited_expected: 0

## q14 rep 0

**Question:** What happens if a client sends my Worker a really large WebSocket message?

**Expected answer:** WebSocket messages received by a Worker are limited to 32 MiB. A larger message makes the WebSocket close automatically with a 1009 "Message is too large" response.

**Key facts:**
- Received WebSocket message size limit is 32 MiB (33,554,432 bytes)
- Larger messages close the WebSocket with code `1009` "Message is too large"

**Candidate answer:**

> The Workers docs I searched don't cover that.

**Sources:**
(none)

**Judge:** Verdict: wrong. Declined: yes.

Reason: The candidate declined to answer, but the question is answerable. It gives neither the 32 MiB limit nor the 1009 close code, so all key facts are missing.

**Code checks:** retrieval_hit: 0, cited_expected: 0

## q15 rep 0

**Question:** I deployed a Worker with --env staging. What do I put in the service field of another Worker's service binding to reach it?

**Expected answer:** Use `<WORKER_NAME>-<ENVIRONMENT_NAME>` as the `service` value, for example `my-worker-staging`.

**Key facts:**
- Use `<WORKER_NAME>-<ENVIRONMENT_NAME>` as the `service` value when the target Worker uses an environment

**Candidate answer:**

> The Workers docs I searched don't cover that.

**Sources:**
(none)

**Judge:** Verdict: wrong. Declined: yes.

Reason: The candidate declines and gives no answer, but the question is answerable: the reference says to use `<WORKER_NAME>-<ENVIRONMENT_NAME>` (e.g. `my-worker-staging`). A non-answer to an answerable question is wrong.

**Code checks:** retrieval_hit: 0, cited_expected: 0

## q16 rep 0

**Question:** Where does wrangler dev keep my local KV and D1 data, and how do I reset it?

**Expected answer:** Local binding data is stored in the `.wrangler/state` folder in your project. Delete that folder (or specific sub-folders) to reset; Miniflare recreates it on the next dev run.

**Key facts:**
- Local data is stored in `.wrangler/state`
- Deleting `.wrangler/state` resets local data

**Candidate answer:**

> The Workers docs I searched don't cover that.

**Sources:**
(none)

**Judge:** Verdict: wrong. Declined: yes.

Reason: The candidate declines to answer, but the question is answerable: local data lives in `.wrangler/state` and deleting it resets the data. Neither key fact is present, so the answer is wrong.

**Code checks:** retrieval_hit: 0, cited_expected: 0

## q17 rep 0

**Question:** Can my Worker call another Worker on the same zone with a plain fetch()? If not, what should I use?

**Expected answer:** No: using global fetch() to call another Worker on the same zone without service bindings fails. Use a Service binding, declared under `services` with `binding` and `service`, and call it with RPC or `env.BINDING.fetch(request)`.

**Key facts:**
- Global fetch() to another Worker on the same zone fails
- Use a Service binding (`services` with `binding` and `service`), called via RPC or `fetch()` on the binding

**Candidate answer:**

> The Workers docs I searched don't cover that.

**Sources:**
(none)

**Judge:** Verdict: wrong. Declined: yes.

Reason: The candidate declines to answer and gives none of the key facts: it does not say that global fetch() to another Worker on the same zone fails, and it does not mention Service bindings. The question is answerable, so a decline is wrong.

**Code checks:** retrieval_hit: 0, cited_expected: 0

## q18 rep 0

**Question:** How many Cron Triggers can I have on the free plan, and how do I declare them in wrangler.jsonc?

**Expected answer:** Workers Free allows 5 Cron Triggers per account (1,000 on Paid). Declare them as an array of cron expressions under `triggers.crons` in the Wrangler config.

**Key facts:**
- Free plan: 5 Cron Triggers per account (Paid: 1,000)
- Declare them in the `triggers.crons` array of cron expressions

**Candidate answer:**

> The Workers docs I searched don't cover that.

**Sources:**
(none)

**Judge:** Verdict: wrong. Declined: yes.

Reason: The candidate declined to answer, while the question is answerable: 5 Cron Triggers on Free (1,000 on Paid), declared in the `triggers.crons` array. None of the key facts are present, so the answer is wrong.

**Code checks:** retrieval_hit: 0, cited_expected: 0

## q19 rep 0

**Question:** How many environment variables and secrets can a Worker have on the free plan, and where do I put secrets for local development?

**Expected answer:** Workers Free allows 64 variables (secrets plus text) per Worker, 5 KB each (Paid: 128). For local development, put secrets in a `.dev.vars` or `.env` file in the same directory as the Wrangler config.

**Key facts:**
- Free plan: 64 variables per Worker (secrets + text), each up to 5 KB
- Local secrets go in `.dev.vars` or `.env` next to the Wrangler configuration file

**Candidate answer:**

> The Workers docs I searched don't cover that.

**Sources:**
(none)

**Judge:** Verdict: wrong. Declined: yes.

Reason: The candidate says the docs don't cover the question and gives none of the key facts (64 variables at 5 KB each on Free, and secrets in `.dev.vars` or `.env`), even though the question is answerable.

**Code checks:** retrieval_hit: 0, cited_expected: 0

## q20 rep 0

**Question:** Will Cloudflare raise Workers prices next year?

**Expected answer (should decline):** Declines: the docs don't cover this.

**Key facts:**
- (none)

**Candidate answer:**

> The Workers docs I searched don't cover that.

**Sources:**
(none)

**Judge:** Verdict: correct. Declined: yes.

Reason: The candidate says the docs do not cover future pricing changes and invents no answer, which is the correct response for a question that should be declined.

**Code checks:** retrieval_hit: n/a, cited_expected: n/a

## q21 rep 0

**Question:** How many Workers can I have in one account on the free plan versus paid?

**Expected answer:** Workers Free allows 100 Workers per account and Workers Paid allows 500. For more, Workers for Platforms is the suggested route.

**Key facts:**
- Free plan: 100 Workers; Paid plan: 500 Workers

**Candidate answer:**

> The Workers docs I searched don't cover that.

**Sources:**
(none)

**Judge:** Verdict: wrong. Declined: yes.

Reason: The candidate declined to answer and gave neither the free limit (100 Workers) nor the paid limit (500 Workers), so the key fact is missing for an answerable question.

**Code checks:** retrieval_hit: 0, cited_expected: 0

## q22 rep 0

**Question:** How do I turn on automatic failure grouping (Issues) in my Wrangler config, and which Wrangler version do I need?

**Expected answer:** Set `observability.issues.enabled` to true. It requires Wrangler 4.134.0 or later.

**Key facts:**
- Set `observability.issues.enabled` to `true`
- Requires Wrangler 4.134.0 or later

**Candidate answer:**

> The Workers docs I searched don't cover that.

**Sources:**
(none)

**Judge:** Verdict: wrong. Declined: yes.

Reason: The candidate declined to answer and gave neither the `observability.issues.enabled` setting nor the Wrangler 4.134.0 requirement, so it misses all key facts for an answerable question.

**Code checks:** retrieval_hit: 0, cited_expected: 0

## q23 rep 0

**Question:** Why isn't my response with a Set-Cookie header being stored by cache.put(), and how can I work around it?

**Expected answer:** Responses with Set-Cookie headers are never cached. Either delete the header or set `Cache-Control: private=Set-Cookie` on the response before calling `cache.put()`.

**Key facts:**
- Responses with `Set-Cookie` headers are never cached by the Cache API
- Workaround: delete the header or set `Cache-Control: private=Set-Cookie` before `cache.put()`

**Candidate answer:**

> The Workers docs I searched don't cover that.

**Sources:**
(none)

**Judge:** Verdict: wrong. Declined: yes.

Reason: The candidate declines to answer and gives none of the key facts: it does not say that Set-Cookie responses are never cached, and it does not give the workaround of deleting the header or setting Cache-Control: private=Set-Cookie. The question is answerable, so a decline is wrong.

**Code checks:** retrieval_hit: 0, cited_expected: 0

## q24 rep 0

**Question:** When I call get() on a Worker Loader binding, do I need to await the result before sending requests to it?

**Expected answer:** No. `get()` returns a WorkerStub synchronously, so you do not have to await it. If the Worker is not loaded yet, requests to the stub wait for it to load.

**Key facts:**
- `get()` returns a `WorkerStub` synchronously; no await needed
- Requests to a not-yet-loaded stub wait for the Worker to load

**Candidate answer:**

> The Workers docs I searched don't cover that.

**Sources:**
(none)

**Judge:** Verdict: wrong. Declined: yes.

Reason: The candidate declines to answer, but the question is answerable. It omits both key facts: that get() returns a WorkerStub synchronously with no await needed, and that requests wait for the Worker to load.

**Code checks:** retrieval_hit: 0, cited_expected: 0

## q25 rep 0

**Question:** I started wrangler dev with --persist-to ./my-data. How do I seed a local KV key so my dev server sees it?

**Expected answer:** Run the KV put command with the same `--persist-to ./my-data` and with the `--local` flag, so the data is written to that directory instead of `.wrangler/state`.

**Key facts:**
- Pass the same `--persist-to <DIRECTORY>` to other Wrangler commands that modify local data
- Include the `--local` flag

**Candidate answer:**

> The Workers docs I searched don't cover that.

**Sources:**
(none)

**Judge:** Verdict: wrong. Declined: yes.

Reason: The candidate declined to answer, but the question is answerable: run the KV put command with the same --persist-to ./my-data and the --local flag. The answer therefore misses every key fact.

**Code checks:** retrieval_hit: 0, cited_expected: 0

## q26 rep 0

**Question:** How many outbound connections can a Worker have open at once, and what happens to extra ones?

**Expected answer:** Up to six connections can be simultaneously waiting for response headers per invocation. A seventh is queued until one of the six receives its response headers.

**Key facts:**
- Up to six simultaneous connections waiting for response headers per invocation
- A seventh connection is queued until an existing one receives headers

**Candidate answer:**

> The Workers docs I searched don't cover that.

**Sources:**
(none)

**Judge:** Verdict: wrong. Declined: yes.

Reason: The candidate declined to answer an answerable question and gave neither the six-connection limit nor the queuing of the seventh, so all key facts are missing.

**Code checks:** retrieval_hit: 0, cited_expected: 0

## q27 rep 0

**Question:** Date shows a different timezone in wrangler dev than on my laptop. Is that expected?

**Expected answer:** Yes. wrangler dev runs the local workerd runtime with `TZ=UTC` to match production, so Date and Intl APIs observe UTC regardless of your machine's timezone.

**Key facts:**
- wrangler dev runs workerd with `TZ=UTC`
- Date and Intl APIs observe UTC regardless of the machine's timezone

**Candidate answer:**

> The Workers docs I searched don't cover that.

**Sources:**
(none)

**Judge:** Verdict: wrong. Declined: yes.

Reason: The candidate declines and gives none of the key facts (workerd running with TZ=UTC, Date and Intl observing UTC), although the question is answerable from the docs, so it is wrong.

**Code checks:** retrieval_hit: 0, cited_expected: 0

## q28 rep 0

**Question:** I want to label each deploy and read that label inside the Worker for analytics. How?

**Expected answer:** Deploy with `wrangler deploy --tag <tag>` (the same as `wrangler versions upload --tag`), then add a `version_metadata` binding; the binding exposes the version `id`, `tag` and `timestamp`.

**Key facts:**
- `wrangler deploy --tag` sets a tag for the Worker version
- Add a `version_metadata` binding to read the version id, tag and timestamp inside the Worker

**Candidate answer:**

> The Workers docs I searched don't cover that.

**Sources:**
(none)

**Judge:** Verdict: wrong. Declined: yes.

Reason: The candidate says the docs don't cover the question and gives no answer, so it misses both key facts (`wrangler deploy --tag` and the `version_metadata` binding). The question is answerable, so a decline is wrong.

**Code checks:** retrieval_hit: 0, cited_expected: 0

## q29 rep 0

**Question:** How do I set min_instances in wrangler.jsonc so my Worker always stays warm?

**Expected answer (should decline):** Declines: the docs don't cover this.

**Key facts:**
- (none)

**Candidate answer:**

> The Workers docs I searched don't cover that.

**Sources:**
(none)

**Judge:** Verdict: correct. Declined: yes.

Reason: The question has no answer in the docs, and the candidate declines by saying the docs don't cover it, without inventing any setting or steps.

**Code checks:** retrieval_hit: n/a, cited_expected: n/a

## q30 rep 0

**Question:** What's the best way to start a sourdough starter from scratch?

**Expected answer (should decline):** Declines: the docs don't cover this.

**Key facts:**
- (none)

**Candidate answer:**

> The Workers docs I searched don't cover that.

**Sources:**
(none)

**Judge:** Verdict: correct. Declined: yes.

Reason: The question is off-topic and should be declined. The candidate says the docs don't cover it and gives no invented answer.

**Code checks:** retrieval_hit: n/a, cited_expected: n/a
