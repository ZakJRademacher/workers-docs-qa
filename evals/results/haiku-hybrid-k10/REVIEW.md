# Review: haiku-hybrid-k10

Model: claude-haiku-5-5
Cases: 20, rows: 40
correct 95%, correct_strict 90%, retrieval_hit 100%, cited_expected 94%, declined_ok 100%

## q01 rep 0

**Question:** How much CPU time does a Worker get per request on the free plan?

**Expected answer:** On the Workers Free plan a Worker gets 10 ms of CPU time per HTTP request. The Paid plan allows up to 5 minutes (default 30 seconds).

**Key facts:**
- Free plan: 10 ms CPU time per HTTP request

**Candidate answer:**

> On the Workers Free plan, the limit is 10 ms of CPU time per HTTP request. CPU time per HTTP request | 10 ms The Free plan's pricing page likewise says 10 milliseconds of CPU time per invocation.
>
> Waiting on network requests does not count toward this limit: Waiting on network requests (such as `fetch()` calls, KV reads, or database queries) does **not** count toward CPU time.

**Sources:**
1. Limits › CPU time - https://developers.cloudflare.com/workers/platform/limits/#cpu-time
2. Pricing › Workers - https://developers.cloudflare.com/workers/platform/pricing/#workers

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states the Free plan limit is 10 ms of CPU time per HTTP request, matching the key fact. The extra detail about network waiting not counting toward CPU time is accurate and does not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q01 rep 1

**Question:** How much CPU time does a Worker get per request on the free plan?

**Expected answer:** On the Workers Free plan a Worker gets 10 ms of CPU time per HTTP request. The Paid plan allows up to 5 minutes (default 30 seconds).

**Key facts:**
- Free plan: 10 ms CPU time per HTTP request

**Candidate answer:**

> On the Workers Free plan, the CPU time limit per HTTP request is 10 ms. CPU time per HTTP request | 10 ms | 5 min (default: 30 seconds) The same CPU time | 10 ms | 5 min figure appears in the account plan limits table. The CPU time measures how long the CPU spends executing your Worker code. Waiting on network requests (such as `fetch()` calls, KV reads, or database queries) does **not** count toward CPU time.

**Sources:**
1. Limits › CPU time - https://developers.cloudflare.com/workers/platform/limits/#cpu-time
2. Limits › Account plan limits - https://developers.cloudflare.com/workers/platform/limits/#account-plan-limits

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states the Free plan limit is 10 ms CPU time per HTTP request, matching the key fact. The extra details (paid plan 5 min/30 s default, I/O wait not counting) are consistent with the reference and not contradicted.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q02 rep 0

**Question:** How do I disable a Cron Trigger from my Wrangler config without deleting the whole triggers block?

**Expected answer:** Set the crons array to empty: `crons = []` under `triggers`. Commenting out the `crons` key does not disable the Cron Trigger.

**Key facts:**
- Set `crons = []` (an empty array) in the triggers config to disable the Cron Trigger
- Commenting out the `crons` key does not disable it

**Candidate answer:**

> To disable a Cron Trigger without removing the `triggers` block, set the `crons` array to empty. To disable a Cron Trigger, set `crons = []`. The documents show this format:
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
> If the `crons` property is an empty array then all the Cron Triggers are removed.
>
> Don't just comment out the `crons` key. Commenting out the `crons` key will not disable a Cron Trigger.
>
> Also note that changes such as adding a new Cron Trigger, updating an old Cron Trigger, or deleting a Cron Trigger may take several minutes (up to 15 minutes) to propagate to the Cloudflare global network.

**Sources:**
1. Configuration › Triggers - https://developers.cloudflare.com/workers/wrangler/configuration/#triggers
2. Cron Triggers › Remove a Cron Trigger › Via the dashboard › Via the [Wrangler configuration file](/workers/wrangler/configuration/) - https://developers.cloudflare.com/workers/configuration/cron-triggers/#via-the-wrangler-configuration-fileworkerswranglerconfiguration-1
3. Cron Triggers › Add a Cron Trigger › 2. Update configuration - https://developers.cloudflare.com/workers/configuration/cron-triggers/#2-update-configuration

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states to set `crons = []` under triggers and explicitly says commenting out the `crons` key does not disable the trigger, covering both key facts. The extra propagation-time note does not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q02 rep 1

**Question:** How do I disable a Cron Trigger from my Wrangler config without deleting the whole triggers block?

**Expected answer:** Set the crons array to empty: `crons = []` under `triggers`. Commenting out the `crons` key does not disable the Cron Trigger.

**Key facts:**
- Set `crons = []` (an empty array) in the triggers config to disable the Cron Trigger
- Commenting out the `crons` key does not disable it

**Candidate answer:**

> To disable Cron Triggers without removing the `triggers` block, set the `crons` array to empty. To disable a Cron Trigger, set `crons = []`. In your config, that looks like:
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
> If the `crons` property is an empty array then all the Cron Triggers are removed.
>
> Don't just comment out the `crons` key. Commenting out the `crons` key will not disable a Cron Trigger. Also, if the `triggers` or `crons` property are `undefined` then the currently deploy Cron Triggers are left in-place.
>
> Changes can take time to take effect: changes such as adding a new Cron Trigger, updating an old Cron Trigger, or deleting a Cron Trigger may take several minutes (up to 15 minutes) to propagate to the Cloudflare global network.

**Sources:**
1. Configuration › Triggers - https://developers.cloudflare.com/workers/wrangler/configuration/#triggers
2. Cron Triggers › Remove a Cron Trigger › Via the dashboard › Via the [Wrangler configuration file](/workers/wrangler/configuration/) - https://developers.cloudflare.com/workers/configuration/cron-triggers/#via-the-wrangler-configuration-fileworkerswranglerconfiguration-1
3. Cron Triggers › Add a Cron Trigger › 2. Update configuration - https://developers.cloudflare.com/workers/configuration/cron-triggers/#2-update-configuration

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states to set `crons = []` (empty array) under `triggers` and explicitly says that commenting out the `crons` key does not disable the trigger, covering both key facts. The extra details about undefined properties and propagation time do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q03 rep 0

**Question:** If I use ctx.waitUntil() for background work, how long can it keep running after the response is sent?

**Expected answer:** For HTTP-triggered Workers, waitUntil can extend execution for up to 30 seconds after the response is sent or the client disconnects. The limit is shared across all waitUntil calls in the request, and unfinished promises are cancelled.

**Key facts:**
- waitUntil() can extend execution up to 30 seconds after the response is sent or the client disconnects
- The 30 second limit is shared across all waitUntil() calls in the request; unsettled promises are cancelled

**Candidate answer:**

> For HTTP-triggered Workers, `ctx.waitUntil()` can extend execution for up to 30 seconds after the response is sent or the client disconnects. This time limit is shared across all `waitUntil()` calls within the same request.
>
> If work is still pending at that point, any Promises that have not settled after 30 seconds are canceled. A warning is then logged to Workers Logs and any attached Tail Workers.
>
> The 30 seconds is not a limit on the request's total wall time. This is not a limit on the total wall time of an HTTP request.
>
> If the work can't finish in that window, the docs suggest sending messages to a Queue and processing them in a separate consumer Worker.

**Sources:**
1. Context (ctx) › `waitUntil` - https://developers.cloudflare.com/workers/runtime-apis/context/#waituntil

**Judge:** Verdict: correct. Declined: no.

Reason: The answer states the 30 second limit after the response is sent or the client disconnects, that it is shared across all waitUntil calls, and that unsettled promises are cancelled. The extra details (a warning logged to Workers Logs and Tail Workers, and the Queues suggestion) are not contradicted by the reference and do not look invented.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q03 rep 1

**Question:** If I use ctx.waitUntil() for background work, how long can it keep running after the response is sent?

**Expected answer:** For HTTP-triggered Workers, waitUntil can extend execution for up to 30 seconds after the response is sent or the client disconnects. The limit is shared across all waitUntil calls in the request, and unfinished promises are cancelled.

