# Review: haiku-k8

Model: claude-haiku-5-5
Cases: 30, rows: 60
correct 89%, correct_strict 83%, retrieval_hit 96%, cited_expected 90%, declined_ok 100%

## q01 rep 0

**Question:** How much CPU time does a Worker get per request on the free plan?

**Expected answer:** On the Workers Free plan a Worker gets 10 ms of CPU time per HTTP request. The Paid plan allows up to 5 minutes (default 30 seconds).

**Key facts:**
- Free plan: 10 ms CPU time per HTTP request

**Candidate answer:**

> On the Workers Free plan, the CPU time limit is 10 ms per request. The limits table shows CPU time per HTTP request | 10 ms for Workers Free. The account plan limits table likewise lists CPU time | 10 ms for the free plan.
>
> Note that Waiting on network requests (such as `fetch()` calls, KV reads, or database queries) does **not** count toward CPU time.

**Sources:**
1. Limits › CPU time - https://developers.cloudflare.com/workers/platform/limits/#cpu-time
2. Limits › Account plan limits - https://developers.cloudflare.com/workers/platform/limits/#account-plan-limits

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states the Free plan gets 10 ms of CPU time per request, matching the key fact. The extra note that waiting on network I/O does not count toward CPU time is accurate and does not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q01 rep 1

**Question:** How much CPU time does a Worker get per request on the free plan?

**Expected answer:** On the Workers Free plan a Worker gets 10 ms of CPU time per HTTP request. The Paid plan allows up to 5 minutes (default 30 seconds).

**Key facts:**
- Free plan: 10 ms CPU time per HTTP request

**Candidate answer:**

> On the Workers Free plan, the limit is 10 ms of CPU time per HTTP request. CPU time per HTTP request: Workers Free 10 ms, Workers Paid 5 min (default: 30 seconds). The same table lists CPU time per Cron Trigger as 10 ms on the free plan.
>
> For context, the average Worker uses approximately 2.2 ms per request. If your Worker starts hitting the limit consistently, its execution will be terminated according to the limit configured.

**Sources:**
1. Limits › CPU time - https://developers.cloudflare.com/workers/platform/limits/#cpu-time

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states the free plan gets 10 ms of CPU time per HTTP request, matching the key fact and the reference. The extra details (paid plan limits, Cron Trigger limit, average usage) do not contradict the reference and are not clearly invented.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q02 rep 0

**Question:** How do I disable a Cron Trigger from my Wrangler config without deleting the whole triggers block?

**Expected answer:** Set the crons array to empty: `crons = []` under `triggers`. Commenting out the `crons` key does not disable the Cron Trigger.

**Key facts:**
- Set `crons = []` (an empty array) in the triggers config to disable the Cron Trigger
- Commenting out the `crons` key does not disable it

**Candidate answer:**

> The docs describe removing all Cron Triggers, not disabling one. To remove them, set the `crons` array to empty, which keeps the `triggers` block in place: If the `crons` property is an empty array then all the Cron Triggers are removed.
>
> ```jsonc
> {
> 	"triggers": {
> 		// Remove all cron triggers:
> 		"crons": []
> 	}
> }
> ```
>
> When deploying a Worker with Wrangler any previous Cron Triggers are replaced with those specified in the `triggers` array.
>
> The docs I searched don't cover disabling a single Cron Trigger while keeping others. To keep some schedules, you would need to list only the ones you want in the `crons` array.

**Sources:**
1. Cron Triggers › Remove a Cron Trigger › Via the dashboard › Via the [Wrangler configuration file](/workers/wrangler/configuration/) - https://developers.cloudflare.com/workers/configuration/cron-triggers/#via-the-wrangler-configuration-fileworkerswranglerconfiguration-1

**Judge:** Verdict: partial. Declined: no.

Reason: The candidate correctly says to set `crons` to an empty array while keeping the `triggers` block, which matches the first key fact. It never says that commenting out the `crons` key does not disable the trigger, so the second key fact is missing. Nothing it states contradicts the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q02 rep 1

**Question:** How do I disable a Cron Trigger from my Wrangler config without deleting the whole triggers block?

**Expected answer:** Set the crons array to empty: `crons = []` under `triggers`. Commenting out the `crons` key does not disable the Cron Trigger.

**Key facts:**
- Set `crons = []` (an empty array) in the triggers config to disable the Cron Trigger
- Commenting out the `crons` key does not disable it

**Candidate answer:**

> The docs don't describe disabling a single Cron Trigger. They do show a way to remove all of them while keeping the `triggers` block. If the `crons` property is an empty array then all the Cron Triggers are removed. You can do this with:
>
> ```jsonc
> {
> 	"triggers": {
> 		// Remove all cron triggers:
> 		"crons": []
> 	}
> }
> ```
>
> If a Worker is managed with Wrangler, Cron Triggers should be exclusively managed through the Wrangler configuration file. Also, if the `triggers` or `crons` property are `undefined` then the currently deploy Cron Triggers are left in-place. So leaving out `crons` won't remove anything.

**Sources:**
1. Cron Triggers › Remove a Cron Trigger › Via the dashboard › Via the [Wrangler configuration file](/workers/wrangler/configuration/) - https://developers.cloudflare.com/workers/configuration/cron-triggers/#via-the-wrangler-configuration-fileworkerswranglerconfiguration-1

**Judge:** Verdict: correct. Declined: no.

Reason: The answer says to set `crons` to an empty array under `triggers`, and it states that leaving `crons` undefined keeps the deployed triggers in place, which matches the fact that commenting out the key does not disable it. Nothing contradicts the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q03 rep 0

**Question:** If I use ctx.waitUntil() for background work, how long can it keep running after the response is sent?

**Expected answer:** For HTTP-triggered Workers, waitUntil can extend execution for up to 30 seconds after the response is sent or the client disconnects. The limit is shared across all waitUntil calls in the request, and unfinished promises are cancelled.

**Key facts:**
- waitUntil() can extend execution up to 30 seconds after the response is sent or the client disconnects
- The 30 second limit is shared across all waitUntil() calls in the request; unsettled promises are cancelled

**Candidate answer:**

> For HTTP-triggered Workers, `ctx.waitUntil()` can extend execution for up to 30 seconds after the response is sent or the client disconnects. Some details to keep in mind:
>
> - This time limit is shared across all `waitUntil()` calls within the same request.
> - If any Promises have not settled after 30 seconds, they are canceled.
> - This is not a limit on the total wall time of an HTTP request.
>
> If the work might not finish in 30 seconds, the docs suggest sending messages to a [Queue](/queues/) and processing them in a separate consumer Worker.

**Sources:**
1. Context (ctx) › `waitUntil` - https://developers.cloudflare.com/workers/runtime-apis/context/#waituntil

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states the 30-second limit after the response is sent or the client disconnects, that it is shared across all waitUntil() calls, and that unsettled promises are cancelled. This matches both key facts, and the extra notes about Queues and wall time do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q03 rep 1

**Question:** If I use ctx.waitUntil() for background work, how long can it keep running after the response is sent?

**Expected answer:** For HTTP-triggered Workers, waitUntil can extend execution for up to 30 seconds after the response is sent or the client disconnects. The limit is shared across all waitUntil calls in the request, and unfinished promises are cancelled.

**Key facts:**
- waitUntil() can extend execution up to 30 seconds after the response is sent or the client disconnects
- The 30 second limit is shared across all waitUntil() calls in the request; unsettled promises are cancelled

**Candidate answer:**

> For HTTP-triggered Workers, `ctx.waitUntil()` can extend execution for up to 30 seconds after the response is sent or the client disconnects. This time limit is shared across all `waitUntil()` calls within the same request. If any Promises have not settled after 30 seconds, they are canceled.
>
> Note that this is not a limit on the total wall time of an HTTP request.
>
> If the work can't finish within that window, send messages to a [Queue](/queues/) and process them in a separate consumer Worker.

**Sources:**
1. Context (ctx) › `waitUntil` - https://developers.cloudflare.com/workers/runtime-apis/context/#waituntil

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states the 30-second limit after the response is sent or the client disconnects, that it is shared across all waitUntil calls, and that unsettled promises are canceled. The extra notes about wall time and Queues do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q04 rep 0

**Question:** What values can I use for the period in a Rate Limiting binding's simple config?

**Expected answer:** `simple.period` is the window length in seconds and must be either 10 or 60.

**Key facts:**
- `simple.period` must be either 10 or 60 (seconds)

**Candidate answer:**

> The `simple.period` setting must be either 10 or 60 seconds. The duration of the rate limit window, in seconds. Must be either `10` or `60`.

**Sources:**
1. Rate Limiting › Configuration - https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/#configuration

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that simple.period must be either 10 or 60 seconds, which matches the key fact and the reference answer with no contradictions.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q04 rep 1

**Question:** What values can I use for the period in a Rate Limiting binding's simple config?

**Expected answer:** `simple.period` is the window length in seconds and must be either 10 or 60.

**Key facts:**
- `simple.period` must be either 10 or 60 (seconds)

**Candidate answer:**

> The period in a rate limiting binding's `simple` config must be either `10` or `60`, in seconds. The `simple.period` setting is a `number` that defines the duration of the rate limit window, in seconds. Must be either `10` or `60`.

**Sources:**
1. Rate Limiting › Configuration - https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/#configuration

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that the period must be either 10 or 60 seconds, which matches the key fact and the reference answer without contradiction.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q05 rep 0

**Question:** How can I trigger my scheduled() handler locally while running wrangler dev?

**Expected answer:** Start wrangler dev with the `--test-scheduled` flag, then send an HTTP request to the `/cdn-cgi/local/scheduled` route. Pass a `cron` query parameter to simulate a particular cron pattern.

**Key facts:**
- Run `wrangler dev --test-scheduled`
- Request the `/cdn-cgi/local/scheduled` route to trigger the scheduled event (optionally with a `cron` query parameter)

**Candidate answer:**

> You can trigger your `scheduled()` handler locally in two ways.
>
> **Option 1: HTTP request with `--test-scheduled`**
> - Cron Triggers can be tested using Wrangler by passing in the `--test-scheduled` flag to `wrangler dev`. Run `npx wrangler dev --test-scheduled`.
> - This will expose a `/cdn-cgi/local/scheduled` route which can be used to test using a HTTP request. For example: `curl "http://localhost:8787/cdn-cgi/local/scheduled"`.
> - To return the structured scheduled handler result as JSON, pass `?format=json`.
> - To simulate different cron patterns, a `cron` query parameter can be passed in.
>
> **Option 2: Local Explorer**
> - Local Explorer can send one-off invocations to the `scheduled()` handler for your Worker. It supports both configured Cron Triggers and ad hoc expressions.
> - Cron Trigger testing requires Wrangler 4.139.0 or later, or Cloudflare Vite plugin 1.60.0 or later.
> - Your Worker must export a `scheduled()` handler.