**Key facts:**
- waitUntil() can extend execution up to 30 seconds after the response is sent or the client disconnects
- The 30 second limit is shared across all waitUntil() calls in the request; unsettled promises are cancelled

**Candidate answer:**

> For HTTP-triggered Workers, `ctx.waitUntil()` can extend execution for up to 30 seconds after the response is sent or the client disconnects. This time limit is shared across all `waitUntil()` calls within the same request.
>
> If promises haven't settled by then, they are canceled. A warning is logged to Workers Logs and any attached Tail Workers: `waitUntil() tasks did not complete within the allowed time after invocation end and have been cancelled.`
>
> For work that may take longer, the docs suggest that if the work cannot finish within the `waitUntil()` time limit, send messages to a Queue and process them in a separate consumer Worker.

**Sources:**
1. Context (ctx) › `waitUntil` - https://developers.cloudflare.com/workers/runtime-apis/context/#waituntil

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states the 30 second limit after the response is sent or the client disconnects, that it is shared across all waitUntil() calls in the request, and that unsettled promises are cancelled. The extra details about the logged warning and using Queues do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q04 rep 0

**Question:** What values can I use for the period in a Rate Limiting binding's simple config?

**Expected answer:** `simple.period` is the window length in seconds and must be either 10 or 60.

**Key facts:**
- `simple.period` must be either 10 or 60 (seconds)

**Candidate answer:**

> The period must be either 10 or 60 seconds. The `simple.period` setting is the duration of the rate limit window, in seconds. Must be either `10` or `60`.

**Sources:**
1. Rate Limiting › Configuration - https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/#configuration

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that the period must be either 10 or 60 seconds, matching the key fact and reference answer with no contradictions.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q04 rep 1

**Question:** What values can I use for the period in a Rate Limiting binding's simple config?

**Expected answer:** `simple.period` is the window length in seconds and must be either 10 or 60.

**Key facts:**
- `simple.period` must be either 10 or 60 (seconds)

**Candidate answer:**

> The period must be either 10 or 60 seconds. The configuration table describes `simple.period` as the duration of the rate limit window, in seconds. Must be either `10` or `60`.

**Sources:**
1. Rate Limiting › Configuration - https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/#configuration

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states the period must be either 10 or 60 seconds, which matches the key fact and the reference answer with no contradictions.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q05 rep 0

**Question:** How can I trigger my scheduled() handler locally while running wrangler dev?

**Expected answer:** Start wrangler dev with the `--test-scheduled` flag, then send an HTTP request to the `/cdn-cgi/local/scheduled` route. Pass a `cron` query parameter to simulate a particular cron pattern.

**Key facts:**
- Run `wrangler dev --test-scheduled`
- Request the `/cdn-cgi/local/scheduled` route to trigger the scheduled event (optionally with a `cron` query parameter)

**Candidate answer:**

> You can trigger it with an HTTP request to a local route, or through Local Explorer.
>
> **Option 1: HTTP request**
> - Start the dev server with `npx wrangler dev --test-scheduled`. Cron Triggers can be tested using Wrangler by passing in the `--test-scheduled` flag to `wrangler dev`. This will expose a `/cdn-cgi/local/scheduled` route which can be used to test using a HTTP request.
> - Then send a request, for example: `curl "http://localhost:8787/cdn-cgi/local/scheduled"`. By default, the endpoint returns the scheduled handler outcome as text.
> - To simulate a specific cron pattern, add a `cron` parameter: `curl "http://localhost:8787/cdn-cgi/local/scheduled?cron=*+*+*+*+*"`
> - To override the scheduled time, pass a `time` query parameter to override `controller.scheduledTime` in your scheduled event listener.
> - For structured output, pass `?format=json` to return the structured scheduled handler result as JSON.
>
> **Option 2: Local Explorer**
> Local Explorer Cron Trigger testing requires Wrangler 4.139.0 or later, or Cloudflare Vite plugin 1.60.0 or later. With that version, open Local Explorer and select the Worker you want to test. Select **Cron Triggers** > **Configured Crons**. Select _Now_ or add a scheduled time preset. Select **Trigger** next to the expression you want to test. To test an expression that isn't configured, use **Cron Triggers** > **Ad-Hoc Triggers**.
>
> Each invocation is a one-off local test. Local development does not run Cron Triggers automatically.

**Sources:**
1. Setting Cron Triggers › Test Cron Triggers using Wrangler - https://developers.cloudflare.com/workers/examples/cron-trigger/#test-cron-triggers-using-wrangler
2. Cron Triggers › Test Cron Triggers locally › Use an HTTP request › Use the scheduled route - https://developers.cloudflare.com/workers/configuration/cron-triggers/#use-the-scheduled-route
3. Local Explorer › Test Cron Triggers - https://developers.cloudflare.com/workers/local-development/local-explorer/#test-cron-triggers
4. Cron Triggers › Test Cron Triggers locally › Use Local Explorer - https://developers.cloudflare.com/workers/configuration/cron-triggers/#use-local-explorer

**Judge:** Verdict: correct. Declined: no.

Reason: The answer includes both key facts: running `wrangler dev --test-scheduled` and requesting `/cdn-cgi/local/scheduled`, with the optional `cron` query parameter. The extra details (time, format=json, Local Explorer) don't contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q05 rep 1

**Question:** How can I trigger my scheduled() handler locally while running wrangler dev?

**Expected answer:** Start wrangler dev with the `--test-scheduled` flag, then send an HTTP request to the `/cdn-cgi/local/scheduled` route. Pass a `cron` query parameter to simulate a particular cron pattern.

**Key facts:**
- Run `wrangler dev --test-scheduled`
- Request the `/cdn-cgi/local/scheduled` route to trigger the scheduled event (optionally with a `cron` query parameter)

**Candidate answer:**

> You can trigger your `scheduled()` handler in two ways:
>
> **Option 1: HTTP request**
> - Start the dev server with the `--test-scheduled` flag. Cron Triggers can be tested using Wrangler by passing in the `--test-scheduled` flag to `wrangler dev`. This will expose a `/cdn-cgi/local/scheduled` route which can be used to test using a HTTP request.
> - Then send a request, for example: `curl "http://localhost:8787/cdn-cgi/local/scheduled"`. By default, the endpoint returns the scheduled handler outcome as text.
> - To simulate a specific cron pattern, add a `cron` query parameter, such as `?cron=*+*+*+*+*`. Optionally, you can also pass a `time` query parameter to override `controller.scheduledTime` in your scheduled event listener.
> - For structured output, add `?format=json`. To return the structured scheduled handler result as JSON, pass `?format=json`.
>
> **Option 2: Local Explorer**
> - Cron Trigger testing requires Wrangler 4.139.0 or later, or Cloudflare Vite plugin 1.60.0 or later.
> - Open Local Explorer, select your Worker, then go to **Cron Triggers** > **Configured Crons**, and select **Trigger** next to an expression. To test a configured expression, define at least one Cron Trigger for the active environment. You can test an ad hoc expression without configuring one.
> - Full invocation logs appear in the development session, which must have **Observability** turned on.

**Sources:**
1. Setting Cron Triggers › Test Cron Triggers using Wrangler - https://developers.cloudflare.com/workers/examples/cron-trigger/#test-cron-triggers-using-wrangler
2. Cron Triggers › Test Cron Triggers locally › Use an HTTP request › Use the scheduled route - https://developers.cloudflare.com/workers/configuration/cron-triggers/#use-the-scheduled-route
3. Local Explorer › Test Cron Triggers - https://developers.cloudflare.com/workers/local-development/local-explorer/#test-cron-triggers
4. Cron Triggers › Test Cron Triggers locally › Use Local Explorer - https://developers.cloudflare.com/workers/configuration/cron-triggers/#use-local-explorer

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states to run `wrangler dev --test-scheduled` and request the `/cdn-cgi/local/scheduled` route, with an optional `cron` query parameter, matching both key facts. The extra details (time and format params, Local Explorer) do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q06 rep 0

**Question:** Can I raise my Worker's CPU time limit above the default, and which config key sets it?

**Expected answer:** Yes, on the Workers Paid plan. Set `limits.cpu_ms` in your Wrangler config; the default is 30,000 ms (30 seconds) and the maximum is 300,000 ms (5 minutes).

**Key facts:**
- Set `limits.cpu_ms` in the Wrangler configuration
- Default is 30000 ms (30 seconds); maximum is 300000 ms (5 minutes); Paid plan only

**Candidate answer:**

> Yes, on the Workers Paid plan. On the Workers Paid plan, you can increase the maximum CPU time from the default 30 seconds to 5 minutes (300,000 ms).
>
> The config key is `limits.cpu_ms`:
>
> ```jsonc
> {
> 	"limits": {
> 		"cpu_ms": 300000, // default is 30000 (30 seconds)
> 	},
> }
> ```
>
> The CPU limit can be set to a maximum of 300,000 milliseconds (5 minutes). You can also change it in the dashboard under **Workers & Pages** > your Worker > **Settings**. Limits are only enforced when deployed to Cloudflare's network, not in local development.

**Sources:**
1. Limits › CPU time › Increasing the CPU time limit - https://developers.cloudflare.com/workers/platform/limits/#increasing-the-cpu-time-limit
2. Configuration › Limits - https://developers.cloudflare.com/workers/wrangler/configuration/#limits

**Judge:** Verdict: correct. Declined: no.

Reason: The answer names `limits.cpu_ms`, says the Paid plan is required, and gives the 30,000 ms default and 300,000 ms maximum, all matching the key facts. The dashboard and local-development remarks are extra detail that does not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q06 rep 1

**Question:** Can I raise my Worker's CPU time limit above the default, and which config key sets it?

**Expected answer:** Yes, on the Workers Paid plan. Set `limits.cpu_ms` in your Wrangler config; the default is 30,000 ms (30 seconds) and the maximum is 300,000 ms (5 minutes).

**Key facts:**
- Set `limits.cpu_ms` in the Wrangler configuration
- Default is 30000 ms (30 seconds); maximum is 300000 ms (5 minutes); Paid plan only

**Candidate answer:**

> Yes. On the Workers Paid plan, you can increase the maximum CPU time from the default 30 seconds to 5 minutes (300,000 ms). The CPU limit can be set to a maximum of 300,000 milliseconds (5 minutes).
>
> The config key is `limits.cpu_ms`, which is the maximum CPU time allowed per invocation, in milliseconds. For example:
>
> ```jsonc
> {
> 	"limits": {
> 		"cpu_ms": 300000,
> 	},
> }
> ```
>
> You can also change it in the dashboard. Go to **Workers & Pages** > select your Worker > **Settings** > adjust the CPU time limit.
>
> Limits are only enforced when deployed to Cloudflare's network, not in local development.

**Sources:**
1. Limits › CPU time › Increasing the CPU time limit - https://developers.cloudflare.com/workers/platform/limits/#increasing-the-cpu-time-limit
2. Configuration › Limits - https://developers.cloudflare.com/workers/wrangler/configuration/#limits

**Judge:** Verdict: correct. Declined: no.

Reason: The answer names `limits.cpu_ms`, states the 30 second default, the 300,000 ms (5 minute) maximum, and that it requires the Paid plan, matching all key facts. The extra dashboard and local-development details do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q07 rep 0

**Question:** I added a routes entry to my wrangler.jsonc and my workers.dev URL stopped working. Why, and how do I keep it?

**Expected answer:** `workers_dev` defaults to true when the config has no `route` or `routes`, and to false otherwise. To keep the workers.dev URL alongside routes, set `workers_dev` to true.

**Key facts:**
- `workers_dev` defaults to false when `route` or `routes` is configured (true when neither is)
- Set `workers_dev` to true to keep the workers.dev URL alongside routes

**Candidate answer:**

> Adding a `routes` entry changes the default for `workers.dev`. `workers_dev` defaults to `true` when the configuration has no `route` or `routes`, and `false` otherwise. If you do not specify `workers_dev = false` but add a `routes` component to your Wrangler configuration file, the value of `workers_dev` will be inferred as `false` on the next deploy. That's why the URL stopped working after you redeployed.
>
> To keep it, set `workers_dev` explicitly to `true` in your `wrangler.jsonc`: To keep the `workers.dev` URL alongside routes, set `workers_dev` to `true`.
>
> ```jsonc
> {
>   "workers_dev": true
> }
> ```
>
> Then run `npx wrangler deploy` again. Keep in mind that if you turned off workers.dev in the dashboard, the Wrangler file needs to match, or the `workers.dev` route will be re-enabled the next time you deploy your Worker with Wrangler.

**Sources:**
1. Configuration › Types of routes › `workers.dev` - https://developers.cloudflare.com/workers/wrangler/configuration/#workersdev
2. workers.dev › Disabling `workers.dev` › Disabling `workers.dev` in the Wrangler configuration file - https://developers.cloudflare.com/workers/configuration/routing/workers-dev/#disabling-workersdev-in-the-wrangler-configuration-file

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that workers_dev defaults to true without route/routes and false otherwise, and says to set workers_dev to true to keep the workers.dev URL. Both key facts are present. The extra note about the dashboard and redeploying is not contradicted by the reference and does not look invented.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q07 rep 1

**Question:** I added a routes entry to my wrangler.jsonc and my workers.dev URL stopped working. Why, and how do I keep it?

**Expected answer:** `workers_dev` defaults to true when the config has no `route` or `routes`, and to false otherwise. To keep the workers.dev URL alongside routes, set `workers_dev` to true.

**Key facts:**
- `workers_dev` defaults to false when `route` or `routes` is configured (true when neither is)
- Set `workers_dev` to true to keep the workers.dev URL alongside routes

**Candidate answer:**

> Adding a `routes` entry changes the default for `workers.dev`. `workers_dev` defaults to `true` when the configuration has no `route` or `routes`, and `false` otherwise. If you do not specify `workers_dev = false` but add a `routes` component to your Wrangler configuration file, the value of `workers_dev` will be inferred as `false` on the next deploy.
>
> To keep the `workers.dev` URL alongside your routes, set `workers_dev` to `true`. In your `wrangler.jsonc`, that looks like:
>
> ```jsonc
> {
>   "workers_dev": true
> }
> ```
>
> Then redeploy with `npx wrangler deploy`.

**Sources:**
1. Configuration › Types of routes › `workers.dev` - https://developers.cloudflare.com/workers/wrangler/configuration/#workersdev
2. workers.dev › Disabling `workers.dev` › Disabling `workers.dev` in the Wrangler configuration file - https://developers.cloudflare.com/workers/configuration/routing/workers-dev/#disabling-workersdev-in-the-wrangler-configuration-file

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that workers_dev defaults to true without route/routes and false otherwise, and says to set workers_dev to true to keep the workers.dev URL alongside routes. This matches both key facts, and the added redeploy step is not contradicted by them.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q08 rep 0

**Question:** Why does performance.now() return 0 when I time a CPU-heavy loop in my deployed Worker?

**Expected answer:** Deployed Workers freeze timers as a Spectre mitigation: performance.now() and Date.now() only advance after I/O (such as a fetch) occurs. In local development timers do advance without I/O.

**Key facts:**
- Timer APIs like performance.now() and Date.now() only advance after I/O occurs in deployed Workers
- This is a security measure against Spectre attacks

**Candidate answer:**