**Sources:**
1. Setting Cron Triggers › Test Cron Triggers using Wrangler - https://developers.cloudflare.com/workers/examples/cron-trigger/#test-cron-triggers-using-wrangler
2. Cron Triggers › Test Cron Triggers locally › Use an HTTP request › Use the scheduled route - https://developers.cloudflare.com/workers/configuration/cron-triggers/#use-the-scheduled-route
3. Local Explorer › Test Cron Triggers - https://developers.cloudflare.com/workers/local-development/local-explorer/#test-cron-triggers

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate covers both key facts: running `wrangler dev --test-scheduled` and requesting `/cdn-cgi/local/scheduled`, with the optional `cron` query parameter. The extra details (the `format=json` parameter and Local Explorer) do not contradict the reference and are not clearly invented.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q05 rep 1

**Question:** How can I trigger my scheduled() handler locally while running wrangler dev?

**Expected answer:** Start wrangler dev with the `--test-scheduled` flag, then send an HTTP request to the `/cdn-cgi/local/scheduled` route. Pass a `cron` query parameter to simulate a particular cron pattern.

**Key facts:**
- Run `wrangler dev --test-scheduled`
- Request the `/cdn-cgi/local/scheduled` route to trigger the scheduled event (optionally with a `cron` query parameter)

**Candidate answer:**

> You can trigger your `scheduled()` handler locally in two ways.
>
> **Option 1: HTTP request with `--test-scheduled`**
> - Cron Triggers can be tested using Wrangler by passing in the `--test-scheduled` flag to `wrangler dev`. This will expose a `/cdn-cgi/local/scheduled` route which can be used to test using a HTTP request.
> - Start the server with `npx wrangler dev --test-scheduled`, then send a request such as `curl "http://localhost:8787/cdn-cgi/local/scheduled"`. By default, the endpoint returns the scheduled handler outcome as text. To return the structured scheduled handler result as JSON, pass `?format=json`.
> - To simulate different cron patterns, a `cron` query parameter can be passed in. For example: `curl "http://localhost:8787/cdn-cgi/local/scheduled?cron=*+*+*+*+*"`.
>
> **Option 2: Local Explorer**
> - Local Explorer can send one-off invocations to the `scheduled()` handler for your Worker. Cron Trigger testing requires Wrangler 4.139.0 or later, or Cloudflare Vite plugin 1.60.0 or later.
> - To test a configured cron, define at least one Cron Trigger for the active environment. Ad hoc expressions do not require configuration.
> - Full invocation logs are available in the development session that owns the Worker. That session must have **Observability** turned on.

**Sources:**
1. Setting Cron Triggers › Test Cron Triggers using Wrangler - https://developers.cloudflare.com/workers/examples/cron-trigger/#test-cron-triggers-using-wrangler
2. Cron Triggers › Test Cron Triggers locally › Use an HTTP request › Use the scheduled route - https://developers.cloudflare.com/workers/configuration/cron-triggers/#use-the-scheduled-route
3. Local Explorer › Test Cron Triggers - https://developers.cloudflare.com/workers/local-development/local-explorer/#test-cron-triggers

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states both key facts: running `wrangler dev --test-scheduled` and requesting the `/cdn-cgi/local/scheduled` route, with the optional `cron` query parameter. The extra details (`?format=json`, Local Explorer) do not contradict the reference.


**Code checks:** retrieval_hit: 1, cited_expected: 1

## q06 rep 0

**Question:** Can I raise my Worker's CPU time limit above the default, and which config key sets it?

**Expected answer:** Yes, on the Workers Paid plan. Set `limits.cpu_ms` in your Wrangler config; the default is 30,000 ms (30 seconds) and the maximum is 300,000 ms (5 minutes).

**Key facts:**
- Set `limits.cpu_ms` in the Wrangler configuration
- Default is 30000 ms (30 seconds); maximum is 300000 ms (5 minutes); Paid plan only

**Candidate answer:**

> Yes, on the Workers Paid plan you can raise it. On the Workers Paid plan, you can increase the maximum CPU time from the default 30 seconds to 5 minutes (300,000 ms). The maximum is 300,000 milliseconds (5 minutes).
>
> The config key is `cpu_ms` under `limits`:
>
> ```jsonc
> {
> 	"limits": {
> 		"cpu_ms": 300000, // default is 30000 (30 seconds)
> 	},
> }
> ```
>
> `cpu_ms` - The maximum CPU time allowed per invocation, in milliseconds. You can also change it in the dashboard: go to **Workers & Pages** > select your Worker > **Settings** > adjust the CPU time limit.

**Sources:**
1. Limits › CPU time › Increasing the CPU time limit - https://developers.cloudflare.com/workers/platform/limits/#increasing-the-cpu-time-limit
2. Configuration › Limits - https://developers.cloudflare.com/workers/wrangler/configuration/#limits

**Judge:** Verdict: correct. Declined: no.

Reason: The answer covers all key facts: `limits.cpu_ms`, default 30,000 ms, maximum 300,000 ms (5 minutes), and Paid plan only. The dashboard mention is extra detail that does not contradict the reference, though it is unsupported by it, and it is not clearly invented.}

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q06 rep 1

**Question:** Can I raise my Worker's CPU time limit above the default, and which config key sets it?

**Expected answer:** Yes, on the Workers Paid plan. Set `limits.cpu_ms` in your Wrangler config; the default is 30,000 ms (30 seconds) and the maximum is 300,000 ms (5 minutes).

**Key facts:**
- Set `limits.cpu_ms` in the Wrangler configuration
- Default is 30000 ms (30 seconds); maximum is 300000 ms (5 minutes); Paid plan only

**Candidate answer:**

> Yes, on the Workers Paid plan you can raise it. On the Workers Paid plan, you can increase the maximum CPU time from the default 30 seconds to 5 minutes (300,000 ms). The maximum is 300,000 milliseconds (5 minutes).
>
> The config key is `cpu_ms` under `limits`:
>
> ```jsonc
> {
> 	"limits": {
> 		"cpu_ms": 300000, // default is 30000 (30 seconds)
> 	},
> }
> ```
>
> `cpu_ms` is the maximum CPU time allowed per invocation, in milliseconds. You can also change it in the dashboard: go to **Workers & Pages** > select your Worker > **Settings** > adjust the CPU time limit.

**Sources:**
1. Limits › CPU time › Increasing the CPU time limit - https://developers.cloudflare.com/workers/platform/limits/#increasing-the-cpu-time-limit
2. Configuration › Limits - https://developers.cloudflare.com/workers/wrangler/configuration/#limits

**Judge:** Verdict: wrong. Declined: no.

Reason: The answer matches all key facts (`limits.cpu_ms`, default 30,000 ms, maximum 300,000 ms, Paid plan). However, it also claims the limit can be changed in the dashboard under Workers & Pages > Settings. The reference does not support this, so it looks invented.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q07 rep 0

**Question:** I added a routes entry to my wrangler.jsonc and my workers.dev URL stopped working. Why, and how do I keep it?

**Expected answer:** `workers_dev` defaults to true when the config has no `route` or `routes`, and to false otherwise. To keep the workers.dev URL alongside routes, set `workers_dev` to true.

**Key facts:**
- `workers_dev` defaults to false when `route` or `routes` is configured (true when neither is)
- Set `workers_dev` to true to keep the workers.dev URL alongside routes

**Candidate answer:**

> Your `workers.dev` URL likely stopped working because Wrangler inferred that you wanted it off. If you do not specify `workers_dev = false` but add a `routes` component to your Wrangler configuration file, the value of `workers_dev` will be inferred as `false` on the next deploy.
>
> To keep it, set `workers_dev` explicitly in `wrangler.jsonc` rather than leaving it unset, then redeploy. The docs don't spell out this exact setting for keeping the URL on, but they say that when the key is omitted, Wrangler does not change an existing setting, and that the workers.dev setting is controlled by the `workers_dev` key. So an explicit `workers_dev: true` should prevent the inference.
>
> Also note that if you disable your `workers.dev` route in the Cloudflare dashboard but do not update your Worker's Wrangler file with `workers_dev = false`, the `workers.dev` route will be re-enabled the next time you deploy your Worker with Wrangler. Keep your config file and dashboard settings consistent.

**Sources:**
1. workers.dev › Disabling `workers.dev` › Disabling `workers.dev` in the Wrangler configuration file - https://developers.cloudflare.com/workers/configuration/routing/workers-dev/#disabling-workersdev-in-the-wrangler-configuration-file
2. Configuration › Inheritable keys - https://developers.cloudflare.com/workers/wrangler/configuration/#inheritable-keys

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate explains that adding `routes` makes `workers_dev` infer to false, and says to set `workers_dev: true` explicitly to keep the URL. This matches both key facts. Its hedging and one muddled claim about omitted keys do not contradict the reference answer.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q07 rep 1

**Question:** I added a routes entry to my wrangler.jsonc and my workers.dev URL stopped working. Why, and how do I keep it?

**Expected answer:** `workers_dev` defaults to true when the config has no `route` or `routes`, and to false otherwise. To keep the workers.dev URL alongside routes, set `workers_dev` to true.

**Key facts:**
- `workers_dev` defaults to false when `route` or `routes` is configured (true when neither is)
- Set `workers_dev` to true to keep the workers.dev URL alongside routes

**Candidate answer:**