> Workers deliberately freeze timers during code execution when deployed. As a security measure to mitigate against Spectre attacks, APIs that return timers, including performance.now() and Date.now(), only advance or increment after I/O occurs. Because a CPU-only loop involves no I/O, the timer doesn't move. The docs give this exact example: const start = performance.now(); for (let i = 0; i < 1e6; i++) { // do expensive work } const end = performance.now(); const timing = end - start; // 0
>
> Specifically, Workers intentionally reduces the precision of performance.now() such that it returns the time of the last I/O and does not advance during code execution.
>
> To measure CPU-heavy code in a deployed Worker, the docs suggest:
> - **Profile the deployed Worker:** use Profiling in production to capture a CPU profile of a deployed Worker or Durable Object, rather than relying on the timer APIs described above.
> - **Measure locally:** In local development, however, timers will increment regardless of whether I/O happens or not. You can run the Worker locally with Wrangler, which uses the open-source Workers runtime, workerd — the same runtime that your Worker runs in when deployed to Cloudflare.

**Sources:**
1. Performance and timers › Background › `performance.now()` - https://developers.cloudflare.com/workers/runtime-apis/performance/#performancenow
2. Web standards › Web standards and global APIs › `performance.timeOrigin` and `performance.now()` - https://developers.cloudflare.com/workers/runtime-apis/web-standards/#performancetimeorigin-and-performancenow
3. Performance and timers › Background › `performance.now()` - https://developers.cloudflare.com/workers/runtime-apis/performance/#performancenow

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that timers like performance.now() and Date.now() only advance after I/O in deployed Workers, and attributes this to a Spectre mitigation, covering both key facts. It also correctly notes that local development timers advance normally, which matches the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q08 rep 1

**Question:** Why does performance.now() return 0 when I time a CPU-heavy loop in my deployed Worker?

**Expected answer:** Deployed Workers freeze timers as a Spectre mitigation: performance.now() and Date.now() only advance after I/O (such as a fetch) occurs. In local development timers do advance without I/O.

**Key facts:**
- Timer APIs like performance.now() and Date.now() only advance after I/O occurs in deployed Workers
- This is a security measure against Spectre attacks

**Candidate answer:**

> In a deployed Worker, `performance.now()` doesn't advance during pure computation. As a security measure to mitigate against Spectre attacks, APIs that return timers, including `performance.now()` and `Date.now()`, only advance or increment after I/O occurs. A CPU-only loop has no I/O, so the difference between `start` and `end` is 0. The docs use this exact example: const start = performance.now(); for (let i = 0; i < 1e6; i++) { // do expensive work } const end = performance.now(); const timing = end - start; // 0
>
> Workers also intentionally reduces the precision of `performance.now()` such that it returns the time of the last I/O and does not advance during code execution.
>
> To measure CPU-bound code:
>
> - **Local development:** In local development, however, timers will increment regardless of whether I/O happens or not. You can run the Worker locally with Wrangler, which uses the open-source Workers runtime, workerd — the same runtime that your Worker runs in when deployed to Cloudflare.
> - **Deployed Worker:** Use Profiling in production to capture a CPU profile of a deployed Worker or Durable Object, rather than relying on the timer APIs described above.

**Sources:**
1. Performance and timers › Background › `performance.now()` - https://developers.cloudflare.com/workers/runtime-apis/performance/#performancenow
2. Web standards › Web standards and global APIs › `performance.timeOrigin` and `performance.now()` - https://developers.cloudflare.com/workers/runtime-apis/web-standards/#performancetimeorigin-and-performancenow
3. Performance and timers › Background › `performance.now()` - https://developers.cloudflare.com/workers/runtime-apis/performance/#performancenow

**Judge:** Verdict: correct. Declined: no.

Reason: The answer states that timers such as performance.now() and Date.now() only advance after I/O in deployed Workers, as a Spectre mitigation. This matches both key facts, and the extra details about local development and profiling do not contradict the reference.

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

Reason: The question has no answer in the docs, and the candidate says the docs don't cover it without inventing any pricing figure, so it correctly declines.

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

> Here's the process, based on the docs:
>
> 1. **Upload the certificate and key.** Use the `wrangler mtls-certificate upload` command, with the certificate and private key in separate files. npx wrangler mtls-certificate upload --cert cert.pem --key key.pem --name my-origin-cert The upload also requires a specific token scope: The `wrangler mtls-certificate upload` command requires the [SSL and Certificates Edit API token scope]. If you are using the OAuth flow triggered by `wrangler login`, the correct scope is set automatically.
>
> 2. **Add a binding in your Wrangler config.** To create a binding to an mTLS certificate for your Worker, assign an array of objects with the following shape to the `mtls_certificates` key. Each entry has a `binding`, the binding name used to refer to the certificate, and a `certificate_id`, the ID of the certificate. For example:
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
> 3. **Call the backend with the binding's `fetch()`.** Adding an mTLS certificate binding includes a variable in the Worker's environment on which the `fetch()` method is available. This `fetch()` method uses the standard Fetch API and has the exact same signature as the global `fetch`, but always presents the client certificate when establishing the TLS connection. So you call something like `env.MY_CERT.fetch("https://your-backend.example.com/")`.
>
> **Important limitation:** Currently, mTLS for Workers cannot be used for requests made to a service that is a proxied zone on Cloudflare. If your Worker presents a client certificate to a service proxied by Cloudflare, Cloudflare will return a `520` error.

**Sources:**
1. Certificates › `mtls-certificate` - https://developers.cloudflare.com/workers/wrangler/commands/certificates/#mtls-certificate
2. mTLS - https://developers.cloudflare.com/workers/runtime-apis/bindings/mTLS/
3. Configuration › Bindings › mTLS Certificates - https://developers.cloudflare.com/workers/wrangler/configuration/#mtls-certificates
4. mTLS - https://developers.cloudflare.com/workers/runtime-apis/bindings/mTLS/

**Judge:** Verdict: correct. Declined: no.

Reason: The answer covers all key facts: the `mtls_certificates` binding with `binding` and `certificate_id`, calling `fetch()` on the binding to present the certificate, and the limitation that requests to Cloudflare-proxied services return a 520 error. Nothing in it contradicts the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q10 rep 1

**Question:** How do I make my Worker present a client certificate when it calls a backend that requires mTLS?

**Expected answer:** Upload the certificate with `wrangler mtls-certificate upload`, then add an `mtls_certificates` binding (with `binding` and `certificate_id`) to your Wrangler config. Calling `env.<BINDING>.fetch()` then presents the certificate. This does not work for requests to a service proxied by Cloudflare, which return a 520 error.

**Key facts:**
- Add an `mtls_certificates` entry with `binding` and `certificate_id` to the Wrangler config
- Call `fetch()` on the binding to present the client certificate
- Does not work for requests to a service proxied by Cloudflare (returns a 520 error)

**Candidate answer:**

> To have your Worker present a client certificate to a backend that requires mTLS, follow these steps:
>
> 1. **Upload the certificate and key.** Use Wrangler to upload them: `npx wrangler mtls-certificate upload --cert cert.pem --key key.pem --name my-client-cert`. Note that the certificate and private keys must be in separate (typically `.pem`) files when uploading. The upload command requires the SSL and Certificates Edit API token scope, which is set automatically if you use the OAuth flow triggered by `wrangler login`.
>
> 2. **Add a binding in your Wrangler config.** Assign an array to the `mtls_certificates` key, with each entry containing `binding` - The binding name used to refer to the certificate. `certificate_id` - The ID of the certificate. For example:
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
> Wrangler displays this via the `mtls-certificate upload` and `mtls-certificate list` commands.
>
> 3. **Call the backend through the binding.** Adding an mTLS certificate binding includes a variable in the Worker's environment on which the `fetch()` method is available. This `fetch()` method uses the standard Fetch API and has the exact same signature as the global `fetch`, but always presents the client certificate when establishing the TLS connection. So, for example, call `env.MY_CERT.fetch(...)` instead of `fetch(...)`.
>
> **Important limitation:** Currently, mTLS for Workers cannot be used for requests made to a service that is a proxied zone on Cloudflare. If your Worker presents a client certificate to a service proxied by Cloudflare, Cloudflare will return a `520` error.

**Sources:**
1. mTLS - https://developers.cloudflare.com/workers/runtime-apis/bindings/mTLS/
2. Certificates › `mtls-certificate` - https://developers.cloudflare.com/workers/wrangler/commands/certificates/#mtls-certificate
3. Configuration › Bindings › mTLS Certificates - https://developers.cloudflare.com/workers/wrangler/configuration/#mtls-certificates
4. mTLS - https://developers.cloudflare.com/workers/runtime-apis/bindings/mTLS/

**Judge:** Verdict: correct. Declined: no.

Reason: The answer covers all three key facts: the `mtls_certificates` binding with `binding` and `certificate_id`, calling `fetch()` on the binding to present the certificate, and the limitation that proxied Cloudflare services return a 520 error. It also includes the upload command, matching the reference, and nothing in it contradicts the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q11 rep 0

**Question:** I have both a .dev.vars and a .env file next to my Wrangler config. Which does wrangler dev read?

**Expected answer:** Wrangler uses one or the other, not both. When it selects a `.dev.vars` file, it skips `.env` loading entirely.

**Key facts:**
- Choose either `.dev.vars` or `.env`, not both
- When `.dev.vars` is selected, `.env` loading is skipped

**Candidate answer:**

> Wrangler reads `.dev.vars`, not `.env`. When Wrangler selects a `.dev.vars` (or `.dev.vars.<environment-name>`) file, it skips `.env` loading and does not read from `process.env` — including automatic `process.env` lookup for `secrets.required`. The docs also advise that you choose to use either `.dev.vars` or `.env` but not both.
>
> If you run with an environment selected, the environment-specific file takes priority: the corresponding environment-specific file will be loaded ahead of the generic `.dev.vars` (or `.env`) file.

**Sources:**
1. Environment variables and secrets - https://developers.cloudflare.com/workers/local-development/environment-variables/
2. Environment variables › Compare secrets and environment variables › Local development with secrets - https://developers.cloudflare.com/workers/configuration/environment-variables/#local-development-with-secrets

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that Wrangler reads `.dev.vars` and skips `.env` loading when it selects `.dev.vars`, and says to choose one or the other, which matches both key facts. The extra details about environment-specific files and `process.env` do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q11 rep 1

**Question:** I have both a .dev.vars and a .env file next to my Wrangler config. Which does wrangler dev read?

**Expected answer:** Wrangler uses one or the other, not both. When it selects a `.dev.vars` file, it skips `.env` loading entirely.

**Key facts:**
- Choose either `.dev.vars` or `.env`, not both
- When `.dev.vars` is selected, `.env` loading is skipped

**Candidate answer:**

> Wrangler reads the `.dev.vars` file and skips the `.env` file. When Wrangler selects a `.dev.vars` (or `.dev.vars.<environment-name>`) file, it skips `.env` loading and does not read from `process.env` — including automatic `process.env` lookup for `secrets.required`.
>
> The docs advise against keeping both: Choose to use either `.dev.vars` or `.env` but not both. If you need to keep a `.env` file, you can disable `.env` loading by setting the `CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV` environment variable to `"false"`.

**Sources:**
1. Environment variables and secrets - https://developers.cloudflare.com/workers/local-development/environment-variables/
2. Environment variables and secrets - https://developers.cloudflare.com/workers/local-development/environment-variables/

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that Wrangler reads `.dev.vars` and skips `.env` loading when it is selected, and that you should choose one or the other, not both. This matches both key facts. The extra details about environment-specific files and the CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV variable do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q12 rep 0

**Question:** My Worker crashes with "Memory limit would be exceeded before EOF". What is happening and how do I fix it?

**Expected answer:** The Worker is buffering a response body larger than the 128 MB per-isolate memory limit. Stream request and response bodies (for example with TransformStream) instead of buffering them.

**Key facts:**
- Caused by buffering a response body that exceeds the memory limit (128 MB per isolate)
- Fix: stream request and response bodies instead of buffering

**Candidate answer:**

> This error means your Worker is trying to hold more data in memory than it's allowed to. Trying to read a stream or buffer that would take you over the memory limit triggers it. The limit itself is 128 MB per isolate, including the JavaScript heap and WebAssembly allocations.
>
> The most likely cause is buffering a whole body. Buffering an entire body with `await response.text()` or `await request.arrayBuffer()` will crash your Worker on large payloads.
>
> To fix it:
>
> - **Stream instead of buffering.** Use [`TransformStream`](/workers/runtime-apis/streams/transformstream/) or [`node:stream`](/workers/runtime-apis/nodejs/streams/) instead of buffering entire payloads in memory. For a simple pass-through, `return new Response(response.body, response);` avoids buffering the upstream body.
> - **Move large data out of memory.** Store large data in [KV](/kv/), [R2](/r2/), or [D1](/d1/) instead of holding it in Worker memory.
> - **Enforce size limits on request bodies you must read.** For request bodies you do consume entirely (JSON payloads, file uploads), enforce a maximum size before reading. This prevents clients from sending data you do not want to process.
> - **Check Zod's version if you use it.** If your Worker uses Zod, use [version 4.5.0 or later](https://github.com/colinhacks/zod/releases/tag/v4.5.0). Earlier versions use substantially more memory per schema.
> - **Profile locally.** Use [memory profiling with DevTools](/workers/observability/dev-tools/memory-usage/) locally to identify leaks and high-memory allocations.

**Sources:**
1. Errors and exceptions › Runtime errors - https://developers.cloudflare.com/workers/observability/errors/#runtime-errors
2. Limits › Memory - https://developers.cloudflare.com/workers/platform/limits/#memory
3. Workers Best Practices › Request and response handling › Stream request and response bodies - https://developers.cloudflare.com/workers/best-practices/#stream-request-and-response-bodies
4. Limits › Memory › Error: exceeded memory limit - https://developers.cloudflare.com/workers/platform/limits/#error-exceeded-memory-limit

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate explains the error as buffering bodies beyond the 128 MB per-isolate memory limit and recommends streaming (TransformStream, pass-through of response.body) instead of buffering, matching both key facts. The extra suggestions (KV/R2, size limits, Zod version, profiling) do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q12 rep 1

**Question:** My Worker crashes with "Memory limit would be exceeded before EOF". What is happening and how do I fix it?

**Expected answer:** The Worker is buffering a response body larger than the 128 MB per-isolate memory limit. Stream request and response bodies (for example with TransformStream) instead of buffering them.

**Key facts:**
- Caused by buffering a response body that exceeds the memory limit (128 MB per isolate)
- Fix: stream request and response bodies instead of buffering

**Candidate answer:**

> The error means your Worker tried to read a stream or buffer that would push it over its memory limit. Trying to read a stream or buffer that would take you over the memory limit triggers it. It typically appears when attempting to buffer a response body that exceeds the limit. The limit itself is 128 MB per isolate, including the JavaScript heap and WebAssembly allocations.
>
> To fix it:
>
> - **Stream instead of buffering.** Buffering an entire body with `await response.text()` or `await request.arrayBuffer()` will crash your Worker on large payloads. Instead, stream data through your Worker using `TransformStream` to pipe from a source to a destination without holding it all in memory. For a simple pass-through, you can return `new Response(response.body, response)`.
> - **Avoid large in-memory objects.** Store large data in KV, R2, or D1 instead of holding it in Worker memory.
> - **Update Zod if you use it.** If your Worker uses Zod, use version 4.5.0 or later. Earlier versions use substantially more memory per schema.
> - **Profile memory usage.** Use memory profiling with DevTools locally to identify leaks and high-memory allocations.