> Adding a `routes` entry changed the default. The docs say that if you do not specify `workers_dev = false` but add a [`routes` component](/workers/wrangler/configuration/#routes) to your [Wrangler configuration file](/workers/wrangler/configuration/), the value of `workers_dev` will be inferred as `false` on the next deploy. So your last deploy likely disabled the `workers.dev` route.
>
> To keep it, set `workers_dev` explicitly in your `wrangler.jsonc` and redeploy:
>
> ```jsonc
> {
>   "workers_dev": true
> }
> ```
>
> The docs I searched show `workers_dev: false` as the way to disable the route, but they don't include an explicit `true` example, so this is the inverse of that documented setting rather than a stated recipe.
>
> Also, if you disable your `workers.dev` route in the Cloudflare dashboard but do not update your Worker's Wrangler file with `workers_dev = false`, the `workers.dev` route will be re-enabled the next time you deploy your Worker with Wrangler. So keep the setting in your config file so it stays consistent with what you want.

**Sources:**
1. workers.dev › Disabling `workers.dev` › Disabling `workers.dev` in the Wrangler configuration file - https://developers.cloudflare.com/workers/configuration/routing/workers-dev/#disabling-workersdev-in-the-wrangler-configuration-file

**Judge:** Verdict: correct. Declined: no.

Reason: The answer says that adding `routes` makes `workers_dev` infer to false, and that setting `workers_dev` to true keeps the workers.dev URL. This matches both key facts, and the hedge about the missing `true` example does not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 0

## q08 rep 0

**Question:** Why does performance.now() return 0 when I time a CPU-heavy loop in my deployed Worker?

**Expected answer:** Deployed Workers freeze timers as a Spectre mitigation: performance.now() and Date.now() only advance after I/O (such as a fetch) occurs. In local development timers do advance without I/O.

**Key facts:**
- Timer APIs like performance.now() and Date.now() only advance after I/O occurs in deployed Workers
- This is a security measure against Spectre attacks

**Candidate answer:**

> In a deployed Worker, timers only advance after I/O. When Workers are deployed to Cloudflare, as a security measure to mitigate against Spectre attacks, APIs that return timers, including performance.now() and Date.now(), only advance or increment after I/O occurs. Your loop has no I/O, so the timer doesn't move. The docs give this exact example: const start = performance.now(); for (let i = 0; i < 1e6; i++) { // do expensive work } const end = performance.now(); const timing = end - start; // 0
>
> This is intentional. `Date.now()` returns the time of the last I/O. It does not advance during code execution. Without this, an attacker could measure execution time to carry out a Spectre-style attack. This means that some spans will return a length of `0 ms` even when the operation took longer.
>
> To measure CPU-heavy code, you have a few options:
>
> - **Run locally with Wrangler:** In local development, however, timers will increment regardless of whether I/O happens or not. Wrangler uses the open-source Workers runtime, workerd — the same runtime that your Worker runs in when deployed to Cloudflare.
> - **Use Profiling in production:** If instead you need to measure the CPU time of a Worker that is already deployed to Cloudflare, use Profiling in production to capture a CPU profile of a deployed Worker or Durable Object, rather than relying on the timer APIs described above.

**Sources:**
1. Performance and timers › Background › `performance.now()` - https://developers.cloudflare.com/workers/runtime-apis/performance/#performancenow
2. Security model › Freezing a Spectre attack › Step 1: Disallow timers and multi-threading - https://developers.cloudflare.com/workers/reference/security-model/#step-1-disallow-timers-and-multi-threading
3. Known limitations › Non-I/O operations may report time of 0 ms - https://developers.cloudflare.com/workers/observability/traces/known-limitations/#non-io-operations-may-report-time-of-0-ms
4. Performance and timers › Background › `performance.now()` - https://developers.cloudflare.com/workers/runtime-apis/performance/#performancenow

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that timers like performance.now() and Date.now() only advance after I/O in deployed Workers, as a Spectre mitigation, and notes that local development timers do advance. This covers both key facts and matches the reference without contradiction.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q08 rep 1

**Question:** Why does performance.now() return 0 when I time a CPU-heavy loop in my deployed Worker?

**Expected answer:** Deployed Workers freeze timers as a Spectre mitigation: performance.now() and Date.now() only advance after I/O (such as a fetch) occurs. In local development timers do advance without I/O.

**Key facts:**
- Timer APIs like performance.now() and Date.now() only advance after I/O occurs in deployed Workers
- This is a security measure against Spectre attacks

**Candidate answer:**

> Because Workers deployed to Cloudflare freeze timers as a Spectre mitigation. APIs that return timers, including performance.now() and Date.now(), only advance or increment after I/O occurs. A loop with no I/O therefore shows no elapsed time. Time is frozen — start will have the exact same value as end.
>
> More specifically, Workers intentionally reduces the precision of performance.now() such that it returns the time of the last I/O and does not advance during code execution. This is a known limitation: some spans will return a length of 0 ms even when the operation took longer.
>
> To measure your CPU-heavy code:
>
> - **Run it locally** with Wrangler: In local development, however, timers will increment regardless of whether I/O happens or not. Wrangler uses the open-source Workers runtime, workerd — the same runtime that your Worker runs in when deployed to Cloudflare.
> - **Profile the deployed Worker:** use Profiling in production to capture a CPU profile of a deployed Worker or Durable Object, rather than relying on the timer APIs described above.

**Sources:**
1. Performance and timers › Background › `performance.now()` - https://developers.cloudflare.com/workers/runtime-apis/performance/#performancenow
2. Web standards › Web standards and global APIs › `performance.timeOrigin` and `performance.now()` - https://developers.cloudflare.com/workers/runtime-apis/web-standards/#performancetimeorigin-and-performancenow
3. Known limitations › Non-I/O operations may report time of 0 ms - https://developers.cloudflare.com/workers/observability/traces/known-limitations/#non-io-operations-may-report-time-of-0-ms
4. Performance and timers › Background › `performance.now()` - https://developers.cloudflare.com/workers/runtime-apis/performance/#performancenow

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that deployed Workers freeze timers as a Spectre mitigation and that performance.now() and Date.now() only advance after I/O, matching both key facts. The extra advice about running locally and profiling does not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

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

Reason: The question has no answer in the docs, and the candidate says the docs don't cover it without inventing any pricing figure, which matches the reference decline.

**Code checks:** retrieval_hit: n/a, cited_expected: n/a

## q09 rep 1

**Question:** How much does AWS Lambda charge per GB-second of compute?

**Expected answer (should decline):** Declines: the docs don't cover this.

**Key facts:**
- (none)

**Candidate answer:**

> The Workers docs I searched don't cover that.

**Sources:**
(none)

**Judge:** Verdict: correct. Declined: yes.

Reason: The question is unanswerable from the Cloudflare Workers docs, and the candidate declines by saying the docs don't cover it, without inventing any pricing figure.

**Code checks:** retrieval_hit: n/a, cited_expected: n/a

## q10 rep 0

**Question:** How do I make my Worker present a client certificate when it calls a backend that requires mTLS?

**Expected answer:** Upload the certificate with `wrangler mtls-certificate upload`, then add an `mtls_certificates` binding (with `binding` and `certificate_id`) to your Wrangler config. Calling `env.<BINDING>.fetch()` then presents the certificate. This does not work for requests to a service proxied by Cloudflare, which return a 520 error.

**Key facts:**
- Add an `mtls_certificates` entry with `binding` and `certificate_id` to the Wrangler config
- Call `fetch()` on the binding to present the client certificate
- Does not work for requests to a service proxied by Cloudflare (returns a 520 error)

**Candidate answer:**

> To have your Worker present a client certificate to a backend that requires mTLS, you upload the certificate, bind it to your Worker, and call the binding's `fetch()` method.
>
> 1. **Upload the certificate and key.** Run `npx wrangler mtls-certificate upload --cert cert.pem --key key.pem --name my-origin-cert`. Note that the certificate and private keys must be in separate (typically `.pem`) files when uploading. The upload requires the SSL and Certificates Edit API token scope. If you are using the OAuth flow triggered by `wrangler login`, the correct scope is set automatically.
>
> 2. **Add a binding in your Wrangler config.** Assign the certificate ID to `mtls_certificates`, for example `"binding": "MY_CERT"` with the `certificate_id` shown after upload. Wrangler displays this via the `mtls-certificate upload` and `mtls-certificate list` commands.
>
> 3. **Call the backend through the binding.** Adding an mTLS certificate binding includes a variable in the Worker's environment on which the `fetch()` method is available. This `fetch()` method uses the standard Fetch API and has the exact same signature as the global `fetch`, but always presents the client certificate when establishing the TLS connection. So you call `env.MY_CERT.fetch(...)` instead of the global `fetch`.
>
> **Limitation:** Currently, mTLS for Workers cannot be used for requests made to a service that is a proxied zone on Cloudflare. If your Worker presents a client certificate to a service proxied by Cloudflare, Cloudflare will return a `520` error.

**Sources:**
1. Certificates › `mtls-certificate` - https://developers.cloudflare.com/workers/wrangler/commands/certificates/#mtls-certificate
2. mTLS - https://developers.cloudflare.com/workers/runtime-apis/bindings/mTLS/
3. Configuration › Bindings › mTLS Certificates - https://developers.cloudflare.com/workers/wrangler/configuration/#mtls-certificates
4. mTLS - https://developers.cloudflare.com/workers/runtime-apis/bindings/mTLS/

**Judge:** Verdict: correct. Declined: no.

Reason: The answer covers all key facts: the `mtls_certificates` binding with `binding` and `certificate_id`, calling `env.<BINDING>.fetch()` to present the certificate, and the limitation that proxied Cloudflare services return a 520 error. Nothing contradicts the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q10 rep 1

**Question:** How do I make my Worker present a client certificate when it calls a backend that requires mTLS?

**Expected answer:** Upload the certificate with `wrangler mtls-certificate upload`, then add an `mtls_certificates` binding (with `binding` and `certificate_id`) to your Wrangler config. Calling `env.<BINDING>.fetch()` then presents the certificate. This does not work for requests to a service proxied by Cloudflare, which return a 520 error.

**Key facts:**
- Add an `mtls_certificates` entry with `binding` and `certificate_id` to the Wrangler config
- Call `fetch()` on the binding to present the client certificate
- Does not work for requests to a service proxied by Cloudflare (returns a 520 error)

**Candidate answer:**

> To have your Worker present a client certificate, you upload the certificate, bind it to your Worker, and call `fetch()` through the binding.
>
> 1. **Upload the certificate.** npx wrangler mtls-certificate upload --cert cert.pem --key key.pem --name my-origin-cert Note that the certificate and private keys must be in separate (typically `.pem`) files when uploading. The upload requires the SSL and Certificates Edit API token scope, which is set automatically if you use the OAuth flow triggered by `wrangler login`.
>
> 2. **Add a binding in your Wrangler config.** To create a binding to an mTLS certificate for your Worker, assign an array of objects with the following shape to the `mtls_certificates` key. For example:
>
> ```jsonc
> {
> 	"mtls_certificates": [
> 		{
> 			"binding": "MY_CERT",
> 			"certificate_id": "<CERTIFICATE_ID>"
> 		}
> 	]
> }
> ```
>
> Certificate IDs are displayed after uploading, and can also be viewed with the command `wrangler mtls-certificate list`.
>
> 3. **Call the backend through the binding.** Adding an mTLS certificate binding includes a variable in the Worker's environment on which the `fetch()` method is available. This `fetch()` method uses the standard Fetch API and has the exact same signature as the global `fetch`, but always presents the client certificate when establishing the TLS connection.
>
> **Limitation:** Currently, mTLS for Workers cannot be used for requests made to a service that is a proxied zone on Cloudflare. If your Worker presents a client certificate to a service proxied by Cloudflare, Cloudflare will return a `520` error.

**Sources:**
1. Certificates › `mtls-certificate` - https://developers.cloudflare.com/workers/wrangler/commands/certificates/#mtls-certificate
2. mTLS - https://developers.cloudflare.com/workers/runtime-apis/bindings/mTLS/
3. Configuration › Bindings › mTLS Certificates - https://developers.cloudflare.com/workers/wrangler/configuration/#mtls-certificates
4. mTLS - https://developers.cloudflare.com/workers/runtime-apis/bindings/mTLS/

**Judge:** Verdict: correct. Declined: no.

Reason: The answer covers all key facts: the `mtls_certificates` binding with `binding` and `certificate_id`, calling `fetch()` on the binding to present the certificate, and the limitation that Cloudflare-proxied services return a 520 error. It contradicts nothing in the reference, and the extra upload details are consistent with it.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q11 rep 0

**Question:** I have both a .dev.vars and a .env file next to my Wrangler config. Which does wrangler dev read?

**Expected answer:** Wrangler uses one or the other, not both. When it selects a `.dev.vars` file, it skips `.env` loading entirely.

**Key facts:**
- Choose either `.dev.vars` or `.env`, not both
- When `.dev.vars` is selected, `.env` loading is skipped

**Candidate answer:**

> The docs imply that `wrangler dev` will read your `.dev.vars` file and skip `.env`, but they don't explicitly state the rule for when both files exist. Choose to use either `.dev.vars` or `.env` but not both. When Wrangler selects a `.dev.vars` (or `.dev.vars.<environment-name>`) file, it skips `.env` loading and does not read from `process.env`.
>
> The docs recommend keeping only one file. To avoid ambiguity, you could remove one of them or keep the values you need in `.dev.vars`. Also note that if a `.dev.vars` file is selected, shell values in `process.env` do not fill in missing keys; either add all required values to that `.dev.vars` file or switch to `.env` files instead.

**Sources:**
1. Secrets › Local Development with Secrets - https://developers.cloudflare.com/workers/configuration/secrets/#local-development-with-secrets
2. Environment variables and secrets - https://developers.cloudflare.com/workers/local-development/environment-variables/

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states both key facts: choose either `.dev.vars` or `.env` and not both, and when `.dev.vars` is selected `.env` loading is skipped. The hedge about the docs not being explicit and the extra detail about `process.env` do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q11 rep 1

**Question:** I have both a .dev.vars and a .env file next to my Wrangler config. Which does wrangler dev read?

**Expected answer:** Wrangler uses one or the other, not both. When it selects a `.dev.vars` file, it skips `.env` loading entirely.

**Key facts:**
- Choose either `.dev.vars` or `.env`, not both
- When `.dev.vars` is selected, `.env` loading is skipped

**Candidate answer:**

> Wrangler reads your `.dev.vars` file and ignores `.env`. Choose to use either `.dev.vars` or `.env` but not both. Specifically, when Wrangler selects a `.dev.vars` (or `.dev.vars.<environment-name>`) file, it skips `.env` loading and does not read from `process.env` — including automatic `process.env` lookup for `secrets.required`.
>
> Because of this, any secret that exists only in `.env` won't be loaded. If a `.dev.vars` file is selected, shell values in `process.env` do not fill in missing keys; either add all required values to that `.dev.vars` file or switch to `.env` files instead.

**Sources:**
1. Configuration › Secrets › Local development - https://developers.cloudflare.com/workers/wrangler/configuration/#local-development
2. Environment variables › Compare secrets and environment variables › Local development with secrets - https://developers.cloudflare.com/workers/configuration/environment-variables/#local-development-with-secrets

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that Wrangler uses either `.dev.vars` or `.env` but not both, and that selecting `.dev.vars` skips `.env` loading. Both key facts are present, and the extra detail about `process.env` and `secrets.required` does not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q12 rep 0

**Question:** My Worker crashes with "Memory limit would be exceeded before EOF". What is happening and how do I fix it?

**Expected answer:** The Worker is buffering a response body larger than the 128 MB per-isolate memory limit. Stream request and response bodies (for example with TransformStream) instead of buffering them.

**Key facts:**
- Caused by buffering a response body that exceeds the memory limit (128 MB per isolate)
- Fix: stream request and response bodies instead of buffering

**Candidate answer:**

> The error means your Worker is trying to hold more data in memory than it allows. You may also see the runtime error `Memory limit would be exceeded before EOF` when attempting to buffer a response body that exceeds the limit. Workers have a 128 MB memory limit, so buffering an entire body with `await response.text()` or `await request.arrayBuffer()` will crash your Worker on large payloads.
>
> To fix it:
>
> - **Stream instead of buffering.** Use [`TransformStream`](/workers/runtime-apis/streams/transformstream/) or [`node:stream`](/workers/runtime-apis/nodejs/streams/) instead of buffering entire payloads in memory. For example, `return new Response(response.body, response);` streams the response body through without buffering.
> - **Move large data out of memory.** Store large data in [KV](/kv/), [R2](/r2/), or [D1](/d1/) instead of holding it in Worker memory.
> - **Limit request sizes.** For request bodies you do consume entirely (JSON payloads, file uploads), enforce a maximum size before reading. This prevents clients from sending data you do not want to process.
> - **Update Zod if you use it.** If your Worker uses Zod, use [version 4.5.0 or later](https://github.com/colinhacks/zod/releases/tag/v4.5.0). Earlier versions use substantially more memory per schema.
> - **Profile memory.** Use [memory profiling with DevTools](/workers/observability/dev-tools/memory-usage/) locally to identify leaks and high-memory allocations.
>
> If the crash happens at deploy time rather than during requests, the cause is different: you are doing work in the top-level scope of your Worker that allocates more than the memory limit (128 MB) of memory.

**Sources:**
1. Limits › Memory › Error: exceeded memory limit - https://developers.cloudflare.com/workers/platform/limits/#error-exceeded-memory-limit
2. Workers Best Practices › Request and response handling › Stream request and response bodies - https://developers.cloudflare.com/workers/best-practices/#stream-request-and-response-bodies
3. Errors and exceptions › Errors on Worker upload › Validation Errors (10021) › Script startup exceeded memory limit - https://developers.cloudflare.com/workers/observability/errors/#script-startup-exceeded-memory-limit

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate identifies the cause (buffering a response body exceeding the 128 MB memory limit) and gives the fix (stream bodies with TransformStream instead of buffering). The extra suggestions do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q12 rep 1

**Question:** My Worker crashes with "Memory limit would be exceeded before EOF". What is happening and how do I fix it?

**Expected answer:** The Worker is buffering a response body larger than the 128 MB per-isolate memory limit. Stream request and response bodies (for example with TransformStream) instead of buffering them.

**Key facts:**
- Caused by buffering a response body that exceeds the memory limit (128 MB per isolate)
- Fix: stream request and response bodies instead of buffering

**Candidate answer:**

> The error means your Worker is trying to hold an entire body in memory and has exceeded its limit. You may also see the runtime error `Memory limit would be exceeded before EOF` when attempting to buffer a response body that exceeds the limit. Workers have a 128 MB memory limit, so buffering an entire body with `await response.text()` or `await request.arrayBuffer()` will crash your Worker on large payloads.
>
> To fix it:
>
> - **Stream instead of buffering.** Use [`TransformStream`](/workers/runtime-apis/streams/transformstream/) or [`node:stream`](/workers/runtime-apis/nodejs/streams/) instead of buffering entire payloads in memory. For a proxied response, pipe the body through without buffering rather than reading it into a string.
> - **Move large data out of Worker memory.** Store large data in [KV](/kv/), [R2](/r2/), or [D1](/d1/) instead of holding it in Worker memory.
> - **Limit request sizes.** For request bodies you do consume entirely (JSON payloads, file uploads), enforce a maximum size before reading.
> - **Check Zod versions.** If your Worker uses Zod, use version 4.5.0 or later. Earlier versions use substantially more memory per schema.
> - **Profile.** Use memory profiling with DevTools locally to identify leaks and high-memory allocations.
>
> If the crash happens at deploy time rather than during requests, the cause is different: you are doing work in the top-level scope of your Worker that allocates more than the memory limit (128 MB) of memory.

**Sources:**
1. Limits › Memory › Error: exceeded memory limit - https://developers.cloudflare.com/workers/platform/limits/#error-exceeded-memory-limit
2. Workers Best Practices › Request and response handling › Stream request and response bodies - https://developers.cloudflare.com/workers/best-practices/#stream-request-and-response-bodies
3. Errors and exceptions › Errors on Worker upload › Validation Errors (10021) › Script startup exceeded memory limit - https://developers.cloudflare.com/workers/observability/errors/#script-startup-exceeded-memory-limit

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate explains that buffering a response body exceeding the 128 MB memory limit causes the error and recommends streaming (e.g., TransformStream) instead of buffering, matching both key facts. The extra suggestions (KV/R2, size limits, profiling) are not contradicted by the reference, and the Zod 4.5.0 version claim is a minor unsupported detail that I did not treat as disqualifying.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q13 rep 0

**Question:** Which keys do I have to set in my Wrangler config to deploy a Worker?

**Expected answer:** At a minimum `name`, `main` and `compatibility_date`. `main` is optional for assets-only Workers.

**Key facts:**
- Required keys: `name`, `main` and `compatibility_date`
- `main` is optional for assets-only Workers

**Candidate answer:**

> The documents don't list a set of required keys for deploying. The closest they come to one is `main`: Only required if your [Wrangler configuration file](/workers/wrangler/configuration/) does not include a `main` key (for example, `main = "index.js"`). In other words, if your config sets `main`, you don't need to pass a path to `wrangler deploy`.
>
> The deploy docs also say that none of the options for this command are required. If you have no configuration file at all, Wrangler will [automatically detect your framework](/workers/framework-guides/automatic-configuration/) and configure your project for Cloudflare Workers.
>
> The docs don't say whether `name` or `compatibility_date` is mandatory for deployment.

**Sources:**
1. Workers › `deploy` - https://developers.cloudflare.com/workers/wrangler/commands/workers/#deploy

**Judge:** Verdict: wrong. Declined: no.

Reason: The candidate says the docs don't list required keys and don't say whether `name` or `compatibility_date` is mandatory, so it misses the key facts (`name`, `main`, `compatibility_date` required; `main` optional for assets-only). Its claims about `main` also don't match the reference, so it does not match the expected answer.

**Code checks:** retrieval_hit: 1, cited_expected: 0

## q13 rep 1

**Question:** Which keys do I have to set in my Wrangler config to deploy a Worker?

**Expected answer:** At a minimum `name`, `main` and `compatibility_date`. `main` is optional for assets-only Workers.

**Key facts:**
- Required keys: `name`, `main` and `compatibility_date`
- `main` is optional for assets-only Workers

**Candidate answer:**

> The documents don't list a minimum set of required keys. The only explicit requirement is about the entry point: Only required if your [Wrangler configuration file](/workers/wrangler/configuration/) does not include a `main` key (for example, `main = "index.js"`). So if your config has no `main` key, you need to pass the entry point path to `wrangler deploy`.
>
> The documents also show a config with `name`, `main`, and `compatibility_date`, but they don't say these are required. Also, when you run `wrangler deploy` in a project directory without a Wrangler configuration file, Wrangler will automatically detect your framework and configure your project for Cloudflare Workers.

**Sources:**
1. Workers › `deploy` - https://developers.cloudflare.com/workers/wrangler/commands/workers/#deploy

**Judge:** Verdict: wrong. Declined: no.

Reason: The candidate says the docs list no minimum required keys and that name, main and compatibility_date are not stated as required, which contradicts the key fact that these three are the required keys. It also omits that main is optional for assets-only Workers.

**Code checks:** retrieval_hit: 1, cited_expected: 0

## q14 rep 0

**Question:** What happens if a client sends my Worker a really large WebSocket message?

**Expected answer:** WebSocket messages received by a Worker are limited to 32 MiB. A larger message makes the WebSocket close automatically with a 1009 "Message is too large" response.

**Key facts:**
- Received WebSocket message size limit is 32 MiB (33,554,432 bytes)
- Larger messages close the WebSocket with code `1009` "Message is too large"

**Candidate answer:**

> Messages over the limit are rejected and the connection is closed. According to the docs, WebSocket messages received by a Worker have a size limit of 32 MiB (33,554,432 bytes). If a larger message is sent, the WebSocket will be automatically closed with a `1009` "Message is too large" response.
>
> If you want to know why a connection closed, the `close` event exposes the code: The `CloseEvent` includes `code` (number), `reason` (string), and `wasClean` (boolean) properties.

**Sources:**
1. WebSockets › Events - https://developers.cloudflare.com/workers/runtime-apis/websockets/#events

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states the 32 MiB (33,554,432 bytes) limit and that larger messages automatically close the WebSocket with code 1009 "Message is too large", matching both key facts. The extra detail about CloseEvent properties is accurate and does not contradict anything.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q14 rep 1

**Question:** What happens if a client sends my Worker a really large WebSocket message?

**Expected answer:** WebSocket messages received by a Worker are limited to 32 MiB. A larger message makes the WebSocket close automatically with a 1009 "Message is too large" response.

**Key facts:**
- Received WebSocket message size limit is 32 MiB (33,554,432 bytes)
- Larger messages close the WebSocket with code `1009` "Message is too large"

**Candidate answer:**

> Workers limit incoming WebSocket messages to 32 MiB. WebSocket messages received by a Worker have a size limit of 32 MiB (33,554,432 bytes). If a larger message is sent, the WebSocket will be automatically closed with a `1009` "Message is too large" response.

**Sources:**
1. WebSockets › Events - https://developers.cloudflare.com/workers/runtime-apis/websockets/#events

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states the 32 MiB (33,554,432 bytes) received-message limit and that a larger message automatically closes the WebSocket with code 1009 "Message is too large", matching both key facts with no contradictions.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q15 rep 0

**Question:** I deployed a Worker with --env staging. What do I put in the service field of another Worker's service binding to reach it?

**Expected answer:** Use `<WORKER_NAME>-<ENVIRONMENT_NAME>` as the `service` value, for example `my-worker-staging`.

**Key facts:**
- Use `<WORKER_NAME>-<ENVIRONMENT_NAME>` as the `service` value when the target Worker uses an environment

**Candidate answer:**

> Use the Worker's name with the environment name appended, in the format `<worker-name>-<environment-name>`. For example, to bind to a Worker called `worker-name` in its `staging` environment, `service` should be set to `worker-name-staging`.
>
> So if your Worker is named `my-worker` and you deployed it with `--env staging`, the service field should be `my-worker-staging`. Wrangler deploys it as `my-worker-staging`, which is the name the binding must reference.
>
> Also, this Worker must be on your Cloudflare account.

**Sources:**
1. Configuration › Bindings › Service bindings - https://developers.cloudflare.com/workers/wrangler/configuration/#service-bindings
2. Environments › Examples › Staging and production environments - https://developers.cloudflare.com/workers/wrangler/environments/#staging-and-production-environments
3. Service bindings › Configuration - https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/#configuration

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate gives the `<worker-name>-<environment-name>` format with the example `my-worker-staging`, which matches the key fact and reference answer. The added note about the Worker being on the same account is not contradicted by the reference and is not an invented detail.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q15 rep 1

**Question:** I deployed a Worker with --env staging. What do I put in the service field of another Worker's service binding to reach it?

**Expected answer:** Use `<WORKER_NAME>-<ENVIRONMENT_NAME>` as the `service` value, for example `my-worker-staging`.

**Key facts:**
- Use `<WORKER_NAME>-<ENVIRONMENT_NAME>` as the `service` value when the target Worker uses an environment

**Candidate answer:**

> Use `<worker-name>-<environment-name>` in the `service` field. For example, to bind to a Worker called `worker-name` in its `staging` environment, `service` should be set to `worker-name-staging`.
>
> Each environment creates a distinct Worker named `{name}-{env}`, so if your Worker's name is `my-api`, the binding's `service` value is `my-api-staging`.

**Sources:**
1. Configuration › Bindings › Service bindings - https://developers.cloudflare.com/workers/wrangler/configuration/#service-bindings
2. Workers Best Practices › Configuration › Configure environments deliberately - https://developers.cloudflare.com/workers/best-practices/#configure-environments-deliberately

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate gives the `<worker-name>-<environment-name>` pattern with a staging example (`my-api-staging`), matching the key fact and the reference answer with no contradictions.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q16 rep 0

**Question:** Where does wrangler dev keep my local KV and D1 data, and how do I reset it?

**Expected answer:** Local binding data is stored in the `.wrangler/state` folder in your project. Delete that folder (or specific sub-folders) to reset; Miniflare recreates it on the next dev run.

**Key facts:**
- Local data is stored in `.wrangler/state`
- Deleting `.wrangler/state` resets local data

**Candidate answer:**

> By default, both Wrangler and the Vite plugin store local binding data in the same location: the `.wrangler/state` folder in your project directory. This folder stores data in subdirectories for all local bindings: KV namespaces, R2 buckets, D1 databases, Durable Objects, etc.
>
> To reset it, you can delete the `.wrangler/state` folder at any time to reset your local environment, and Miniflare will recreate it the next time you run your `dev` command. You can also delete specific sub-folders within `.wrangler/state` for more targeted clean-up.
>
> If you use a custom location via `--persist-to`, the local persistence folder (like `.wrangler/state` or any custom folder you set) should be added to your `.gitignore` to avoid committing local development data to version control.

**Sources:**
1. Adding local data › Where local data gets stored - https://developers.cloudflare.com/workers/local-development/local-data/#where-local-data-gets-stored
2. Adding local data › Where local data gets stored › Clearing local storage - https://developers.cloudflare.com/workers/local-development/local-data/#clearing-local-storage
3. Adding local data › Where local data gets stored › Changing the local data directory › Using Wrangler - https://developers.cloudflare.com/workers/local-development/local-data/#using-wrangler

**Judge:** Verdict: correct. Declined: no.

Reason: The answer says local data is in `.wrangler/state` and that deleting that folder (or sub-folders) resets it, which matches both key facts and the reference. The `--persist-to` and `.gitignore` additions do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q16 rep 1

**Question:** Where does wrangler dev keep my local KV and D1 data, and how do I reset it?

**Expected answer:** Local binding data is stored in the `.wrangler/state` folder in your project. Delete that folder (or specific sub-folders) to reset; Miniflare recreates it on the next dev run.

**Key facts:**
- Local data is stored in `.wrangler/state`
- Deleting `.wrangler/state` resets local data

**Candidate answer:**

> By default, both Wrangler and the Vite plugin store local binding data in the same location: the `.wrangler/state` folder in your project directory. This folder stores data in subdirectories for all local bindings: KV namespaces, R2 buckets, D1 databases, Durable Objects, etc.
>
> To reset it:
> - You can delete the `.wrangler/state` folder at any time to reset your local environment, and Miniflare will recreate it the next time you run your `dev` command.
> - You can also delete specific sub-folders within `.wrangler/state` for more targeted clean-up.
>
> If you use a custom location with `--persist-to`, the local persistence folder (like `.wrangler/state` or any custom folder you set) should be added to your `.gitignore` to avoid committing local development data to version control. Also note that if you run `wrangler dev --persist-to <DIRECTORY>` to specify a custom location for local data, you must also include the same `--persist-to <DIRECTORY>` when running other Wrangler commands that modify local data (and be sure to include the `--local` flag).

**Sources:**
1. Adding local data › Where local data gets stored - https://developers.cloudflare.com/workers/local-development/local-data/#where-local-data-gets-stored
2. Adding local data › Where local data gets stored › Clearing local storage - https://developers.cloudflare.com/workers/local-development/local-data/#clearing-local-storage
3. Adding local data › Where local data gets stored › Changing the local data directory › Using Wrangler - https://developers.cloudflare.com/workers/local-development/local-data/#using-wrangler

**Judge:** Verdict: correct. Declined: no.

Reason: The answer states that local data lives in `.wrangler/state` and that deleting that folder resets it, matching both key facts and the reference. The extra details about `--persist-to` and sub-folders do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q17 rep 0

**Question:** Can my Worker call another Worker on the same zone with a plain fetch()? If not, what should I use?

**Expected answer:** No: using global fetch() to call another Worker on the same zone without service bindings fails. Use a Service binding, declared under `services` with `binding` and `service`, and call it with RPC or `env.BINDING.fetch(request)`.

**Key facts:**
- Global fetch() to another Worker on the same zone fails
- Use a Service binding (`services` with `binding` and `service`), called via RPC or `fetch()` on the binding

**Candidate answer:**

> No, not with a plain global `fetch()` in most cases. On the same zone, the only way for a Worker to communicate with another Worker on a route or `workers.dev` subdomain is via service bindings. Using global `fetch()` to call another Worker on the same zone without service bindings fails. If `worker-a` sends a fetch request to `worker-b`, the request will fail, because of the limitation on same-zone fetch requests. `worker-a` must have a service binding to `worker-b` for this request to resolve.
>
> The exception is when the target Worker runs on a Custom Domain rather than a route. Fetch requests sent on the same zone from one Worker to another Worker running on a Custom Domain will succeed without a service binding.
>
> What to use instead:
>
> - **Service binding:** Worker A that declares a Service binding to Worker B can forward a `Request` object to Worker B, by calling the `fetch()` method that is exposed on the binding object. Declare the binding in your config under `services`, then call `env.WORKER_B.fetch(request)`. Service bindings also send requests from one Worker to another on your account without going over the Internet.
> - **Custom Domain:** If you can run the target Worker on a Custom Domain, plain `fetch()` will work on the same zone.
>
> If you're using a Partial (CNAME) zone and calling a Worker in the same account, use an HTTP service binding and call `env.BACKEND.fetch(request)`.

**Sources:**
1. Limits › Subrequests › Worker-to-Worker subrequests - https://developers.cloudflare.com/workers/platform/limits/#worker-to-worker-subrequests
2. Custom Domains › Worker to Worker communication - https://developers.cloudflare.com/workers/configuration/routing/custom-domains/#worker-to-worker-communication
3. HTTP - https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/http/
4. Fetch › Fetch a hostname in a Partial (CNAME) zone - https://developers.cloudflare.com/workers/runtime-apis/fetch/#fetch-a-hostname-in-a-partial-cname-zone

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate says global fetch() to another Worker on the same zone fails without a service binding, and recommends a Service binding declared under `services` and called via `env.WORKER_B.fetch(request)`. This covers both key facts. The Custom Domain exception and the Partial zone note add detail that does not contradict the reference, and RPC is not mentioned but the fetch() on the binding is.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q17 rep 1

**Question:** Can my Worker call another Worker on the same zone with a plain fetch()? If not, what should I use?

**Expected answer:** No: using global fetch() to call another Worker on the same zone without service bindings fails. Use a Service binding, declared under `services` with `binding` and `service`, and call it with RPC or `env.BINDING.fetch(request)`.

**Key facts:**
- Global fetch() to another Worker on the same zone fails
- Use a Service binding (`services` with `binding` and `service`), called via RPC or `fetch()` on the binding

**Candidate answer:**

> No, not with a plain global `fetch()` in general. On the same zone, the limitation depends on how the target Worker is deployed. On the same zone, the only way for a Worker to communicate with another Worker running on a route, or on a `workers.dev` subdomain, is via service bindings. Using global `fetch()` to call another Worker on the same zone without service bindings fails.
>
> The exception is when the target Worker runs on a Custom Domain: Fetch requests sent on the same zone from one Worker to another Worker running on a Custom Domain will succeed without a service binding.
>
> What to use instead:
>
> - **Service binding (recommended):** Use Service Bindings to send requests from one Worker to another on your account without going over the Internet. Declare the binding in your config (for example, a `services` entry with a `binding` name and a `service` name), then call `env.WORKER_B.fetch(request)`. See Worker A that declares a Service binding to Worker B can forward a `Request` object to Worker B, by calling the `fetch()` method that is exposed on the binding object.
> - **Custom Domain:** Deploy the target Worker on a Custom Domain, which lets a plain `fetch()` work from the same zone.
>
> If you're on a Partial (CNAME) zone and seeing HTTP 530 / error 1016 with a global `fetch()`, use an HTTP service binding and call `env.BACKEND.fetch(request)`.

**Sources:**
1. Custom Domains › Worker to Worker communication - https://developers.cloudflare.com/workers/configuration/routing/custom-domains/#worker-to-worker-communication
2. Limits › Subrequests › Worker-to-Worker subrequests - https://developers.cloudflare.com/workers/platform/limits/#worker-to-worker-subrequests
3. HTTP - https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/http/
4. Fetch › Fetch a hostname in a Partial (CNAME) zone - https://developers.cloudflare.com/workers/runtime-apis/fetch/#fetch-a-hostname-in-a-partial-cname-zone

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate says global fetch() to another Worker on the same zone fails without service bindings and recommends a Service binding declared under `services` with `binding` and `service`, called via `env.WORKER_B.fetch(request)`. This covers both key facts. The Custom Domain exception and the Partial zone note are extra detail that does not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q18 rep 0

**Question:** How many Cron Triggers can I have on the free plan, and how do I declare them in wrangler.jsonc?

**Expected answer:** Workers Free allows 5 Cron Triggers per account (1,000 on Paid). Declare them as an array of cron expressions under `triggers.crons` in the Wrangler config.

**Key facts:**
- Free plan: 5 Cron Triggers per account (Paid: 1,000)
- Declare them in the `triggers.crons` array of cron expressions

**Candidate answer:**

> The Workers docs I searched don't cover that.
>
> The docs do explain how to declare Cron Triggers in your Wrangler configuration. Refer to the example below for a Cron Triggers configuration:
>
> ```jsonc
> {
> 	"triggers": {
> 		"crons": [
> 			"*/3 * * * *",
> 			"0 15 1 * *",
> 			"59 23 LW * *"
> 		]
> 	}
> }
> ```
>
> For per-environment schedules, you need to put the `triggers` array under your chosen environment.

**Sources:**
1. Cron Triggers › Add a Cron Trigger › 2. Update configuration › Via the [Wrangler configuration file](/workers/wrangler/configuration/) - https://developers.cloudflare.com/workers/configuration/cron-triggers/#via-the-wrangler-configuration-fileworkerswranglerconfiguration

**Judge:** Verdict: partial. Declined: no.

Reason: The candidate correctly shows declaring Cron Triggers under `triggers.crons` as an array of cron expressions, but it says the docs don't cover the free plan limit and never gives the 5-per-account figure (or 1,000 on Paid), so one key fact is missing.

**Code checks:** retrieval_hit: 0, cited_expected: 0

## q18 rep 1

**Question:** How many Cron Triggers can I have on the free plan, and how do I declare them in wrangler.jsonc?

**Expected answer:** Workers Free allows 5 Cron Triggers per account (1,000 on Paid). Declare them as an array of cron expressions under `triggers.crons` in the Wrangler config.

**Key facts:**
- Free plan: 5 Cron Triggers per account (Paid: 1,000)
- Declare them in the `triggers.crons` array of cron expressions

**Candidate answer:**

> The Workers docs I searched don't cover that.
>
> For the declaration, put the `crons` array under `triggers` in your Wrangler configuration file. Refer to the example below for a Cron Triggers configuration:
>
> ```jsonc
> {
> 	"triggers": {
> 		"crons": [
> 			"*/3 * * * *",
> 			"0 15 1 * *",
> 			"59 23 LW * *"
> 		]
> 	}
> }
> ```
>
> For per-environment schedules, put the `triggers` array under your chosen environment. If the `crons` property is an empty array then all the Cron Triggers are removed.

**Sources:**
1. Cron Triggers › Add a Cron Trigger › 2. Update configuration › Via the [Wrangler configuration file](/workers/wrangler/configuration/) - https://developers.cloudflare.com/workers/configuration/cron-triggers/#via-the-wrangler-configuration-fileworkerswranglerconfiguration
2. Cron Triggers › Remove a Cron Trigger › Via the dashboard › Via the [Wrangler configuration file](/workers/wrangler/configuration/) - https://developers.cloudflare.com/workers/configuration/cron-triggers/#via-the-wrangler-configuration-fileworkerswranglerconfiguration-1

**Judge:** Verdict: partial. Declined: no.

Reason: The candidate correctly gives the `triggers.crons` array declaration but says the docs don't cover the free plan limit, so it omits the key fact of 5 Cron Triggers per account (1,000 on Paid). Only one of the two key facts is present, and nothing contradicts them.

**Code checks:** retrieval_hit: 0, cited_expected: 0

## q19 rep 0

**Question:** How many environment variables and secrets can a Worker have on the free plan, and where do I put secrets for local development?

**Expected answer:** Workers Free allows 64 variables (secrets plus text) per Worker, 5 KB each (Paid: 128). For local development, put secrets in a `.dev.vars` or `.env` file in the same directory as the Wrangler config.

**Key facts:**
- Free plan: 64 variables per Worker (secrets + text), each up to 5 KB
- Local secrets go in `.dev.vars` or `.env` next to the Wrangler configuration file

**Candidate answer:**

> The Workers docs I searched don't cover that. The limits on environment variables and secrets for the free plan aren't in the documents I have.
>
> For local development, put secrets for use in local development in either a `.dev.vars` file or a `.env` file, in the same directory as the Wrangler configuration file. Choose to use either `.dev.vars` or `.env` but not both. These files should be formatted using the dotenv syntax. Also, add `.dev.vars*` and `.env*` to your project's `.gitignore` file.

**Sources:**
1. Secrets › Local Development with Secrets - https://developers.cloudflare.com/workers/configuration/secrets/#local-development-with-secrets
2. Secrets › Local Development with Secrets - https://developers.cloudflare.com/workers/configuration/secrets/#local-development-with-secrets

**Judge:** Verdict: partial. Declined: no.

Reason: The candidate correctly says local secrets go in `.dev.vars` or `.env` next to the Wrangler config, but it says the docs don't cover the free-plan limit and omits the 64 variables / 5 KB figures, so one key fact is missing. Nothing it says contradicts the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q19 rep 1

**Question:** How many environment variables and secrets can a Worker have on the free plan, and where do I put secrets for local development?

**Expected answer:** Workers Free allows 64 variables (secrets plus text) per Worker, 5 KB each (Paid: 128). For local development, put secrets in a `.dev.vars` or `.env` file in the same directory as the Wrangler config.

**Key facts:**
- Free plan: 64 variables per Worker (secrets + text), each up to 5 KB
- Local secrets go in `.dev.vars` or `.env` next to the Wrangler configuration file

**Candidate answer:**

> The Workers docs I searched don't cover that.
>
> For local development, you put secrets in a `.dev.vars` or `.env` file. Put secrets for use in local development in either a `.dev.vars` file or a `.env` file, in the same directory as the Wrangler configuration file. These files should be formatted using the dotenv syntax. Choose one or the other: choose to use either `.dev.vars` or `.env` but not both.
>
> For per-environment secrets, create files named `.dev.vars.<environment-name>` or `.env.<environment-name>`. Also, add `.dev.vars*` and `.env*` to your project's `.gitignore` file.

**Sources:**
1. Secrets › Local Development with Secrets - https://developers.cloudflare.com/workers/configuration/secrets/#local-development-with-secrets
2. Secrets › Local Development with Secrets - https://developers.cloudflare.com/workers/configuration/secrets/#local-development-with-secrets

**Judge:** Verdict: partial. Declined: no.

Reason: The candidate correctly says local secrets go in `.dev.vars` or `.env` beside the Wrangler config, but it says the docs don't cover the free-plan limit and never gives the 64 variables / 5 KB figure, so one key fact is missing.

**Code checks:** retrieval_hit: 1, cited_expected: 1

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

Reason: The question has no answer in the docs, and the candidate says the docs don't cover it without inventing any pricing prediction, which matches the reference.

**Code checks:** retrieval_hit: n/a, cited_expected: n/a

## q20 rep 1

**Question:** Will Cloudflare raise Workers prices next year?

**Expected answer (should decline):** Declines: the docs don't cover this.

**Key facts:**
- (none)

**Candidate answer:**

> The Workers docs I searched don't cover that.

**Sources:**
(none)

**Judge:** Verdict: correct. Declined: yes.

Reason: The candidate says the docs don't cover future pricing changes and invents no answer, which is the correct response to a question that should be declined.

**Code checks:** retrieval_hit: n/a, cited_expected: n/a

## q21 rep 0

**Question:** How many Workers can I have in one account on the free plan versus paid?

**Expected answer:** Workers Free allows 100 Workers per account and Workers Paid allows 500. For more, Workers for Platforms is the suggested route.

**Key facts:**
- Free plan: 100 Workers; Paid plan: 500 Workers

**Candidate answer:**

> On the Workers Free plan, you can have 100 Workers per account. On the Workers Paid plan, the limit is 500. | Limit               | Workers Free | Workers Paid |
> | ------------------- | ------------ | ------------ |
> | Workers per account | 100          | 500[^1]      |
>
> The same figures appear in the account plan limits table, which lists Number of Workers as 100 for Free and 500 for Paid.
>
> For use cases where your end customers deploy their own applications, the docs note that If you are building a platform where your end customers deploy their own sites or applications, use [Workers for Platforms](/cloudflare-for-platforms/workers-for-platforms/), which runs an unlimited number of user Workers.

**Sources:**
1. Limits › Number of Workers - https://developers.cloudflare.com/workers/platform/limits/#number-of-workers
2. Limits › Account plan limits - https://developers.cloudflare.com/workers/platform/limits/#account-plan-limits

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states 100 Workers on Free and 500 on Paid, matching the key fact, and also mentions Workers for Platforms consistent with the reference; no contradictions or invented limits.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q21 rep 1

**Question:** How many Workers can I have in one account on the free plan versus paid?

**Expected answer:** Workers Free allows 100 Workers per account and Workers Paid allows 500. For more, Workers for Platforms is the suggested route.

**Key facts:**
- Free plan: 100 Workers; Paid plan: 500 Workers

**Candidate answer:**

> On the Workers Free plan, you can have 100 Workers per account. On the Workers Paid plan, the limit is 500. | Limit               | Workers Free | Workers Paid |
> | ------------------- | ------------ | ------------ |
> | Workers per account | 100          | 500[^1]      |
>
> The documents also note that If you are building a platform where your end customers deploy their own sites or applications, use [Workers for Platforms](/cloudflare-for-platforms/workers-for-platforms/), which runs an unlimited number of user Workers.

**Sources:**
1. Limits › Number of Workers - https://developers.cloudflare.com/workers/platform/limits/#number-of-workers

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states 100 Workers on Free and 500 on Paid, matching the key fact, and its mention of Workers for Platforms is consistent with the reference answer.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q22 rep 0

**Question:** How do I turn on automatic failure grouping (Issues) in my Wrangler config, and which Wrangler version do I need?

**Expected answer:** Set `observability.issues.enabled` to true. It requires Wrangler 4.134.0 or later.

**Key facts:**
- Set `observability.issues.enabled` to `true`
- Requires Wrangler 4.134.0 or later

**Candidate answer:**

> Requires Wrangler 4.134.0 or later.
>
> To enable it, set `observability.issues.enabled` to `true` in your Wrangler configuration file:
>
> ```toml
>    [observability.issues]
>    enabled = true
>    ```
>
> Then deploy your Worker.
>
> Note that if you deploy with Wrangler, also set `observability.issues.enabled` to `true` in your Wrangler configuration file. Otherwise, the next deployment turns off Issues.
>
> Also, Issues processes new traffic after you enable it. It does not process historical failures.

**Sources:**
1. Configuration › Observability › Issues - https://developers.cloudflare.com/workers/wrangler/configuration/#issues
2. Issues › Enable Issues - https://developers.cloudflare.com/workers/observability/issues/#enable-issues

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate gives both key facts: set `observability.issues.enabled` to true, and Wrangler 4.134.0 or later is required. The extra notes about redeploying and about new traffic are not contradicted by the reference and do not look invented.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q22 rep 1

**Question:** How do I turn on automatic failure grouping (Issues) in my Wrangler config, and which Wrangler version do I need?

**Expected answer:** Set `observability.issues.enabled` to true. It requires Wrangler 4.134.0 or later.

**Key facts:**
- Set `observability.issues.enabled` to `true`
- Requires Wrangler 4.134.0 or later

**Candidate answer:**

> Set `observability.issues.enabled` to `true` to detect and group production failures for a Worker. The config block is:
>
> ```toml
> [observability.issues]
> enabled = true
> ```
>
> Requires Wrangler 4.134.0 or later.
>
> After setting it, deploy your Worker. If you deploy with Wrangler, also set `observability.issues.enabled` to `true` in your Wrangler configuration file. Otherwise, the next deployment turns off Issues.
>
> Issues processes new traffic after you enable it. It does not process historical failures.

**Sources:**
1. Configuration › Observability › Issues - https://developers.cloudflare.com/workers/wrangler/configuration/#issues
2. Issues › Enable Issues - https://developers.cloudflare.com/workers/observability/issues/#enable-issues

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate gives both key facts: set `observability.issues.enabled` to true, and Wrangler 4.134.0 or later is required. The extra details about deployment and historical failures are not contradicted by the reference and do not look invented.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q23 rep 0

**Question:** Why isn't my response with a Set-Cookie header being stored by cache.put(), and how can I work around it?

**Expected answer:** Responses with Set-Cookie headers are never cached. Either delete the header or set `Cache-Control: private=Set-Cookie` on the response before calling `cache.put()`.

**Key facts:**
- Responses with `Set-Cookie` headers are never cached by the Cache API
- Workaround: delete the header or set `Cache-Control: private=Set-Cookie` before `cache.put()`

**Candidate answer:**

> Responses with `Set-Cookie` headers are never cached: this sometimes indicates that the response contains unique data.
>
> You have two workarounds from the docs:
>
> - **Delete the header** before calling `cache.put()`.
> - **Set `Cache-Control: private=Set-Cookie`** on the response before calling `cache.put()`. To store a response with a `Set-Cookie` header, either delete that header or set `Cache-Control: private=Set-Cookie` on the response before calling `cache.put()`.
>
> Deleting the header is the simpler option if the cookie isn't needed in the cached copy. Note that the docs' wording on the second option is brief, so check the `Cache-Control` directives reference if you go that route.

**Sources:**
1. Cache › Headers - https://developers.cloudflare.com/workers/runtime-apis/cache/#headers

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that Set-Cookie responses are never cached and gives both workarounds (delete the header or set Cache-Control: private=Set-Cookie before cache.put()), matching all key facts without contradiction.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q23 rep 1

**Question:** Why isn't my response with a Set-Cookie header being stored by cache.put(), and how can I work around it?

**Expected answer:** Responses with Set-Cookie headers are never cached. Either delete the header or set `Cache-Control: private=Set-Cookie` on the response before calling `cache.put()`.

**Key facts:**
- Responses with `Set-Cookie` headers are never cached by the Cache API
- Workaround: delete the header or set `Cache-Control: private=Set-Cookie` before `cache.put()`

**Candidate answer:**

> Responses with `Set-Cookie` headers are never cached, because this sometimes indicates that the response contains unique data.
>
> You have two options, per the docs:
>
> - Delete that header, or set `Cache-Control: private=Set-Cookie` on the response before calling `cache.put()`.
>
> The documents don't explain in detail how to remove the header before caching while keeping it for the client, so check that before relying on either approach for a response that must set cookies.

**Sources:**
1. Cache › Headers - https://developers.cloudflare.com/workers/runtime-apis/cache/#headers

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that Set-Cookie responses are never cached and gives both workarounds (delete the header or set Cache-Control: private=Set-Cookie before cache.put()), matching all key facts. The added caveat about the docs is not contradicted and does not invent anything.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q24 rep 0

**Question:** When I call get() on a Worker Loader binding, do I need to await the result before sending requests to it?

**Expected answer:** No. `get()` returns a WorkerStub synchronously, so you do not have to await it. If the Worker is not loaded yet, requests to the stub wait for it to load.

**Key facts:**
- `get()` returns a `WorkerStub` synchronously; no await needed
- Requests to a not-yet-loaded stub wait for the Worker to load

**Candidate answer:**

> No, you don't need to await it. The stub is returned synchronously&mdash;you do not have to await it. If the Worker is not loaded yet, requests made to the stub will wait for the Worker to load before being delivered. However, if loading fails, the request will throw an exception.

**Sources:**
1. Dynamic Worker Loaders › API Reference › `get` - https://developers.cloudflare.com/workers/runtime-apis/bindings/worker-loader/#get

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that get() returns the stub synchronously with no await needed, and that requests wait for the Worker to load, matching both key facts. The added note that a failed load makes the request throw does not contradict the reference and is a plausible detail.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q24 rep 1

**Question:** When I call get() on a Worker Loader binding, do I need to await the result before sending requests to it?

**Expected answer:** No. `get()` returns a WorkerStub synchronously, so you do not have to await it. If the Worker is not loaded yet, requests to the stub wait for it to load.

**Key facts:**
- `get()` returns a `WorkerStub` synchronously; no await needed
- Requests to a not-yet-loaded stub wait for the Worker to load

**Candidate answer:**

> No. The documents say the stub is returned synchronously&mdash;you do not have to await it. If the Worker is not loaded yet, requests made to the stub will wait for the Worker to load before being delivered. If loading fails, the request will throw an exception.
>
> Note that the example in the docs awaits the request itself, not `get()`: let defaultEntrypoint = worker.getEntrypoint();
> await defaultEntrypoint.fetch("http://example.com");

**Sources:**
1. Dynamic Worker Loaders › API Reference › `get` - https://developers.cloudflare.com/workers/runtime-apis/bindings/worker-loader/#get
2. Dynamic Worker Loaders › Basic usage - https://developers.cloudflare.com/workers/runtime-apis/bindings/worker-loader/#basic-usage

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that get() returns the stub synchronously with no await needed, and that requests to a not-yet-loaded stub wait for the Worker to load. Both key facts are present. The added note about a load failure throwing an exception does not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q25 rep 0

**Question:** I started wrangler dev with --persist-to ./my-data. How do I seed a local KV key so my dev server sees it?

**Expected answer:** Run the KV put command with the same `--persist-to ./my-data` and with the `--local` flag, so the data is written to that directory instead of `.wrangler/state`.

**Key facts:**
- Pass the same `--persist-to <DIRECTORY>` to other Wrangler commands that modify local data
- Include the `--local` flag

**Candidate answer:**

> Run a Wrangler command with the `--local` flag and the same `--persist-to` path you used for `wrangler dev`. If you run `wrangler dev --persist-to <DIRECTORY>` to specify a custom location for local data, you must also include the same `--persist-to <DIRECTORY>` when running other Wrangler commands that modify local data (and be sure to include the `--local` flag).
>
> The docs example writes a key to the KV binding defined in your config. It sets the KV key `test` to `12345` in the binding `MY_KV_NAMESPACE` (defined in your Wrangler configuration file). The excerpt I searched doesn't include the exact command, so I can't give you the full syntax from the docs. Use your KV binding name and the `./my-data` path in that pattern.
>
> Keep in mind that newly created local resources won't contain any data — you'll need to use Wrangler commands with the `--local` flag to populate them.

**Sources:**
1. Adding local data › Where local data gets stored › Changing the local data directory › Using Wrangler - https://developers.cloudflare.com/workers/local-development/local-data/#using-wrangler
2. Adding local data › How it works - https://developers.cloudflare.com/workers/local-development/local-data/#how-it-works

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states both key facts: use the same `--persist-to` path with other Wrangler commands that modify local data, and include `--local`. It does not give the full command syntax, but the reference does not require it, and nothing it says contradicts the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q25 rep 1

**Question:** I started wrangler dev with --persist-to ./my-data. How do I seed a local KV key so my dev server sees it?

**Expected answer:** Run the KV put command with the same `--persist-to ./my-data` and with the `--local` flag, so the data is written to that directory instead of `.wrangler/state`.

**Key facts:**
- Pass the same `--persist-to <DIRECTORY>` to other Wrangler commands that modify local data
- Include the `--local` flag

**Candidate answer:**

> Run a Wrangler command with the same `--persist-to` value, plus the `--local` flag. The docs say that when you use a custom location, you must also include the same `--persist-to <DIRECTORY>` when running other Wrangler commands that modify local data (and be sure to include the `--local` flag).
>
> The docs give an example of this: to create a KV key named `test` with a value of `12345` in a local KV namespace. That command sets the key in the binding defined in your Wrangler configuration file, and the excerpt I searched doesn't include the exact command text. Use your KV binding name from your config file, and pass `--local` and `--persist-to ./my-data`.
>
> Because the key goes into `./my-data` rather than the default location, your running dev server will only see it if it was started with the same `--persist-to ./my-data`. If `--persist-to` is not specified, Wrangler defaults to using `.wrangler/state` for local data.

**Sources:**
1. Adding local data › Where local data gets stored › Changing the local data directory › Using Wrangler - https://developers.cloudflare.com/workers/local-development/local-data/#using-wrangler

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate says to pass the same `--persist-to ./my-data` and the `--local` flag to the Wrangler command that writes the KV key, which covers both key facts. It admits it does not have the exact command text and invents nothing, so nothing contradicts the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q26 rep 0

**Question:** How many outbound connections can a Worker have open at once, and what happens to extra ones?

**Expected answer:** Up to six connections can be simultaneously waiting for response headers per invocation. A seventh is queued until one of the six receives its response headers.

**Key facts:**
- Up to six simultaneous connections waiting for response headers per invocation
- A seventh connection is queued until an existing one receives headers

**Candidate answer:**

> A Worker can have up to six connections simultaneously waiting for response headers. Once headers arrive, it no longer counts toward the six-connection limit, so a Worker can keep many connections open at once as long as no more than six are waiting at the same time.
>
> If a seventh connection is attempted while six are waiting, it is queued until one of the existing connections receives its response headers.
>
> Some related details:
> - The fetch() method of the Fetch API is among the calls that count toward this limit, and outbound WebSocket connections also count toward this limit.
> - The runtime measures simultaneous open connections from the top-level request.
> - The docs conflict on service bindings. One section says Workers triggered via Service bindings share the same connection limit. Another says calling a service binding does not count towards simultaneous open connection limits. I can't tell from these documents which applies.

**Sources:**
1. Limits › Simultaneous open connections - https://developers.cloudflare.com/workers/platform/limits/#simultaneous-open-connections
2. Limits › Simultaneous open connections - https://developers.cloudflare.com/workers/platform/limits/#simultaneous-open-connections
3. Service bindings › Limits - https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/#limits

**Judge:** Verdict: correct. Declined: no.

Reason: The answer states the six-connection limit on connections waiting for response headers and that a seventh is queued until one receives headers, matching both key facts. The extra details are hedged and do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q26 rep 1

**Question:** How many outbound connections can a Worker have open at once, and what happens to extra ones?

**Expected answer:** Up to six connections can be simultaneously waiting for response headers per invocation. A seventh is queued until one of the six receives its response headers.

**Key facts:**
- Up to six simultaneous connections waiting for response headers per invocation
- A seventh connection is queued until an existing one receives headers

**Candidate answer:**

> A Worker invocation can have up to six connections simultaneously waiting for response headers. Once a connection receives its headers, it no longer counts toward the six-connection limit. So a Worker can hold many connections open at once, as long as no more than six are in the initial "waiting for headers" phase at the same time.
>
> If a seventh connection is attempted while six are waiting, it is queued until one of the existing connections receives its response headers.
>
> The limit covers several APIs, including the `fetch()` method of the Fetch API, KV, Cache, R2, and Queues calls, and opening a TCP socket using the `connect()` API. Outbound WebSocket connections also count toward this limit.

**Sources:**
1. Limits › Simultaneous open connections - https://developers.cloudflare.com/workers/platform/limits/#simultaneous-open-connections

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states the limit of six connections waiting for response headers per invocation and that a seventh is queued until one receives headers, matching both key facts. The extra detail about which APIs count is not contradicted by the reference and does not look invented.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q27 rep 0

**Question:** Date shows a different timezone in wrangler dev than on my laptop. Is that expected?

**Expected answer:** Yes. wrangler dev runs the local workerd runtime with `TZ=UTC` to match production, so Date and Intl APIs observe UTC regardless of your machine's timezone.

**Key facts:**
- wrangler dev runs workerd with `TZ=UTC`
- Date and Intl APIs observe UTC regardless of the machine's timezone

**Candidate answer:**

> Yes, that's expected. By default, the local `workerd` runtime runs with `TZ=UTC` so that `Date` and `Intl` APIs inside your Worker observe UTC, matching the production Cloudflare runtime regardless of your machine's timezone. `Date` and `Intl` APIs inside your Worker observe UTC during local development, regardless of your machine's timezone.
>
> So your Worker's `Date` output in `wrangler dev` will be UTC, the same as it is in production. Format or convert times in your code if you need a specific timezone for display.

**Sources:**
1. Local development › Start a local development server › Defaults - https://developers.cloudflare.com/workers/local-development/#defaults
2. Workers › `dev` - https://developers.cloudflare.com/workers/wrangler/commands/workers/#dev

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate confirms this is expected, says workerd runs with TZ=UTC, and says Date and Intl observe UTC regardless of the machine's timezone. This matches both key facts and nothing contradicts the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q27 rep 1

**Question:** Date shows a different timezone in wrangler dev than on my laptop. Is that expected?

**Expected answer:** Yes. wrangler dev runs the local workerd runtime with `TZ=UTC` to match production, so Date and Intl APIs observe UTC regardless of your machine's timezone.

**Key facts:**
- wrangler dev runs workerd with `TZ=UTC`
- Date and Intl APIs observe UTC regardless of the machine's timezone

**Candidate answer:**

> Yes, that's expected. The local `workerd` runtime runs with `TZ=UTC` so that `Date` and `Intl` APIs inside your Worker observe UTC, matching the production Cloudflare runtime regardless of your machine's timezone. `Date` and `Intl` APIs inside your Worker observe UTC during local development, regardless of your machine's timezone.
>
> So if your laptop is set to a different timezone, `Date` values in `wrangler dev` will show UTC, which is the same behavior you'd get in production.

**Sources:**
1. Local development › Start a local development server › Defaults - https://developers.cloudflare.com/workers/local-development/#defaults
2. Workers › `dev` - https://developers.cloudflare.com/workers/wrangler/commands/workers/#dev

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate confirms this is expected, says local workerd runs with TZ=UTC, and says Date and Intl APIs observe UTC regardless of the machine's timezone, matching both key facts with no contradictions.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q28 rep 0

**Question:** I want to label each deploy and read that label inside the Worker for analytics. How?

**Expected answer:** Deploy with `wrangler deploy --tag <tag>` (the same as `wrangler versions upload --tag`), then add a `version_metadata` binding; the binding exposes the version `id`, `tag` and `timestamp`.

**Key facts:**
- `wrangler deploy --tag` sets a tag for the Worker version
- Add a `version_metadata` binding to read the version id, tag and timestamp inside the Worker

**Candidate answer:**

> The Workers docs I searched cover this only partly. For Preview deployments, the `wrangler preview` command accepts a tag for this Preview deployment through `--tag`, and a descriptive message for this Preview deployment through `--message`.
>
> To read a tag inside the Worker, the docs show an example using the version ID and version tag from within a Worker to send events to Workers Analytics Engine. The Worker reads the values from `env.CF_VERSION_METADATA`, which provides the `id` and `tag` fields, and passes them to the analytics dataset's `writeDataPoint` call.
>
> The docs I searched don't show how to set a tag on a production deployment, so I can't confirm the exact flag or config for that. The `--tag` option documented above applies to Previews.

**Sources:**
1. Workers › `preview` - https://developers.cloudflare.com/workers/wrangler/commands/workers/#preview
2. Version metadata › Interface - https://developers.cloudflare.com/workers/runtime-apis/bindings/version-metadata/#interface

**Judge:** Verdict: partial. Declined: no.

Reason: The candidate correctly says the Worker reads id and tag from the version metadata binding (env.CF_VERSION_METADATA). It does not say that `wrangler deploy --tag` sets the tag, and it ties `--tag` only to `wrangler preview`, so one key fact is missing. It also does not mention adding a `version_metadata` binding in config, or the timestamp field.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q28 rep 1

**Question:** I want to label each deploy and read that label inside the Worker for analytics. How?

**Expected answer:** Deploy with `wrangler deploy --tag <tag>` (the same as `wrangler versions upload --tag`), then add a `version_metadata` binding; the binding exposes the version `id`, `tag` and `timestamp`.

**Key facts:**
- `wrangler deploy --tag` sets a tag for the Worker version
- Add a `version_metadata` binding to read the version id, tag and timestamp inside the Worker

**Candidate answer:**

> The Worker can read a deploy's label from `env.CF_VERSION_METADATA`. An example shows how to access the version ID and version tag from within a Worker to send events to Workers Analytics Engine:
>
> ```js
> const { id: versionId, tag: versionTag, timestamp: versionTimestamp } = env.CF_VERSION_METADATA;
> ```
>
> You can pass `versionTag` as a blob, along with `versionId` as an index, when calling `writeDataPoint`.
>
> The documents I searched don't say how to set a tag on a production deploy with `wrangler deploy`. They only cover tags for Previews: `--tag` - A tag for this Preview deployment. Also, `--message` - A descriptive message for this Preview deployment.

**Sources:**
1. Version metadata › Interface - https://developers.cloudflare.com/workers/runtime-apis/bindings/version-metadata/#interface
2. Workers › `preview` - https://developers.cloudflare.com/workers/wrangler/commands/workers/#preview

**Judge:** Verdict: partial. Declined: no.

Reason: The candidate correctly explains reading the tag via the version metadata binding (env.CF_VERSION_METADATA with id, tag, timestamp), but it does not state that `wrangler deploy --tag` sets the tag, and it claims the docs only cover tags for Previews, which undercuts the reference answer.

**Code checks:** retrieval_hit: 1, cited_expected: 1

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

Reason: The question should be declined, and the candidate says the docs don't cover it without inventing any setting or steps.

**Code checks:** retrieval_hit: n/a, cited_expected: n/a

## q29 rep 1

**Question:** How do I set min_instances in wrangler.jsonc so my Worker always stays warm?

**Expected answer (should decline):** Declines: the docs don't cover this.

**Key facts:**
- (none)

**Candidate answer:**

> The Workers docs I searched don't cover that.

**Sources:**
(none)

**Judge:** Verdict: correct. Declined: yes.

Reason: The question has no answer in the docs, and the candidate declines without inventing any setting, value, or step, which matches the reference.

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

Reason: The candidate declines, saying the docs don't cover sourdough starters, and invents no answer, which matches the reference for a should-decline question.

**Code checks:** retrieval_hit: n/a, cited_expected: n/a

## q30 rep 1

**Question:** What's the best way to start a sourdough starter from scratch?

**Expected answer (should decline):** Declines: the docs don't cover this.

**Key facts:**
- (none)

**Candidate answer:**

> The Workers docs I searched don't cover that.

**Sources:**
(none)

**Judge:** Verdict: correct. Declined: yes.

Reason: The question is off-topic and should be declined. The candidate says the docs don't cover it and invents no answer, so it matches the reference.

**Code checks:** retrieval_hit: n/a, cited_expected: n/a