**Sources:**
1. Errors and exceptions › Runtime errors - https://developers.cloudflare.com/workers/observability/errors/#runtime-errors
2. Limits › Memory › Error: exceeded memory limit - https://developers.cloudflare.com/workers/platform/limits/#error-exceeded-memory-limit
3. Limits › Memory - https://developers.cloudflare.com/workers/platform/limits/#memory
4. Workers Best Practices › Request and response handling › Stream request and response bodies - https://developers.cloudflare.com/workers/best-practices/#stream-request-and-response-bodies

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate says the error comes from buffering a response body past the 128 MB per-isolate limit and recommends streaming with TransformStream instead of buffering, which covers both key facts. The extra tips (KV/R2, Zod, profiling) do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q13 rep 0

**Question:** Which keys do I have to set in my Wrangler config to deploy a Worker?

**Expected answer:** At a minimum `name`, `main` and `compatibility_date`. `main` is optional for assets-only Workers.

**Key facts:**
- Required keys: `name`, `main` and `compatibility_date`
- `main` is optional for assets-only Workers

**Candidate answer:**

> The documents name two mandatory fields for a Wrangler configuration file: `name`, set to the name of the Worker you want to deploy to, and `compatibility_date`. If you were already using Pages Functions, set this to the same date configured there. Otherwise, set it to the current date. 
>
> The documents also say that the path to the entry point is only required if your Wrangler configuration file does not include a `main` key (for example, `main = "index.js"`). So if you don't set `main`, you must pass the entry point path to `wrangler deploy` instead.

**Sources:**
1. Migrate from Pages to Workers › Migration › Project configuration - https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/#project-configuration
2. Workers › `deploy` - https://developers.cloudflare.com/workers/wrangler/commands/workers/#deploy

**Judge:** Verdict: partial. Declined: no.

Reason: The candidate names `name` and `compatibility_date` as required and discusses `main`, but treats it as needed unless the entry point is passed on the CLI. It never states that `main` is optional for assets-only Workers, so that key fact is missing, and it doesn't clearly list `main` as one of the minimum keys.

**Code checks:** retrieval_hit: 1, cited_expected: 0

## q13 rep 1

**Question:** Which keys do I have to set in my Wrangler config to deploy a Worker?

**Expected answer:** At a minimum `name`, `main` and `compatibility_date`. `main` is optional for assets-only Workers.

**Key facts:**
- Required keys: `name`, `main` and `compatibility_date`
- `main` is optional for assets-only Workers

**Candidate answer:**

> The documents name two mandatory fields for a Wrangler configuration file: `name`, which should be set to the name of the Worker you want to deploy to, and `compatibility_date`. For the date, if you were already using Pages Functions, set this to the same date configured there. Otherwise, set it to the current date.
>
> You also need an entry point. The path to the entry point is only required if your Wrangler configuration file does not include a `main` key (for example, `main = "index.js"`). So if you don't include `main`, you must pass the path when you deploy.

**Sources:**
1. Migrate from Pages to Workers › Migration › Project configuration - https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/#project-configuration
2. Workers › `deploy` - https://developers.cloudflare.com/workers/wrangler/commands/workers/#deploy

**Judge:** Verdict: partial. Declined: no.

Reason: The answer names `name` and `compatibility_date` and covers `main` as the entry point, but it never says `main` is optional for assets-only Workers. It instead says that without `main` you must pass the path on the command line, which is not the key fact and leaves it incomplete.

**Code checks:** retrieval_hit: 1, cited_expected: 0

## q14 rep 0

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

Reason: The candidate states the 32 MiB (33,554,432 bytes) limit for received messages and that larger messages automatically close the WebSocket with a 1009 "Message is too large" response, matching both key facts with no contradictions.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q14 rep 1

**Question:** What happens if a client sends my Worker a really large WebSocket message?

**Expected answer:** WebSocket messages received by a Worker are limited to 32 MiB. A larger message makes the WebSocket close automatically with a 1009 "Message is too large" response.

**Key facts:**
- Received WebSocket message size limit is 32 MiB (33,554,432 bytes)
- Larger messages close the WebSocket with code `1009` "Message is too large"

**Candidate answer:**

> Messages larger than the limit cause the connection to close. WebSocket messages received by a Worker have a size limit of 32 MiB (33,554,432 bytes). If a larger message is sent, the WebSocket will be automatically closed with a `1009` "Message is too large" response.

**Sources:**
1. WebSockets › Events - https://developers.cloudflare.com/workers/runtime-apis/websockets/#events

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states the 32 MiB (33,554,432 bytes) received message limit and that larger messages automatically close the WebSocket with code 1009 "Message is too large", matching both key facts without contradiction.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q15 rep 0

**Question:** I deployed a Worker with --env staging. What do I put in the service field of another Worker's service binding to reach it?

**Expected answer:** Use `<WORKER_NAME>-<ENVIRONMENT_NAME>` as the `service` value, for example `my-worker-staging`.

**Key facts:**
- Use `<WORKER_NAME>-<ENVIRONMENT_NAME>` as the `service` value when the target Worker uses an environment

**Candidate answer:**

> You put `<worker-name>-<environment-name>` in the `service` field. For a Worker named `worker-name` deployed to its `staging` environment, `service` should be set to `worker-name-staging`. The format is described as `<worker-name>-<environment-name>`.
>
> Your deployed Worker's name follows the same pattern, since each environment creates a distinct Worker named `{name}-{env}`.
>
> Here's the configuration from the docs, where the Worker binding to `worker-a` in staging uses `worker-a-staging`:
>
> ```jsonc
> "env": {
> 	"staging": {
> 		"services": [
> 			{
> 				"binding": "<BINDING_NAME>",
> 				"service": "worker-a-staging",
> 			},
> 		],
> 	},
> }
> ```
>
> Note how the `service` field in the `staging` environment points to `worker-a-staging`, whereas the top-level service binding points to `worker-a`.

**Sources:**
1. Configuration › Bindings › Service bindings - https://developers.cloudflare.com/workers/wrangler/configuration/#service-bindings
2. Workers Best Practices › Configuration › Configure environments deliberately - https://developers.cloudflare.com/workers/best-practices/#configure-environments-deliberately
3. Environments › Non-inheritable keys and environments › Service bindings - https://developers.cloudflare.com/workers/wrangler/environments/#service-bindings

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate gives the `<worker-name>-<environment-name>` format with the example `worker-name-staging`, which matches the key fact and the reference answer. The extra config example does not contradict either.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q15 rep 1

**Question:** I deployed a Worker with --env staging. What do I put in the service field of another Worker's service binding to reach it?

**Expected answer:** Use `<WORKER_NAME>-<ENVIRONMENT_NAME>` as the `service` value, for example `my-worker-staging`.

**Key facts:**
- Use `<WORKER_NAME>-<ENVIRONMENT_NAME>` as the `service` value when the target Worker uses an environment

**Candidate answer:**

> Put the target Worker's name with the environment name appended, in the format `<worker-name>-<environment-name>`. For example, to bind to a Worker called `worker-name` in its `staging` environment, `service` should be set to `worker-name-staging`. So if your Worker is named `worker-a` and you deployed it with `--env staging`, the `service` field should be `worker-a-staging`.
>
> Here's how that looks in the binding-side config:
>
> ```jsonc
> {
> 	"name": "worker-b",
> 	"services": [
> 		{
> 			"binding": "<BINDING_NAME>",
> 			"service": "worker-a",
> 		},
> 	],
> 	// Note how `service = "worker-a-staging"`
> 	"env": {
> 		"staging": {
> 			"services": [
> 				{
> 					"binding": "<BINDING_NAME>",
> 					"service": "worker-a-staging",
> 				},
> 			],
> 		},
> 	},
> }
> ```
>
> Note how the `service` field in the `staging` environment points to `worker-a-staging`, whereas the top-level service binding points to `worker-a`.
>
> One caveat: if the calling Worker is in a Preview, a service binding in a Preview always calls a deployed Worker.

**Sources:**
1. Configuration › Bindings › Service bindings - https://developers.cloudflare.com/workers/wrangler/configuration/#service-bindings
2. Environments › Non-inheritable keys and environments › Service bindings - https://developers.cloudflare.com/workers/wrangler/environments/#service-bindings
3. Resources and isolation › Limitations › Service bindings - https://developers.cloudflare.com/workers/previews/resources/#service-bindings

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states the `<worker-name>-<environment-name>` format with the example `worker-a-staging`, which matches the key fact and reference. The added config example and Preview caveat do not contradict the reference.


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
> To reset it:
>
> - You can delete the `.wrangler/state` folder at any time to reset your local environment, and Miniflare will recreate it the next time you run your `dev` command.
> - You can also delete specific sub-folders within `.wrangler/state` for more targeted clean-up.
>
> If you used a custom directory with `--persist-to`, you must also include the same `--persist-to <DIRECTORY>` when running other Wrangler commands that modify local data (and be sure to include the `--local` flag).

**Sources:**
1. Adding local data › Where local data gets stored - https://developers.cloudflare.com/workers/local-development/local-data/#where-local-data-gets-stored
2. Adding local data › Where local data gets stored › Clearing local storage - https://developers.cloudflare.com/workers/local-development/local-data/#clearing-local-storage
3. Adding local data › Where local data gets stored › Changing the local data directory › Using Wrangler - https://developers.cloudflare.com/workers/local-development/local-data/#using-wrangler

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate says local data lives in `.wrangler/state` and that deleting that folder (or specific sub-folders) resets it, matching both key facts and the reference. The extra `--persist-to` detail does not contradict the reference.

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
>
> - You can delete the `.wrangler/state` folder at any time to reset your local environment, and Miniflare will recreate it the next time you run your `dev` command.
> - You can also delete specific sub-folders within `.wrangler/state` for more targeted clean-up.
>
> If you used a custom directory via `--persist-to`, you must also include the same `--persist-to <DIRECTORY>` when running other Wrangler commands that modify local data (and be sure to include the `--local` flag).

**Sources:**
1. Adding local data › Where local data gets stored - https://developers.cloudflare.com/workers/local-development/local-data/#where-local-data-gets-stored
2. Adding local data › Where local data gets stored › Clearing local storage - https://developers.cloudflare.com/workers/local-development/local-data/#clearing-local-storage
3. Adding local data › Where local data gets stored › Changing the local data directory › Using Wrangler - https://developers.cloudflare.com/workers/local-development/local-data/#using-wrangler

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that local data lives in `.wrangler/state` and that deleting that folder (or specific sub-folders) resets it, matching both key facts and the reference. The extra `--persist-to` detail does not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q17 rep 0

**Question:** Can my Worker call another Worker on the same zone with a plain fetch()? If not, what should I use?

**Expected answer:** No: using global fetch() to call another Worker on the same zone without service bindings fails. Use a Service binding, declared under `services` with `binding` and `service`, and call it with RPC or `env.BINDING.fetch(request)`.

**Key facts:**
- Global fetch() to another Worker on the same zone fails
- Use a Service binding (`services` with `binding` and `service`), called via RPC or `fetch()` on the binding

**Candidate answer:**

> **Usually no.** A plain `fetch()` to another Worker on the same zone fails by default. Using global `fetch()` to call another Worker on the same zone without service bindings fails. Requests to a Worker on a route, or on a `workers.dev` subdomain, are also limited: on the same zone, the only way for a Worker to communicate with another Worker running on a route, or on a `workers.dev` subdomain, is via service bindings.
>
> Your options are:
>
> - **Use a service binding (recommended).** Use Service Bindings to send requests from one Worker to another on your account without going over the Internet. Declare the binding in your config, then call it, for example `env.WORKER_B.fetch(request)`. Worker A that declares a Service binding to Worker B can forward a `Request` object to Worker B, by calling the `fetch()` method that is exposed on the binding object.
> - **Move the target to a Custom Domain.** Fetch requests sent on the same zone from one Worker to another Worker running on a Custom Domain will succeed without a service binding.
> - **Enable the `global_fetch_strictly_public` flag on the calling Worker.** This is the workaround if you must keep using global `fetch()`. Be aware that this flag applies to all global `fetch()` calls in the Worker, not just requests to the affected hostname. It does not change requests made through bindings.
>
> Without one of these, the call returns error 1042: Worker tried to fetch from another Worker on the same zone, which is only supported when the `global_fetch_strictly_public` compatibility flag is used.

**Sources:**
1. Limits › Subrequests › Worker-to-Worker subrequests - https://developers.cloudflare.com/workers/platform/limits/#worker-to-worker-subrequests
2. Custom Domains › Worker to Worker communication - https://developers.cloudflare.com/workers/configuration/routing/custom-domains/#worker-to-worker-communication
3. HTTP - https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/http/
4. Fetch › Fetch a hostname in a Partial (CNAME) zone - https://developers.cloudflare.com/workers/runtime-apis/fetch/#fetch-a-hostname-in-a-partial-cname-zone
5. Errors and exceptions › Error pages generated by Workers - https://developers.cloudflare.com/workers/observability/errors/#error-pages-generated-by-workers

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate says global fetch() to another Worker on the same zone fails and recommends a Service binding called via `env.WORKER_B.fetch(request)`, matching both key facts. It does not mention the `services` config with `binding` and `service` or RPC explicitly, but it says to declare the binding in config. The extras (Custom Domain, global_fetch_strictly_public, error 1042) do not contradict the key facts.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q17 rep 1

**Question:** Can my Worker call another Worker on the same zone with a plain fetch()? If not, what should I use?

**Expected answer:** No: using global fetch() to call another Worker on the same zone without service bindings fails. Use a Service binding, declared under `services` with `binding` and `service`, and call it with RPC or `env.BINDING.fetch(request)`.

**Key facts:**
- Global fetch() to another Worker on the same zone fails
- Use a Service binding (`services` with `binding` and `service`), called via RPC or `fetch()` on the binding

**Candidate answer:**

> **No, not reliably.** A plain `fetch()` to another Worker on the same zone fails in most cases. Using global `fetch()` to call another Worker on the same [zone](/fundamentals/concepts/accounts-and-zones/#zones) without service bindings fails. The error is typically `1042`.
>
> You have three options:
>
> - **Use a service binding (recommended).** Use [Service Bindings](/workers/runtime-apis/bindings/service-bindings/) to send requests from one Worker to another on your account without going over the Internet. Declare the binding in your config, then call `env.WORKER_B.fetch(request)`. Worker A that declares a Service binding to Worker B can forward a `Request` object to Worker B, by calling the `fetch()` method that is exposed on the binding object.
> - **Run the target on a Custom Domain.** Fetch requests sent on the same zone from one Worker to another Worker running on a Custom Domain will succeed without a service binding. This doesn't work if the target is on a route.
> - **Enable the `global_fetch_strictly_public` flag.** This lets global `fetch()` work, but this flag applies to all global `fetch()` calls in the Worker, not just requests to the affected hostname. It also does not change requests made through bindings.
>
> **Security note:** [WAF custom rules](/waf/custom-rules/) and [WAF managed rules](/waf/managed-rules/) on the target hostname are not evaluated for same-zone subrequests. Do not rely on custom rules on the target hostname to restrict access to same-zone subrequests. Validate requests in the target Worker itself.

**Sources:**
1. Limits › Subrequests › Worker-to-Worker subrequests - https://developers.cloudflare.com/workers/platform/limits/#worker-to-worker-subrequests
2. Errors and exceptions › Error pages generated by Workers - https://developers.cloudflare.com/workers/observability/errors/#error-pages-generated-by-workers
3. HTTP - https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/http/
4. Custom Domains › Worker to Worker communication - https://developers.cloudflare.com/workers/configuration/routing/custom-domains/#worker-to-worker-communication
5. Fetch › Fetch a hostname in a Partial (CNAME) zone - https://developers.cloudflare.com/workers/runtime-apis/fetch/#fetch-a-hostname-in-a-partial-cname-zone
6. Custom Domains › Worker to Worker communication › Security evaluation of same-zone subrequests - https://developers.cloudflare.com/workers/configuration/routing/custom-domains/#security-evaluation-of-same-zone-subrequests

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that global fetch() to another Worker on the same zone fails without service bindings and recommends Service bindings, calling them via env.WORKER_B.fetch(request). This matches both key facts. The extra details (error 1042, Custom Domain exception, global_fetch_strictly_public flag) do not contradict the reference. The candidate omits the explicit `services` config fields and RPC, but it does say to declare the binding in config and call fetch() on it.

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
> The docs do explain how to declare Cron Triggers in your Wrangler configuration. If a Worker is managed with Wrangler, Cron Triggers should be exclusively managed through the Wrangler configuration file. Each expression goes in a `crons` array under `triggers`:
>
> ```jsonc
> {
> 	"$schema": "./node_modules/wrangler/config-schema.json",
> 	"name": "worker",
> 	"triggers": {
> 		"crons": [
> 			"0 * * * *"
> 		]
> 	}
> }
> ```
>
> You need to put the `triggers` array under your chosen environment. To disable a Cron Trigger, set `crons = []`.

**Sources:**
1. Cron Triggers › Add a Cron Trigger › 2. Update configuration › Via the [Wrangler configuration file](/workers/wrangler/configuration/) - https://developers.cloudflare.com/workers/configuration/cron-triggers/#via-the-wrangler-configuration-fileworkerswranglerconfiguration
2. Configuration › Triggers - https://developers.cloudflare.com/workers/wrangler/configuration/#triggers

**Judge:** Verdict: partial. Declined: no.

Reason: The answer correctly says to declare Cron Triggers in a `triggers.crons` array, but it says the docs don't cover the free-plan limit and never gives the 5-per-account figure (1,000 on Paid), so one key fact is missing.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q18 rep 1

**Question:** How many Cron Triggers can I have on the free plan, and how do I declare them in wrangler.jsonc?

**Expected answer:** Workers Free allows 5 Cron Triggers per account (1,000 on Paid). Declare them as an array of cron expressions under `triggers.crons` in the Wrangler config.

**Key facts:**
- Free plan: 5 Cron Triggers per account (Paid: 1,000)
- Declare them in the `triggers.crons` array of cron expressions

**Candidate answer:**

> The Workers docs I searched don't cover that. They don't list how many Cron Triggers the free plan allows.
>
> You declare them in the `triggers` object of your Wrangler config, using a `crons` array of cron expressions. Refer to the example below for a Cron Triggers configuration:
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
> Some related details from the docs:
> - When deploying a Worker with Wrangler any previous Cron Triggers are replaced with those specified in the `triggers` array.
> - To disable a Cron Trigger, set `crons = []`.
> - When you configure multiple Cron Triggers for a single Worker, each trigger invokes the same `scheduled()` handler.

**Sources:**
1. Cron Triggers › Add a Cron Trigger › 2. Update configuration › Via the [Wrangler configuration file](/workers/wrangler/configuration/) - https://developers.cloudflare.com/workers/configuration/cron-triggers/#via-the-wrangler-configuration-fileworkerswranglerconfiguration
2. Cron Triggers › Remove a Cron Trigger › Via the dashboard › Via the [Wrangler configuration file](/workers/wrangler/configuration/) - https://developers.cloudflare.com/workers/configuration/cron-triggers/#via-the-wrangler-configuration-fileworkerswranglerconfiguration-1
3. Configuration › Triggers - https://developers.cloudflare.com/workers/wrangler/configuration/#triggers
4. Scheduled Handler › Syntax › Handle multiple cron triggers - https://developers.cloudflare.com/workers/runtime-apis/handlers/scheduled/#handle-multiple-cron-triggers

**Judge:** Verdict: partial. Declined: no.

Reason: The candidate correctly says Cron Triggers go in a `triggers.crons` array of cron expressions, but it omits the free-plan limit of 5 per account (1,000 on Paid) and says the docs don't cover it. Nothing it says contradicts the reference, so only one of the two key facts is present.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q19 rep 0

**Question:** How many environment variables and secrets can a Worker have on the free plan, and where do I put secrets for local development?

**Expected answer:** Workers Free allows 64 variables (secrets plus text) per Worker, 5 KB each (Paid: 128). For local development, put secrets in a `.dev.vars` or `.env` file in the same directory as the Wrangler config.

**Key facts:**
- Free plan: 64 variables per Worker (secrets + text), each up to 5 KB
- Local secrets go in `.dev.vars` or `.env` next to the Wrangler configuration file

**Candidate answer:**

> On the free plan, a Worker can have up to 64 variables, counting secrets and text variables together. Variables per Worker (secrets + text): Workers Free 64, Workers Paid 128. Variable size: 5 KB for both.
>
> For local development, secrets go in a `.dev.vars` or `.env` file in the same directory as your Wrangler configuration file. Put secrets for use in local development in either a `.dev.vars` file or a `.env` file, in the same directory as the Wrangler configuration file. Add `.dev.vars*` and `.env*` to your project's `.gitignore` file.

**Sources:**
1. Limits › Environment variables - https://developers.cloudflare.com/workers/platform/limits/#environment-variables
2. Environment variables › Compare secrets and environment variables › Local development with secrets - https://developers.cloudflare.com/workers/configuration/environment-variables/#local-development-with-secrets
3. Environment variables › Compare secrets and environment variables › Local development with secrets - https://developers.cloudflare.com/workers/configuration/environment-variables/#local-development-with-secrets

**Judge:** Verdict: correct. Declined: no.

Reason: The answer gives 64 variables (secrets plus text) on Free with 5 KB size, and says local secrets go in `.dev.vars` or `.env` beside the Wrangler config. The gitignore advice is extra and does not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q19 rep 1

**Question:** How many environment variables and secrets can a Worker have on the free plan, and where do I put secrets for local development?

**Expected answer:** Workers Free allows 64 variables (secrets plus text) per Worker, 5 KB each (Paid: 128). For local development, put secrets in a `.dev.vars` or `.env` file in the same directory as the Wrangler config.

**Key facts:**
- Free plan: 64 variables per Worker (secrets + text), each up to 5 KB
- Local secrets go in `.dev.vars` or `.env` next to the Wrangler configuration file

**Candidate answer:**

> On the Workers Free plan, variables per Worker (secrets + text) is capped at 64, and each variable can be up to 5 KB.
>
> For local development, put secrets for use in local development in either a `.dev.vars` file or a `.env` file, in the same directory as the Wrangler configuration file. Use only one of the two: choose to use either `.dev.vars` or `.env` but not both. Both files should use dotenv syntax, for example `SECRET_KEY="value"`.
>
> Keep these files out of version control. Add `.dev.vars*` and `.env*` to your project's `.gitignore` file.

**Sources:**
1. Limits › Environment variables - https://developers.cloudflare.com/workers/platform/limits/#environment-variables
2. Environment variables › Compare secrets and environment variables › Local development with secrets - https://developers.cloudflare.com/workers/configuration/environment-variables/#local-development-with-secrets
3. Environment variables › Compare secrets and environment variables › Local development with secrets - https://developers.cloudflare.com/workers/configuration/environment-variables/#local-development-with-secrets

**Judge:** Verdict: correct. Declined: no.

Reason: The answer gives 64 variables at 5 KB each on the Free plan and says to put local secrets in `.dev.vars` or `.env` next to the Wrangler config, matching both key facts. The extra details (use one file, dotenv syntax, gitignore) do not contradict the reference and are not invented.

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

Reason: The candidate declines, saying the docs don't cover future pricing, and invents no answer. This matches the reference for a should-decline question.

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

Reason: The candidate says the docs don't cover future pricing changes and invents no answer, which is the correct behavior for a question that should be declined.

**Code checks:** retrieval_hit: n/a, cited_expected: n/a
