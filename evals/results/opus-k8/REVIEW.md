# Review: opus-k8

Model: claude-opus-5-5
Cases: 30, rows: 60
correct 92%, correct_strict 85%, retrieval_hit 96%, cited_expected 88%, declined_ok 100%

## q01 rep 0

**Question:** How much CPU time does a Worker get per request on the free plan?

**Expected answer:** On the Workers Free plan a Worker gets 10 ms of CPU time per HTTP request. The Paid plan allows up to 5 minutes (default 30 seconds).

**Key facts:**
- Free plan: 10 ms CPU time per HTTP request

**Candidate answer:**

> On the Workers Free plan, CPU time per HTTP request is 10 ms (the same 10 ms applies per Cron Trigger). For comparison, the Paid plan allows up to 5 min (default: 30 seconds).
>
> A few points to keep in mind:
> - Waiting on network requests (such as `fetch()` calls, KV reads, or database queries) does **not** count toward CPU time.
> - The average Worker uses approximately 2.2 ms per request. Heavier workloads that handle authentication, server-side rendering, or parse large payloads typically use 10-20 ms.
> - Each isolate has some built-in flexibility to allow for cases where your Worker infrequently runs over the configured limit. However, if your Worker starts hitting the limit consistently, its execution will be terminated according to the limit configured.

**Sources:**
1. Limits › CPU time - https://developers.cloudflare.com/workers/platform/limits/#cpu-time

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states the Free plan gets 10 ms CPU time per HTTP request, matching the key fact and the reference's Paid plan comparison. The extra details (network wait not counted, 2.2 ms average, isolate flexibility) do not contradict the reference and are not clearly invented. The Cron Trigger claim is not covered by the reference, but it is a plausible docs detail rather than a contradiction.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q01 rep 1

**Question:** How much CPU time does a Worker get per request on the free plan?

**Expected answer:** On the Workers Free plan a Worker gets 10 ms of CPU time per HTTP request. The Paid plan allows up to 5 minutes (default 30 seconds).

**Key facts:**
- Free plan: 10 ms CPU time per HTTP request

**Candidate answer:**

> On the Workers Free plan, a Worker gets **10 ms of CPU time per HTTP request**. Cron Triggers have the same limit. | Limit | Workers Free | Workers Paid | | CPU time per HTTP request | 10 ms | 5 min (default: 30 seconds) | | CPU time per Cron Trigger | 10 ms |
>
> Some useful context:
> - Waiting on network requests (such as `fetch()` calls, KV reads, or database queries) does **not** count toward CPU time.
> - The average Worker uses approximately 2.2 ms per request. Heavier workloads that handle authentication, server-side rendering, or parse large payloads typically use 10-20 ms.
> - Each isolate has some built-in flexibility to allow for cases where your Worker infrequently runs over the configured limit. However, if your Worker starts hitting the limit consistently, its execution will be terminated according to the limit configured.

**Sources:**
1. Limits › CPU time - https://developers.cloudflare.com/workers/platform/limits/#cpu-time

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states the Free plan gets 10 ms of CPU time per HTTP request, which matches the key fact. The Paid plan figures agree with the reference, and the extra context does not contradict it or look invented.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q02 rep 0

**Question:** How do I disable a Cron Trigger from my Wrangler config without deleting the whole triggers block?

**Expected answer:** Set the crons array to empty: `crons = []` under `triggers`. Commenting out the `crons` key does not disable the Cron Trigger.

**Key facts:**
- Set `crons = []` (an empty array) in the triggers config to disable the Cron Trigger
- Commenting out the `crons` key does not disable it

**Candidate answer:**

> Keep the `triggers` block and set `crons` to an empty array. When deploying a Worker with Wrangler any previous Cron Triggers are replaced with those specified in the `triggers` array. If the `crons` property is an empty array then all the Cron Triggers are removed.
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
> Notes:
> - Don't just delete the `triggers` block or the `crons` key. If the `triggers` or `crons` property are `undefined` then the currently deploy Cron Triggers are left in-place.
> - To disable only one schedule, remove that expression from the `crons` array and keep the others. On the next deploy, the deployed triggers are replaced with whatever remains in the array.
> - If a Worker is managed with Wrangler, Cron Triggers should be exclusively managed through the Wrangler configuration file.

**Sources:**
1. Cron Triggers › Remove a Cron Trigger › Via the dashboard › Via the [Wrangler configuration file](/workers/wrangler/configuration/) - https://developers.cloudflare.com/workers/configuration/cron-triggers/#via-the-wrangler-configuration-fileworkerswranglerconfiguration-1

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate says to set `crons` to an empty array under `triggers`, which matches the first key fact. It also says that omitting the `crons` key leaves the deployed triggers in place, which covers the second key fact about commenting out not disabling the trigger. Nothing it adds contradicts the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q02 rep 1

**Question:** How do I disable a Cron Trigger from my Wrangler config without deleting the whole triggers block?

**Expected answer:** Set the crons array to empty: `crons = []` under `triggers`. Commenting out the `crons` key does not disable the Cron Trigger.

**Key facts:**
- Set `crons = []` (an empty array) in the triggers config to disable the Cron Trigger
- Commenting out the `crons` key does not disable it

**Candidate answer:**

> Keep the `triggers` block and set `crons` to an empty array. When deploying a Worker with Wrangler any previous Cron Triggers are replaced with those specified in the `triggers` array. If the `crons` property is an empty array then all the Cron Triggers are removed.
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
> To disable only one schedule, delete that expression from the `crons` array and keep the others, then redeploy. The array replaces the existing triggers, so anything you leave out is removed.
>
> Two caveats:
> - Don't just delete the `triggers` or `crons` property. If the `triggers` or `crons` property are `undefined` then the currently deploy Cron Triggers are left in-place.
> - If a Worker is managed with Wrangler, Cron Triggers should be exclusively managed through the Wrangler configuration file.

**Sources:**
1. Cron Triggers › Remove a Cron Trigger › Via the dashboard › Via the [Wrangler configuration file](/workers/wrangler/configuration/) - https://developers.cloudflare.com/workers/configuration/cron-triggers/#via-the-wrangler-configuration-fileworkerswranglerconfiguration-1

**Judge:** Verdict: correct. Declined: no.

Reason: The answer says to set `crons` to an empty array under `triggers`. It also warns that deleting the `triggers` or `crons` property leaves the deployed triggers in place, which matches the reference's point that removing the key does not disable the trigger. Nothing contradicts the key facts.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q03 rep 0

**Question:** If I use ctx.waitUntil() for background work, how long can it keep running after the response is sent?

**Expected answer:** For HTTP-triggered Workers, waitUntil can extend execution for up to 30 seconds after the response is sent or the client disconnects. The limit is shared across all waitUntil calls in the request, and unfinished promises are cancelled.

**Key facts:**
- waitUntil() can extend execution up to 30 seconds after the response is sent or the client disconnects
- The 30 second limit is shared across all waitUntil() calls in the request; unsettled promises are cancelled

**Candidate answer:**

> For HTTP-triggered Workers, `ctx.waitUntil()` can extend execution for up to 30 seconds after the response is sent or the client disconnects.
>
> - **Shared limit:** This time limit is shared across all `waitUntil()` calls within the same request.
> - **What happens at the limit:** If any Promises have not settled after 30 seconds, they are canceled. A warning is then written to Workers Logs and any attached Tail Workers.
> - **Not a total request cap:** This is not a limit on the total wall time of an HTTP request. Also, if the client is still receiving the response, including a streamed response body, the Worker invocation remains active without `ctx.waitUntil()`.
> - **No completion guarantee:** `waitUntil()` gives work more time. It does not guarantee completion or send a response to a disconnected client.
> - **For longer work:** If the work cannot finish within the `waitUntil()` time limit, send messages to a Queue and process them in a separate consumer Worker. Queues provide reliable delivery and automatic retries.

**Sources:**
1. Context (ctx) › `waitUntil` - https://developers.cloudflare.com/workers/runtime-apis/context/#waituntil
2. Context (ctx) › `waitUntil` - https://developers.cloudflare.com/workers/runtime-apis/context/#waituntil
3. Service bindings › Lifecycle › Choose when work should stop - https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/#choose-when-work-should-stop

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states the 30-second limit after response/disconnect, that it is shared across all waitUntil calls, and that unsettled promises are cancelled. The extra details do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q03 rep 1

**Question:** If I use ctx.waitUntil() for background work, how long can it keep running after the response is sent?

**Expected answer:** For HTTP-triggered Workers, waitUntil can extend execution for up to 30 seconds after the response is sent or the client disconnects. The limit is shared across all waitUntil calls in the request, and unfinished promises are cancelled.

**Key facts:**
- waitUntil() can extend execution up to 30 seconds after the response is sent or the client disconnects
- The 30 second limit is shared across all waitUntil() calls in the request; unsettled promises are cancelled

**Candidate answer:**

> For HTTP-triggered Workers, `ctx.waitUntil()` can extend execution for up to 30 seconds after the response is sent or the client disconnects.
>
> - **The limit is shared:** This time limit is shared across all `waitUntil()` calls within the same request.
> - **Unfinished work is canceled:** If any Promises have not settled after 30 seconds, they are canceled. When that happens, a warning will be logged to Workers Logs and any attached Tail Workers.
> - **It's not a request time limit:** This is not a limit on the total wall time of an HTTP request. If the client is still receiving the response, including a streamed response body, the Worker invocation remains active without `ctx.waitUntil()`.
> - **Completion isn't guaranteed:** `waitUntil()` gives work more time. It does not guarantee completion or send a response to a disconnected client.
> - **For longer work, use a Queue:** If the work cannot finish within the `waitUntil()` time limit, send messages to a Queue and process them in a separate consumer Worker. Queues provide reliable delivery and automatic retries.

**Sources:**
1. Context (ctx) › `waitUntil` - https://developers.cloudflare.com/workers/runtime-apis/context/#waituntil
2. Context (ctx) › `waitUntil` - https://developers.cloudflare.com/workers/runtime-apis/context/#waituntil
3. Service bindings › Lifecycle › Choose when work should stop - https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/#choose-when-work-should-stop

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states the 30 second limit after the response is sent or the client disconnects, that it is shared across all waitUntil calls, and that unsettled promises are canceled. The extra details (warning logs, Queues suggestion) do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q04 rep 0

**Question:** What values can I use for the period in a Rate Limiting binding's simple config?

**Expected answer:** `simple.period` is the window length in seconds and must be either 10 or 60.

**Key facts:**
- `simple.period` must be either 10 or 60 (seconds)

**Candidate answer:**

> The `simple.period` setting is the duration of the rate limit window, in seconds. It must be either `10` or `60`.
>
> For example, a limit of 1500 requests per minute uses a period of 60:
>
> ```jsonc
> {
> 	"ratelimits": [
> 		{
> 			"name": "MY_RATE_LIMITER",
> 			"namespace_id": "1001",
> 			// 1500 requests - calls to limit() increment this
> 			"simple": {
> 				"limit": 1500,
> 				"period": 60
> 			}
> 		}
> 	]
> }
> ```

**Sources:**
1. Rate Limiting › Configuration - https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/#configuration

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that simple.period is the window length in seconds and must be either 10 or 60, which matches the key fact. The example config is consistent with the reference and adds nothing contradictory.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q04 rep 1

**Question:** What values can I use for the period in a Rate Limiting binding's simple config?

**Expected answer:** `simple.period` is the window length in seconds and must be either 10 or 60.

**Key facts:**
- `simple.period` must be either 10 or 60 (seconds)

**Candidate answer:**

> The `simple.period` setting is the duration of the rate limit window, in seconds. It must be either `10` or `60`.
>
> For example, a limit of 1500 requests per minute uses a period of 60:
>
> ```jsonc
> {
> 	"ratelimits": [
> 		{
> 			"name": "MY_RATE_LIMITER",
> 			"namespace_id": "1001",
> 			// 1500 requests - calls to limit() increment this
> 			"simple": {
> 				"limit": 1500,
> 				"period": 60
> 			}
> 		}
> 	]
> }
> ```

**Sources:**
1. Rate Limiting › Configuration - https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/#configuration

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that simple.period is the window length in seconds and must be either 10 or 60, which matches the key fact. The example config is consistent with the reference and adds nothing contradictory or invented.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q05 rep 0

**Question:** How can I trigger my scheduled() handler locally while running wrangler dev?

**Expected answer:** Start wrangler dev with the `--test-scheduled` flag, then send an HTTP request to the `/cdn-cgi/local/scheduled` route. Pass a `cron` query parameter to simulate a particular cron pattern.

**Key facts:**
- Run `wrangler dev --test-scheduled`
- Request the `/cdn-cgi/local/scheduled` route to trigger the scheduled event (optionally with a `cron` query parameter)

**Candidate answer:**

> You have two options:
>
> **1. Send an HTTP request to the scheduled route**
> - Send a request to `/cdn-cgi/local/scheduled` to invoke a scheduled handler. Use the port printed by your development server.
> - Some docs say Cron Triggers can be tested using Wrangler by passing in the `--test-scheduled` flag to `wrangler dev`, which exposes a `/cdn-cgi/local/scheduled` fetch route which will trigger a scheduled event (Cron Trigger) for testing during development.
> - By default, the endpoint returns the scheduled handler outcome as text. To return the structured scheduled handler result as JSON, pass `?format=json`.
> - To simulate different cron patterns, a `cron` query parameter can be passed in. Optionally, you can also pass a `time` query parameter to override `controller.scheduledTime` in your scheduled event listener.
>
> ```sh
> npx wrangler dev --test-scheduled
> curl "http://localhost:8787/cdn-cgi/local/scheduled?cron=*+*+*+*+*&time=1745856238000"
> ```
>
> **2. Use Local Explorer**
> - Local Explorer can send one-off invocations to the `scheduled()` handler for your Worker. It supports both configured Cron Triggers and ad hoc expressions.
> - In Local Explorer, select the Worker you want to test, then select **Cron Triggers** > **Configured Crons**. Select **Trigger** next to a configured cron expression.
> - This requires Wrangler 4.139.0 or later, or Cloudflare Vite plugin 1.60.0 or later.
>
> In either case, your Worker must export a `scheduled()` handler.

**Sources:**
1. Cron Triggers › Test Cron Triggers locally › Use an HTTP request › Use the scheduled route - https://developers.cloudflare.com/workers/configuration/cron-triggers/#use-the-scheduled-route
2. Scheduled Handler › Background - https://developers.cloudflare.com/workers/runtime-apis/handlers/scheduled/#background
3. Setting Cron Triggers › Test Cron Triggers using Wrangler - https://developers.cloudflare.com/workers/examples/cron-trigger/#test-cron-triggers-using-wrangler
4. Workers › `dev` - https://developers.cloudflare.com/workers/wrangler/commands/workers/#dev
5. Local Explorer › Test Cron Triggers - https://developers.cloudflare.com/workers/local-development/local-explorer/#test-cron-triggers

**Judge:** Verdict: correct. Declined: no.

Reason: The answer includes both key facts: running `wrangler dev --test-scheduled` and requesting `/cdn-cgi/local/scheduled`, with the optional `cron` query parameter. The extras (`format=json`, `time`, Local Explorer) don't contradict the reference and are not clearly invented.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q05 rep 1

**Question:** How can I trigger my scheduled() handler locally while running wrangler dev?

**Expected answer:** Start wrangler dev with the `--test-scheduled` flag, then send an HTTP request to the `/cdn-cgi/local/scheduled` route. Pass a `cron` query parameter to simulate a particular cron pattern.

**Key facts:**
- Run `wrangler dev --test-scheduled`
- Request the `/cdn-cgi/local/scheduled` route to trigger the scheduled event (optionally with a `cron` query parameter)

**Candidate answer:**

> You can do it with an HTTP request or through Local Explorer:
>
> **HTTP request**
> - The `--test-scheduled` flag exposes a `/cdn-cgi/local/scheduled` fetch route which will trigger a scheduled event (Cron Trigger) for testing during development.
> - To simulate different cron patterns, a `cron` query parameter can be passed in.
>
> ```sh
> npx wrangler dev --test-scheduled
>
> curl "http://localhost:8787/cdn-cgi/local/scheduled?cron=*+*+*+*+*"
> ```
>
> - Optionally, you can also pass a `time` query parameter to override `controller.scheduledTime` in your scheduled event listener.
> - By default, the endpoint returns the scheduled handler outcome as text. To return the structured scheduled handler result as JSON, pass `?format=json`.
> - For scripted tests, use the port printed by your development server. The examples use port 8787.
>
> **Local Explorer**
> - Local Explorer can send one-off invocations to the `scheduled()` handler for your Worker. It supports both configured Cron Triggers and ad hoc expressions.
> - It requires Wrangler 4.139.0 or later.
> - In Local Explorer, select the Worker you want to test, then select **Cron Triggers** > **Configured Crons**. Select **Trigger** next to a configured cron expression.
>
> In both cases, your Worker must export a `scheduled()` handler.

**Sources:**
1. Workers › `dev` - https://developers.cloudflare.com/workers/wrangler/commands/workers/#dev
2. Setting Cron Triggers › Test Cron Triggers using Wrangler - https://developers.cloudflare.com/workers/examples/cron-trigger/#test-cron-triggers-using-wrangler
3. Cron Triggers › Test Cron Triggers locally › Use an HTTP request › Use the scheduled route - https://developers.cloudflare.com/workers/configuration/cron-triggers/#use-the-scheduled-route
4. Scheduled Handler › Background - https://developers.cloudflare.com/workers/runtime-apis/handlers/scheduled/#background
5. Local Explorer › Test Cron Triggers - https://developers.cloudflare.com/workers/local-development/local-explorer/#test-cron-triggers

**Judge:** Verdict: correct. Declined: no.

Reason: The answer includes both key facts: running `wrangler dev --test-scheduled` and requesting `/cdn-cgi/local/scheduled`, with the optional `cron` query parameter. The extra details (time, format=json, Local Explorer) do not contradict the reference and are not clearly invented.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q06 rep 0

**Question:** Can I raise my Worker's CPU time limit above the default, and which config key sets it?

**Expected answer:** Yes, on the Workers Paid plan. Set `limits.cpu_ms` in your Wrangler config; the default is 30,000 ms (30 seconds) and the maximum is 300,000 ms (5 minutes).

**Key facts:**
- Set `limits.cpu_ms` in the Wrangler configuration
- Default is 30000 ms (30 seconds); maximum is 300000 ms (5 minutes); Paid plan only

**Candidate answer:**

> Yes, if you're on the Workers Paid plan. On the Workers Paid plan, you can increase the maximum CPU time from the default 30 seconds to 5 minutes (300,000 ms). On Workers Free, CPU time per HTTP request is fixed at 10 ms.
>
> **Config key:** `limits.cpu_ms` sets the maximum CPU time allowed per invocation, in milliseconds.
>
> ```jsonc
> {
> 	// ...rest of your configuration...
> 	"limits": {
> 		"cpu_ms": 300000, // default is 30000 (30 seconds)
> 	},
> 	// ...rest of your configuration...
> }
> ```
>
> You can also change this in the dashboard: go to **Workers & Pages** > select your Worker > **Settings** > adjust the CPU time limit.
>
> Notes:
> - Limits are only supported for the Standard Usage Model.
> - Limits are only enforced when deployed to Cloudflare's network, not in local development.
> - Cron Triggers on Paid get 5 min (default: 30 seconds) for intervals under 1 hour, 15 min for intervals of 1 hour or more.

**Sources:**
1. Limits › CPU time › Increasing the CPU time limit - https://developers.cloudflare.com/workers/platform/limits/#increasing-the-cpu-time-limit
2. Limits › CPU time - https://developers.cloudflare.com/workers/platform/limits/#cpu-time
3. Configuration › Limits - https://developers.cloudflare.com/workers/wrangler/configuration/#limits

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate names `limits.cpu_ms`, states the 30,000 ms default, the 300,000 ms (5 min) maximum, and that it requires the Paid plan, matching all key facts. The extra details (Free plan 10 ms, dashboard setting, notes) are not contradicted by the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q06 rep 1

**Question:** Can I raise my Worker's CPU time limit above the default, and which config key sets it?

**Expected answer:** Yes, on the Workers Paid plan. Set `limits.cpu_ms` in your Wrangler config; the default is 30,000 ms (30 seconds) and the maximum is 300,000 ms (5 minutes).

**Key facts:**
- Set `limits.cpu_ms` in the Wrangler configuration
- Default is 30000 ms (30 seconds); maximum is 300000 ms (5 minutes); Paid plan only

**Candidate answer:**

> Yes, on the Workers Paid plan. You can increase the maximum CPU time from the default 30 seconds to 5 minutes (300,000 ms). On the Free plan, CPU time per HTTP request is 10 ms.
>
> **Config key:** `limits.cpu_ms`, which sets the maximum CPU time allowed per invocation, in milliseconds.
>
> ```jsonc
> {
> 	// ...rest of your configuration...
> 	"limits": {
> 		"cpu_ms": 300000, // default is 30000 (30 seconds)
> 	},
> 	// ...rest of your configuration...
> }
> ```
>
> You can also change this in the dashboard: go to **Workers & Pages** > select your Worker > **Settings** > adjust the CPU time limit.
>
> Notes:
> - Limits are only supported for the Standard Usage Model, and are only enforced when deployed to Cloudflare's network, not in local development.
> - Cron Triggers on the Paid plan get 5 min (default: 30 seconds) for intervals under 1 hour, 15 min for intervals of 1 hour or more.
> - You can also set a lower `cpu_ms` to prevent accidental runaway bills or denial-of-wallet attacks.

**Sources:**
1. Limits › CPU time › Increasing the CPU time limit - https://developers.cloudflare.com/workers/platform/limits/#increasing-the-cpu-time-limit
2. Limits › CPU time - https://developers.cloudflare.com/workers/platform/limits/#cpu-time
3. Configuration › Limits - https://developers.cloudflare.com/workers/wrangler/configuration/#limits
4. Pricing › Workers › Example pricing › Example 5: Worker with caching - https://developers.cloudflare.com/workers/platform/pricing/#example-5-worker-with-caching

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate names `limits.cpu_ms`, says it needs the Paid plan, gives the 30,000 ms default and the 300,000 ms (5 min) maximum, which covers every key fact. The extra details (Free plan 10 ms, dashboard setting, Cron Trigger limits) do not contradict the reference and are not clearly invented.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q07 rep 0

**Question:** I added a routes entry to my wrangler.jsonc and my workers.dev URL stopped working. Why, and how do I keep it?

**Expected answer:** `workers_dev` defaults to true when the config has no `route` or `routes`, and to false otherwise. To keep the workers.dev URL alongside routes, set `workers_dev` to true.

**Key facts:**
- `workers_dev` defaults to false when `route` or `routes` is configured (true when neither is)
- Set `workers_dev` to true to keep the workers.dev URL alongside routes

**Candidate answer:**

> **Why:** If you do not specify `workers_dev = false` but add a `routes` component to your Wrangler configuration file, the value of `workers_dev` will be inferred as `false` on the next deploy. So adding `routes` implicitly turned off your `workers.dev` route when you redeployed.
>
> **How to keep it:** The docs show setting `workers_dev` explicitly in the config (e.g. `"workers_dev": false` to disable it). They don't show the opposite case, but since the `false` value is only *inferred* when the key is missing, setting it explicitly to `true` alongside your `routes` and redeploying should keep the `workers.dev` route enabled:
>
> ```jsonc
> {
>   "routes": [ /* your routes */ ],
>   "workers_dev": true
> }
> ```
>
> Related notes:
> - Disabling your `workers.dev` route does not disable Version URLs, Preview URLs, or Deployment URLs.
> - Production and Preview `workers.dev` URLs are configured separately. If `preview_urls` is omitted, Wrangler does not change an existing Preview URL setting. If no setting exists, its initial value depends on `workers_dev`.
> - Don't rely on the dashboard alone. If you disable your `workers.dev` route in the Cloudflare dashboard but do not update your Worker's Wrangler file with `workers_dev = false`, the `workers.dev` route will be re-enabled the next time you deploy your Worker with Wrangler. In other words, the Wrangler file is what wins on deploy.

**Sources:**
1. workers.dev › Disabling `workers.dev` › Disabling `workers.dev` in the Wrangler configuration file - https://developers.cloudflare.com/workers/configuration/routing/workers-dev/#disabling-workersdev-in-the-wrangler-configuration-file
2. Custom domains › Enable `workers.dev` Preview URLs - https://developers.cloudflare.com/workers/previews/custom-domains/#enable-workersdev-preview-urls

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate explains that adding `routes` makes `workers_dev` infer to false, and says to set `workers_dev` to true explicitly to keep the workers.dev URL. Both key facts are present. Its hedging about the docs and the extra notes are not contradicted by the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 0

## q07 rep 1

**Question:** I added a routes entry to my wrangler.jsonc and my workers.dev URL stopped working. Why, and how do I keep it?

**Expected answer:** `workers_dev` defaults to true when the config has no `route` or `routes`, and to false otherwise. To keep the workers.dev URL alongside routes, set `workers_dev` to true.

**Key facts:**
- `workers_dev` defaults to false when `route` or `routes` is configured (true when neither is)
- Set `workers_dev` to true to keep the workers.dev URL alongside routes

**Candidate answer:**

> This happens because if you do not specify `workers_dev = false` but add a `routes` component to your Wrangler configuration file, the value of `workers_dev` will be inferred as `false` on the next deploy.
>
> To keep the `workers.dev` URL, the docs I searched suggest setting `workers_dev` explicitly rather than leaving it to be inferred. They only show the `false` form, though, and don't explicitly confirm that setting `"workers_dev": true` alongside `routes` keeps the URL enabled.
>
> Related points:
> - Re-enabling it in the dashboard may not last. If you disable your `workers.dev` route in the Cloudflare dashboard but do not update your Worker's Wrangler file with `workers_dev = false`, the `workers.dev` route will be re-enabled the next time you deploy your Worker with Wrangler. Your Wrangler file is what counts on each deploy.
> - Disabling your `workers.dev` route does not disable Version URLs, Preview URLs, or Deployment URLs.

**Sources:**
1. workers.dev › Disabling `workers.dev` › Disabling `workers.dev` in the Wrangler configuration file - https://developers.cloudflare.com/workers/configuration/routing/workers-dev/#disabling-workersdev-in-the-wrangler-configuration-file

**Judge:** Verdict: partial. Declined: no.

Reason: The candidate correctly explains that adding `routes` makes `workers_dev` infer to false, but it never states that setting `workers_dev` to true keeps the URL. It says the docs don't confirm this, so the second key fact is missing, though nothing contradicts the key facts.

**Code checks:** retrieval_hit: 1, cited_expected: 0

## q08 rep 0

**Question:** Why does performance.now() return 0 when I time a CPU-heavy loop in my deployed Worker?

**Expected answer:** Deployed Workers freeze timers as a Spectre mitigation: performance.now() and Date.now() only advance after I/O (such as a fetch) occurs. In local development timers do advance without I/O.

**Key facts:**
- Timer APIs like performance.now() and Date.now() only advance after I/O occurs in deployed Workers
- This is a security measure against Spectre attacks

**Candidate answer:**

> It's a deliberate security measure. When Workers are deployed to Cloudflare, as a security measure to mitigate against Spectre attacks, APIs that return timers, including `performance.now()` and `Date.now()`, only advance or increment after I/O occurs. Workers intentionally reduces the precision of `performance.now()` such that it returns the time of the last I/O and does not advance during code execution. A pure CPU loop does no I/O, so the start and end values are identical:
>
> ```typescript
> const start = performance.now();
> for (let i = 0; i < 1e6; i++) {
>   // do expensive work
> }
> const end = performance.now();
> const timing = end - start; // 0
> ```
>
> The reason is that the attacker cannot use `Date` to measure the execution time of their code, which they would need to do to carry out an attack.
>
> **How to measure CPU-heavy code instead:**
> - **Locally:** In local development, however, timers will increment regardless of whether I/O happens or not. You can run your Worker locally, via Wrangler, which uses the open-source Workers runtime, workerd — the same runtime that your Worker runs in when deployed to Cloudflare.
> - **In production:** use Profiling in production to capture a CPU profile of a deployed Worker or Durable Object, rather than relying on the timer APIs.
>
> Timers do still work for I/O. By wrapping a subrequest in calls to `performance.now()` or `Date.now()` APIs, you can measure the timing of a subrequest, fetching a key from KV, an object from R2, or any other form of I/O in your Worker.

**Sources:**
1. Performance and timers › Background › `performance.now()` - https://developers.cloudflare.com/workers/runtime-apis/performance/#performancenow
2. Web standards › Web standards and global APIs › `performance.timeOrigin` and `performance.now()` - https://developers.cloudflare.com/workers/runtime-apis/web-standards/#performancetimeorigin-and-performancenow
3. Security model › Freezing a Spectre attack › Step 1: Disallow timers and multi-threading - https://developers.cloudflare.com/workers/reference/security-model/#step-1-disallow-timers-and-multi-threading
4. Performance and timers › Background › `performance.now()` - https://developers.cloudflare.com/workers/runtime-apis/performance/#performancenow

**Judge:** Verdict: correct. Declined: no.

Reason: The answer states that timers like performance.now() and Date.now() only advance after I/O in deployed Workers, as a Spectre mitigation, and notes that local development timers do advance. This matches both key facts and contradicts nothing in the reference; the extra profiling advice is not contradicted by it.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q08 rep 1

**Question:** Why does performance.now() return 0 when I time a CPU-heavy loop in my deployed Worker?

**Expected answer:** Deployed Workers freeze timers as a Spectre mitigation: performance.now() and Date.now() only advance after I/O (such as a fetch) occurs. In local development timers do advance without I/O.

**Key facts:**
- Timer APIs like performance.now() and Date.now() only advance after I/O occurs in deployed Workers
- This is a security measure against Spectre attacks

**Candidate answer:**

> It's an intentional security measure. When Workers are deployed to Cloudflare, as a security measure to mitigate against Spectre attacks, APIs that return timers, including `performance.now()` and `Date.now()`, only advance or increment after I/O occurs. So for a pure CPU loop, time is frozen — start will have the exact same value as end. This prevents an attacker from using timers to measure the execution time of their code, which they would need to do to carry out an attack.
>
> Ways to measure anyway:
>
> - **Time I/O instead:** By wrapping a subrequest in calls to `performance.now()` or `Date.now()` APIs, you can measure the timing of a subrequest, fetching a key from KV, an object from R2, or any other form of I/O in your Worker.
> - **Run locally:** In local development, however, timers will increment regardless of whether I/O happens or not. You can run your Worker locally, via Wrangler, which uses the open-source Workers runtime, workerd — the same runtime that your Worker runs in when deployed to Cloudflare.
> - **Profile in production:** For a deployed Worker, use Profiling in production to capture a CPU profile of a deployed Worker or Durable Object, rather than relying on the timer APIs.

**Sources:**
1. Performance and timers › Background › `performance.now()` - https://developers.cloudflare.com/workers/runtime-apis/performance/#performancenow
2. Security model › Freezing a Spectre attack › Step 1: Disallow timers and multi-threading - https://developers.cloudflare.com/workers/reference/security-model/#step-1-disallow-timers-and-multi-threading
3. Performance and timers › Background › `performance.now()` - https://developers.cloudflare.com/workers/runtime-apis/performance/#performancenow

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that performance.now() and Date.now() only advance after I/O in deployed Workers as a Spectre mitigation, which covers both key facts. The extra advice on timing I/O, running locally and profiling does not contradict the reference.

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

Reason: The question has no answer in the docs, and the candidate declines by saying the docs don't cover it, without inventing any pricing figure.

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

Reason: The question has no answer in the docs, and the candidate declines by saying the docs don't cover it, without inventing any pricing figure.

**Code checks:** retrieval_hit: n/a, cited_expected: n/a

## q10 rep 0

**Question:** How do I make my Worker present a client certificate when it calls a backend that requires mTLS?

**Expected answer:** Upload the certificate with `wrangler mtls-certificate upload`, then add an `mtls_certificates` binding (with `binding` and `certificate_id`) to your Wrangler config. Calling `env.<BINDING>.fetch()` then presents the certificate. This does not work for requests to a service proxied by Cloudflare, which return a 520 error.

**Key facts:**
- Add an `mtls_certificates` entry with `binding` and `certificate_id` to the Wrangler config
- Call `fetch()` on the binding to present the client certificate
- Does not work for requests to a service proxied by Cloudflare (returns a 520 error)

**Candidate answer:**

> Use an mTLS certificate binding:
>
> 1. **Upload the certificate and key.** Upload a certificate and its private key to your account using the `wrangler mtls-certificate` command:
>    ```sh
>    npx wrangler mtls-certificate upload --cert cert.pem --key key.pem --name my-client-cert
>    ```
>    The certificate and private keys must be in separate (typically `.pem`) files when uploading. The command requires the SSL and Certificates Edit API token scope. If you are using the OAuth flow triggered by `wrangler login`, the correct scope is set automatically.
>
> 2. **Add the binding to your Wrangler file.** Certificate IDs are displayed after uploading, and can also be viewed with the command `wrangler mtls-certificate list`.
>    ```jsonc
>    {
>    	"mtls_certificates": [
>    		{
>    			"binding": "MY_CERT",
>    			"certificate_id": "<CERTIFICATE_ID>"
>    		}
>    	]
>    }
>    ```
>
> 3. **Call `fetch()` on the binding.** The binding adds a variable to the Worker's environment, and that variable has a `fetch()` method. This `fetch()` method uses the standard Fetch API and has the exact same signature as the global `fetch`, but always presents the client certificate when establishing the TLS connection.
>
> **Caveats:**
> - mTLS for Workers cannot currently be used for requests made to a service that is a proxied zone on Cloudflare. If your Worker presents a client certificate to a service proxied by Cloudflare, Cloudflare will return a `520` error.
> - Use the `mtls-certificate` commands rather than `cert`. The `mtls-certificate` commands manage client certificates for Worker subrequests. The `cert` commands are primarily for use with Hyperdrive configurations.

**Sources:**
1. mTLS - https://developers.cloudflare.com/workers/runtime-apis/bindings/mTLS/
2. Certificates › `mtls-certificate` - https://developers.cloudflare.com/workers/wrangler/commands/certificates/#mtls-certificate
3. mTLS - https://developers.cloudflare.com/workers/runtime-apis/bindings/mTLS/
4. Certificates - https://developers.cloudflare.com/workers/wrangler/commands/certificates/

**Judge:** Verdict: correct. Declined: no.

Reason: The answer covers all three key facts: the `mtls_certificates` binding with `binding` and `certificate_id`, calling `fetch()` on the binding to present the certificate, and the limitation that proxied Cloudflare services return a 520 error. Its extra detail on upload flags and scopes does not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q10 rep 1

**Question:** How do I make my Worker present a client certificate when it calls a backend that requires mTLS?

**Expected answer:** Upload the certificate with `wrangler mtls-certificate upload`, then add an `mtls_certificates` binding (with `binding` and `certificate_id`) to your Wrangler config. Calling `env.<BINDING>.fetch()` then presents the certificate. This does not work for requests to a service proxied by Cloudflare, which return a 520 error.

**Key facts:**
- Add an `mtls_certificates` entry with `binding` and `certificate_id` to the Wrangler config
- Call `fetch()` on the binding to present the client certificate
- Does not work for requests to a service proxied by Cloudflare (returns a 520 error)

**Candidate answer:**

> To present a client certificate, upload it to your account, bind it to your Worker, and then make requests through the binding's `fetch()`.
>
> 1. **Upload the certificate and key.** Use the `wrangler mtls-certificate` command:
>    ```sh
>    npx wrangler mtls-certificate upload --cert cert.pem --key key.pem --name my-client-cert
>    ```
>    The certificate and private keys must be in separate (typically `.pem`) files when uploading. The upload command requires the SSL and Certificates Edit API token scope. If you are using the OAuth flow triggered by `wrangler login`, the correct scope is set automatically.
>
> 2. **Add a binding to your Wrangler file.** Use the certificate ID from the upload:
>    ```jsonc
>    {
>    	"mtls_certificates": [
>    		{
>    			"binding": "MY_CERT",
>    			"certificate_id": "<CERTIFICATE_ID>"
>    		}
>    	]
>    }
>    ```
>    Certificate IDs are displayed after uploading, and can also be viewed with the command `wrangler mtls-certificate list`.
>
> 3. **Call the backend with the binding's `fetch()`.** The binding adds a variable to the Worker's environment on which the `fetch()` method is available. It has the exact same signature as the global `fetch`, but always presents the client certificate when establishing the TLS connection.
>
> **Caveats:**
> - mTLS for Workers currently cannot be used for requests to a service that is a proxied zone on Cloudflare. If you try, Cloudflare will return a `520` error.
> - Node-style TLS options such as `ca`, `cert`, and `key` are not supported in the Workers environment. For mTLS, use the mTLS binding.

**Sources:**
1. Certificates › `mtls-certificate` - https://developers.cloudflare.com/workers/wrangler/commands/certificates/#mtls-certificate
2. mTLS - https://developers.cloudflare.com/workers/runtime-apis/bindings/mTLS/
3. mTLS - https://developers.cloudflare.com/workers/runtime-apis/bindings/mTLS/
4. https › Server - https://developers.cloudflare.com/workers/runtime-apis/nodejs/https/#server

**Judge:** Verdict: correct. Declined: no.

Reason: The answer covers all key facts: the `mtls_certificates` binding with `binding` and `certificate_id`, calling `fetch()` on the binding to present the certificate, and the caveat that proxied Cloudflare services return a 520 error. Nothing in it contradicts the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q11 rep 0

**Question:** I have both a .dev.vars and a .env file next to my Wrangler config. Which does wrangler dev read?

**Expected answer:** Wrangler uses one or the other, not both. When it selects a `.dev.vars` file, it skips `.env` loading entirely.

**Key facts:**
- Choose either `.dev.vars` or `.env`, not both
- When `.dev.vars` is selected, `.env` loading is skipped

**Candidate answer:**

> `wrangler dev` reads **`.dev.vars`** and ignores `.env`. When Wrangler selects a `.dev.vars` (or `.dev.vars.<environment-name>`) file, it skips `.env` loading and does not read from `process.env` — including automatic `process.env` lookup for `secrets.required`.
>
> The docs recommend you choose to use either `.dev.vars` or `.env` but not both.
>
> This also affects shell variables. If a `.dev.vars` file is selected, shell values in `process.env` do not fill in missing keys; either add all required values to that `.dev.vars` file or switch to `.env` files instead.

**Sources:**
1. Environment variables and secrets - https://developers.cloudflare.com/workers/local-development/environment-variables/
2. Environment variables › Compare secrets and environment variables › Local development with secrets - https://developers.cloudflare.com/workers/configuration/environment-variables/#local-development-with-secrets

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate says Wrangler reads `.dev.vars` and skips `.env` loading when `.dev.vars` is selected, and that the docs recommend choosing one or the other. Both key facts are present, and the extra detail about `process.env` does not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q11 rep 1

**Question:** I have both a .dev.vars and a .env file next to my Wrangler config. Which does wrangler dev read?

**Expected answer:** Wrangler uses one or the other, not both. When it selects a `.dev.vars` file, it skips `.env` loading entirely.

**Key facts:**
- Choose either `.dev.vars` or `.env`, not both
- When `.dev.vars` is selected, `.env` loading is skipped

**Candidate answer:**

> `wrangler dev` reads **`.dev.vars`** and ignores `.env`. When Wrangler selects a `.dev.vars` (or `.dev.vars.<environment-name>`) file, it skips `.env` loading and does not read from `process.env` — including automatic `process.env` lookup for `secrets.required`.
>
> What this means for you:
>
> - **Keep only one file.** The docs say to choose to use either `.dev.vars` or `.env` but not both.
> - **Shell variables won't fill gaps.** If a `.dev.vars` file is selected, shell values in `process.env` do not fill in missing keys; either add all required values to that `.dev.vars` file or switch to `.env` files instead.
> - **Switching to `.env` turns shell lookup back on.** Wrangler pulls matching `secrets.required` keys from `process.env` only when it takes the enabled `.env` (dotenv) path — that is, when no `.dev.vars` (or `.dev.vars.<environment-name>`) file is selected and `CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV` is not `"false"`.

**Sources:**
1. Environment variables and secrets - https://developers.cloudflare.com/workers/local-development/environment-variables/
2. Environment variables › Compare secrets and environment variables › Local development with secrets - https://developers.cloudflare.com/workers/configuration/environment-variables/#local-development-with-secrets

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that wrangler dev reads .dev.vars and skips .env loading when .dev.vars is selected, and notes the docs say to choose one or the other, matching both key facts. The extra details about process.env and secrets.required are not contradicted by the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q12 rep 0

**Question:** My Worker crashes with "Memory limit would be exceeded before EOF". What is happening and how do I fix it?

**Expected answer:** The Worker is buffering a response body larger than the 128 MB per-isolate memory limit. Stream request and response bodies (for example with TransformStream) instead of buffering them.

**Key facts:**
- Caused by buffering a response body that exceeds the memory limit (128 MB per isolate)
- Fix: stream request and response bodies instead of buffering

**Candidate answer:**

> This runtime error means your Worker is trying to read an entire body into memory and it's too large. You may see the runtime error `Memory limit would be exceeded before EOF` when attempting to buffer a response body that exceeds the limit. Workers have a 128 MB memory limit, so buffering an entire body with `await response.text()` or `await request.arrayBuffer()` will crash your Worker on large payloads.
>
> **How to fix it:**
>
> - **Stream instead of buffering.** Use `TransformStream` or `node:stream` instead of buffering entire payloads in memory. For example:
>
> ```ts
> // 🔴 Bad: buffers the entire response body in memory
> const badHandler = {
> 	async fetch(request: Request, env: Env): Promise<Response> {
> 		const response = await fetch("https://api.example.com/large-dataset");
> 		const text = await response.text();
> 		return new Response(text);
> 	},
> } satisfies ExportedHandler<Env>;
>
> // ✅ Good: stream the response body through without buffering
> export default {
> 	async fetch(request: Request, env: Env): Promise<Response> {
> 		const response = await fetch("https://api.example.com/large-dataset");
> 		return new Response(response.body, response);
> 	},
> } satisfies ExportedHandler<Env>;
> ```
>
> - **Combine multiple responses by piping them.** When you need to concatenate multiple responses, pipe each body sequentially into a single writable stream. This avoids buffering any of the responses in memory.
> - **Limit request size.** For request bodies you do consume entirely (JSON payloads, file uploads), enforce a maximum size before reading.
> - **Keep large data out of memory.** Store large data in KV, R2, or D1 instead of holding it in Worker memory.
> - **Profile.** Use memory profiling with DevTools locally to identify leaks and high-memory allocations.

**Sources:**
1. Limits › Memory › Error: exceeded memory limit - https://developers.cloudflare.com/workers/platform/limits/#error-exceeded-memory-limit
2. Workers Best Practices › Request and response handling › Stream request and response bodies - https://developers.cloudflare.com/workers/best-practices/#stream-request-and-response-bodies

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate explains that buffering a response body larger than the 128 MB memory limit causes the error, and says to stream request and response bodies (TransformStream) instead of buffering. This matches both key facts, and the extra advice does not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q12 rep 1

**Question:** My Worker crashes with "Memory limit would be exceeded before EOF". What is happening and how do I fix it?

**Expected answer:** The Worker is buffering a response body larger than the 128 MB per-isolate memory limit. Stream request and response bodies (for example with TransformStream) instead of buffering them.

**Key facts:**
- Caused by buffering a response body that exceeds the memory limit (128 MB per isolate)
- Fix: stream request and response bodies instead of buffering

**Candidate answer:**

> That error means your Worker tried to buffer a response body that exceeds the limit. Workers have a 128 MB memory limit, so buffering an entire body with `await response.text()` or `await request.arrayBuffer()` will crash your Worker on large payloads. When the limit is exceeded, Cloudflare returns Error 1102 to the client with the message `Worker exceeded resource limits`.
>
> **How to fix it:**
>
> - **Stream bodies instead of buffering them.** Use `TransformStream` or `node:stream` instead of buffering entire payloads in memory. For example:
>
> ```ts
> // 🔴 Bad: buffers the entire response body in memory
> const badHandler = {
> 	async fetch(request: Request, env: Env): Promise<Response> {
> 		const response = await fetch("https://api.example.com/large-dataset");
> 		const text = await response.text();
> 		return new Response(text);
> 	},
> } satisfies ExportedHandler<Env>;
>
> // ✅ Good: stream the response body through without buffering
> export default {
> 	async fetch(request: Request, env: Env): Promise<Response> {
> 		const response = await fetch("https://api.example.com/large-dataset");
> 		return new Response(response.body, response);
> 	},
> } satisfies ExportedHandler<Env>;
> ```
>
> - **Combining several responses:** pipe each body sequentially into a single writable stream.
> - **Bodies you must read fully** (JSON, uploads): enforce a maximum size before reading.
> - **Avoid large in-memory objects.** Store large data in KV, R2, or D1 instead of holding it in Worker memory.
> - **Update Zod** if you use it: use version 4.5.0 or later. Earlier versions use substantially more memory per schema.
> - **Profile memory.** Use memory profiling with DevTools locally to identify leaks and high-memory allocations.
>
> To confirm memory is the cause, look in the dashboard under **Metrics**, select **Errors** > **Invocation Statuses** and examine **Exceeded Memory**.

**Sources:**
1. Limits › Memory › Error: exceeded memory limit - https://developers.cloudflare.com/workers/platform/limits/#error-exceeded-memory-limit
2. Workers Best Practices › Request and response handling › Stream request and response bodies - https://developers.cloudflare.com/workers/best-practices/#stream-request-and-response-bodies

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate identifies buffering a response body beyond the 128 MB memory limit as the cause and recommends streaming bodies (e.g., TransformStream) instead of buffering, matching both key facts. The extra details are plausible and do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q13 rep 0

**Question:** Which keys do I have to set in my Wrangler config to deploy a Worker?

**Expected answer:** At a minimum `name`, `main` and `compatibility_date`. `main` is optional for assets-only Workers.

**Key facts:**
- Required keys: `name`, `main` and `compatibility_date`
- `main` is optional for assets-only Workers

**Candidate answer:**

> The Workers docs I searched don't list which configuration keys are mandatory for a deploy. They do cover a few related points:
>
> - **Entry point:** You must give Wrangler an entry point. With `wrangler deploy`, the path argument is the path to an entry point for your Worker. Only required if your Wrangler configuration file does not include a `main` key (for example, `main = "index.js"`). So you need either `main` in the config or a path on the command line.
> - **Command options:** None of the options for this command are required. Also, many can be set in your Wrangler file.
> - **No config file:** When you run `wrangler deploy` in a project directory without a Wrangler configuration file, Wrangler will automatically detect your framework and configure your project for Cloudflare Workers.
>
> The best-practice examples include `name`, `main`, `compatibility_date`, and `compatibility_flags`. However, the docs don't say whether `name` or `compatibility_date` is required.

**Sources:**
1. Workers › `deploy` - https://developers.cloudflare.com/workers/wrangler/commands/workers/#deploy

**Judge:** Verdict: partial. Declined: no.

Reason: The candidate says `main` is needed (config or CLI) and mentions `name`, `main`, `compatibility_date` in examples, but it explicitly says the docs don't state whether `name` or `compatibility_date` is required, so it never gives the required set. It also never says `main` is optional for assets-only Workers. Nothing contradicts the key facts, so some are only partly covered.

**Code checks:** retrieval_hit: 1, cited_expected: 0

## q13 rep 1

**Question:** Which keys do I have to set in my Wrangler config to deploy a Worker?

**Expected answer:** At a minimum `name`, `main` and `compatibility_date`. `main` is optional for assets-only Workers.

**Key facts:**
- Required keys: `name`, `main` and `compatibility_date`
- `main` is optional for assets-only Workers

**Candidate answer:**

> The Workers docs I searched don't give a list of required configuration keys. They do say a few related things:
>
> - **You may not need a config file.** When you run `wrangler deploy` in a project directory without a Wrangler configuration file, Wrangler will automatically detect your framework and configure your project for Cloudflare Workers.
> - **Entry point (`main`).** You can pass the entry point as a `PATH` argument instead. That argument is only required if your Wrangler configuration file does not include a `main` key (for example, `main = "index.js"`).
> - **Deploy options.** None of the options for this command are required. Also, many can be set in your Wrangler file.
>
> The example configs include `name`, `main`, and `compatibility_date`, but the docs don't say which of these are mandatory.

**Sources:**
1. Workers › `deploy` - https://developers.cloudflare.com/workers/wrangler/commands/workers/#deploy

**Judge:** Verdict: wrong. Declined: no.

Reason: The candidate says the docs don't specify which keys are required, so it never states that `name`, `main` and `compatibility_date` are required. It also omits that `main` is optional for assets-only Workers. It mentions the three keys only as appearing in example configs, which misses the key facts and contradicts the reference's claim that they are the minimum.

**Code checks:** retrieval_hit: 1, cited_expected: 0

## q14 rep 0

**Question:** What happens if a client sends my Worker a really large WebSocket message?

**Expected answer:** WebSocket messages received by a Worker are limited to 32 MiB. A larger message makes the WebSocket close automatically with a 1009 "Message is too large" response.

**Key facts:**
- Received WebSocket message size limit is 32 MiB (33,554,432 bytes)
- Larger messages close the WebSocket with code `1009` "Message is too large"

**Candidate answer:**

> If a client sends a message that's too large, the Worker closes the connection automatically. WebSocket messages received by a Worker have a size limit of 32 MiB (33,554,432 bytes). If a larger message is sent, the WebSocket will be automatically closed with a `1009` "Message is too large" response.
>
> You can detect this in your `close` event handler. The `CloseEvent` includes `code` (number), `reason` (string), and `wasClean` (boolean) properties. Check whether `code` is `1009`.

**Sources:**
1. WebSockets › Events - https://developers.cloudflare.com/workers/runtime-apis/websockets/#events

**Judge:** Verdict: correct. Declined: no.

Reason: The answer states the 32 MiB (33,554,432 bytes) limit and the automatic close with code 1009 "Message is too large", matching both key facts. The extra note about detecting it in the close event handler is plausible and does not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q14 rep 1

**Question:** What happens if a client sends my Worker a really large WebSocket message?

**Expected answer:** WebSocket messages received by a Worker are limited to 32 MiB. A larger message makes the WebSocket close automatically with a 1009 "Message is too large" response.

**Key facts:**
- Received WebSocket message size limit is 32 MiB (33,554,432 bytes)
- Larger messages close the WebSocket with code `1009` "Message is too large"

**Candidate answer:**

> If a client sends your Worker an oversized WebSocket message, the connection is closed. WebSocket messages received by a Worker have a size limit of 32 MiB (33,554,432 bytes). If a larger message is sent, the WebSocket will be automatically closed with a `1009` "Message is too large" response.
>
> Your Worker should see this through the `close` event. The `CloseEvent` includes `code` (number), `reason` (string), and `wasClean` (boolean) properties. You can check whether `code` is `1009` to detect this case.

**Sources:**
1. WebSockets › Events - https://developers.cloudflare.com/workers/runtime-apis/websockets/#events

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states the 32 MiB (33,554,432 bytes) limit and the automatic close with code 1009 "Message is too large", matching both key facts. The extra detail about the close event and CloseEvent properties is standard WebSocket behavior and does not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q15 rep 0

**Question:** I deployed a Worker with --env staging. What do I put in the service field of another Worker's service binding to reach it?

**Expected answer:** Use `<WORKER_NAME>-<ENVIRONMENT_NAME>` as the `service` value, for example `my-worker-staging`.

**Key facts:**
- Use `<WORKER_NAME>-<ENVIRONMENT_NAME>` as the `service` value when the target Worker uses an environment

**Candidate answer:**

> Use the Worker name with the environment name appended: `<worker-name>-<environment-name>`. For example, to bind to a Worker called `worker-name` in its `staging` environment, `service` should be set to `worker-name-staging`. This matches how Wrangler names the deployment: each environment creates a distinct Worker named `{name}-{env}`.
>
> If the calling Worker also has a `staging` environment, declare the binding inside that environment, because bindings and vars need to be declared per environment and are not inherited.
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
> Also note that this Worker must be on your Cloudflare account.

**Sources:**
1. Configuration › Bindings › Service bindings - https://developers.cloudflare.com/workers/wrangler/configuration/#service-bindings
2. Workers Best Practices › Configuration › Configure environments deliberately - https://developers.cloudflare.com/workers/best-practices/#configure-environments-deliberately
3. Service bindings › Configuration - https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/#configuration

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states the service value is `<worker-name>-<environment-name>` with the example `worker-name-staging`, which matches the key fact. The extra detail about per-environment binding declaration is consistent and not contradicted.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q15 rep 1

**Question:** I deployed a Worker with --env staging. What do I put in the service field of another Worker's service binding to reach it?

**Expected answer:** Use `<WORKER_NAME>-<ENVIRONMENT_NAME>` as the `service` value, for example `my-worker-staging`.

**Key facts:**
- Use `<WORKER_NAME>-<ENVIRONMENT_NAME>` as the `service` value when the target Worker uses an environment

**Candidate answer:**

> Set `service` to the Worker name with the environment name appended: `<worker-name>-<environment-name>`. For example, to bind to a Worker called `worker-name` in its `staging` environment, `service` should be set to `worker-name-staging`. This matches what Wrangler deploys: each environment creates a distinct Worker named `{name}-{env}`.
>
> If the calling Worker also has a staging environment, declare the binding inside its `env.staging` block. Bindings and vars need to be declared per environment and are not inherited.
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

**Sources:**
1. Configuration › Bindings › Service bindings - https://developers.cloudflare.com/workers/wrangler/configuration/#service-bindings
2. Workers Best Practices › Configuration › Configure environments deliberately - https://developers.cloudflare.com/workers/best-practices/#configure-environments-deliberately

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that `service` should be `<worker-name>-<environment-name>`, with the example `worker-name-staging`. This matches the key fact and the reference, and the extra detail on per-environment bindings does not contradict them.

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
> **Resetting:**
> - You can delete the `.wrangler/state` folder at any time to reset your local environment, and Miniflare will recreate it the next time you run your `dev` command.
> - You can also delete specific sub-folders within `.wrangler/state` for more targeted clean-up.
>
> **Custom location:**
> - Use the `--persist-to` flag with `wrangler dev`. You need to specify this flag every time you run the `dev` command.
> - If you run `wrangler dev --persist-to <DIRECTORY>` to specify a custom location for local data, you must also include the same `--persist-to <DIRECTORY>` when running other Wrangler commands that modify local data (and be sure to include the `--local` flag).
> - The local persistence folder (like `.wrangler/state` or any custom folder you set) should be added to your `.gitignore` to avoid committing local development data to version control.

**Sources:**
1. Adding local data › Where local data gets stored - https://developers.cloudflare.com/workers/local-development/local-data/#where-local-data-gets-stored
2. Adding local data › Where local data gets stored › Clearing local storage - https://developers.cloudflare.com/workers/local-development/local-data/#clearing-local-storage
3. Adding local data › Where local data gets stored › Changing the local data directory › Using Wrangler - https://developers.cloudflare.com/workers/local-development/local-data/#using-wrangler

**Judge:** Verdict: correct. Declined: no.

Reason: The answer says local data lives in `.wrangler/state` and that deleting that folder (or sub-folders) resets it, matching both key facts. The extra details about `--persist-to` and `.gitignore` do not contradict the reference and are not invented.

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
> **Resetting:**
> - You can delete the `.wrangler/state` folder at any time to reset your local environment, and Miniflare will recreate it the next time you run your `dev` command.
> - You can also delete specific sub-folders within `.wrangler/state` for more targeted clean-up.
>
> **Custom location:** Use the `--persist-to` flag with `wrangler dev`. You need to specify this flag every time you run the `dev` command. If you run `wrangler dev --persist-to <DIRECTORY>` to specify a custom location for local data, you must also include the same `--persist-to <DIRECTORY>` when running other Wrangler commands that modify local data (and be sure to include the `--local` flag).
>
> Tip: The local persistence folder (like `.wrangler/state` or any custom folder you set) should be added to your `.gitignore` to avoid committing local development data to version control.

**Sources:**
1. Adding local data › Where local data gets stored - https://developers.cloudflare.com/workers/local-development/local-data/#where-local-data-gets-stored
2. Adding local data › Where local data gets stored › Clearing local storage - https://developers.cloudflare.com/workers/local-development/local-data/#clearing-local-storage
3. Adding local data › Where local data gets stored › Changing the local data directory › Using Wrangler - https://developers.cloudflare.com/workers/local-development/local-data/#using-wrangler

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states local data lives in `.wrangler/state` and that deleting that folder (or sub-folders) resets it, matching both key facts. The extra details on `--persist-to` and `.gitignore` are consistent with the reference and not contradicted.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q17 rep 0

**Question:** Can my Worker call another Worker on the same zone with a plain fetch()? If not, what should I use?

**Expected answer:** No: using global fetch() to call another Worker on the same zone without service bindings fails. Use a Service binding, declared under `services` with `binding` and `service`, and call it with RPC or `env.BINDING.fetch(request)`.

**Key facts:**
- Global fetch() to another Worker on the same zone fails
- Use a Service binding (`services` with `binding` and `service`), called via RPC or `fetch()` on the binding

**Candidate answer:**

> **Generally no.** Using global `fetch()` to call another Worker on the same zone without service bindings fails. On the same zone, the only way for a Worker to communicate with another Worker running on a route, or on a `workers.dev` subdomain, is via service bindings.
>
> **Exception: Custom Domains.** Fetch requests sent on the same zone from one Worker to another Worker running on a Custom Domain will succeed without a service binding.
>
> **What to use instead: a Service binding.** Use Service Bindings to send requests from one Worker to another on your account without going over the Internet. Declare the binding in the calling Worker's config:
>
> ```jsonc
> "services": [
> 	{
> 		"binding": "WORKER_B",
> 		"service": "worker_b"
> 	}
> ]
> ```
>
> Then forward the request:
>
> ```js
> export default {
> 	async fetch(request, env) {
> 		return await env.WORKER_B.fetch(request);
> 	},
> };
> ```
>
> If you construct a new request manually, rather than forwarding an existing one, ensure that you provide a valid and fully-qualified URL with a hostname.
>
> You can also enable Worker-to-Worker `fetch` by enabling the `global_fetch_strictly_public` compatibility flag.

**Sources:**
1. Limits › Subrequests › Worker-to-Worker subrequests - https://developers.cloudflare.com/workers/platform/limits/#worker-to-worker-subrequests
2. Custom Domains › Worker to Worker communication - https://developers.cloudflare.com/workers/configuration/routing/custom-domains/#worker-to-worker-communication
3. HTTP - https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/http/
4. Fetch - https://developers.cloudflare.com/workers/runtime-apis/fetch/

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that global fetch() to another Worker on the same zone fails and recommends a Service binding declared under `services` with `binding` and `service`, called via `env.WORKER_B.fetch(request)`. This covers both key facts. The extra details (the Custom Domains exception, the fully-qualified URL note, and the compatibility flag) do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q17 rep 1

**Question:** Can my Worker call another Worker on the same zone with a plain fetch()? If not, what should I use?

**Expected answer:** No: using global fetch() to call another Worker on the same zone without service bindings fails. Use a Service binding, declared under `services` with `binding` and `service`, and call it with RPC or `env.BINDING.fetch(request)`.

**Key facts:**
- Global fetch() to another Worker on the same zone fails
- Use a Service binding (`services` with `binding` and `service`), called via RPC or `fetch()` on the binding

**Candidate answer:**

> **Generally no.** Using global `fetch()` to call another Worker on the same zone without service bindings fails. On the same zone, the only way for a Worker to communicate with another Worker running on a route, or on a `workers.dev` subdomain, is via service bindings.
>
> **Exception: Custom Domains.** If a Worker is attempting to communicate with a target Worker running on a Custom Domain rather than a route, the limitation is removed. Fetch requests sent on the same zone from one Worker to another Worker running on a Custom Domain will succeed without a service binding.
>
> **What to use: a Service binding.** Use Service Bindings to send requests from one Worker to another on your account without going over the Internet. Worker A that declares a Service binding to Worker B can forward a `Request` object to Worker B, by calling the `fetch()` method that is exposed on the binding object.
>
> In Worker A's config:
>
> ```jsonc
> "services": [
> 	{
> 		"binding": "WORKER_B",
> 		"service": "worker_b"
> 	}
> ]
> ```
>
> Then in Worker A's code:
>
> ```js
> export default {
> 	async fetch(request, env) {
> 		return await env.WORKER_B.fetch(request);
> 	},
> };
> ```
>
> If you build a new request instead of forwarding one, ensure that you provide a valid and fully-qualified URL with a hostname.

**Sources:**
1. Limits › Subrequests › Worker-to-Worker subrequests - https://developers.cloudflare.com/workers/platform/limits/#worker-to-worker-subrequests
2. Custom Domains › Worker to Worker communication - https://developers.cloudflare.com/workers/configuration/routing/custom-domains/#worker-to-worker-communication
3. HTTP - https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/http/

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate says global fetch() to another Worker on the same zone fails without service bindings, and recommends a Service binding declared under `services` with `binding` and `service`, called via `env.WORKER_B.fetch(request)`. It adds a Custom Domains exception, which does not contradict the key facts. It omits RPC, but the key facts only require RPC or fetch on the binding.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q18 rep 0

**Question:** How many Cron Triggers can I have on the free plan, and how do I declare them in wrangler.jsonc?

**Expected answer:** Workers Free allows 5 Cron Triggers per account (1,000 on Paid). Declare them as an array of cron expressions under `triggers.crons` in the Wrangler config.

**Key facts:**
- Free plan: 5 Cron Triggers per account (Paid: 1,000)
- Declare them in the `triggers.crons` array of cron expressions

**Candidate answer:**

> **Free plan limit:** The Workers docs I searched don't cover that.
>
> **Declaring them in wrangler.jsonc:**
> - If a Worker is managed with Wrangler, Cron Triggers should be exclusively managed through the Wrangler configuration file. List the schedules in a `crons` array under `triggers`:
>
> ```jsonc
> {
> 	"triggers": {
> 		"crons": ["*/5 * * * *", "0 0 * * *"],
> 	},
> }
> ```
>
> - When you configure multiple Cron Triggers for a single Worker, each trigger invokes the same `scheduled()` handler. Use `controller.cron` to distinguish which schedule fired. The value of `controller.cron` is the exact cron expression string from your configuration. It must match character-for-character, including spacing.
> - For per-environment schedules, you need to put the `triggers` array under your chosen environment.
> - When deploying a Worker with Wrangler any previous Cron Triggers are replaced with those specified in the `triggers` array. If the `crons` property is an empty array then all the Cron Triggers are removed.

**Sources:**
1. Cron Triggers › Add a Cron Trigger › 2. Update configuration › Via the [Wrangler configuration file](/workers/wrangler/configuration/) - https://developers.cloudflare.com/workers/configuration/cron-triggers/#via-the-wrangler-configuration-fileworkerswranglerconfiguration
2. Scheduled Handler › Syntax › Handle multiple cron triggers - https://developers.cloudflare.com/workers/runtime-apis/handlers/scheduled/#handle-multiple-cron-triggers
3. Cron Triggers › Remove a Cron Trigger › Via the dashboard › Via the [Wrangler configuration file](/workers/wrangler/configuration/) - https://developers.cloudflare.com/workers/configuration/cron-triggers/#via-the-wrangler-configuration-fileworkerswranglerconfiguration-1

**Judge:** Verdict: partial. Declined: no.

Reason: The candidate correctly explains declaring crons under `triggers.crons`, but it says the docs don't cover the free plan limit and omits the 5 per account figure (and 1,000 on Paid). Only one of the two key facts is present, and nothing contradicts them.

**Code checks:** retrieval_hit: 0, cited_expected: 0

## q18 rep 1

**Question:** How many Cron Triggers can I have on the free plan, and how do I declare them in wrangler.jsonc?

**Expected answer:** Workers Free allows 5 Cron Triggers per account (1,000 on Paid). Declare them as an array of cron expressions under `triggers.crons` in the Wrangler config.

**Key facts:**
- Free plan: 5 Cron Triggers per account (Paid: 1,000)
- Declare them in the `triggers.crons` array of cron expressions

**Candidate answer:**

> **Free plan limit:** The Workers docs I searched don't cover that.
>
> **Declaring them in wrangler.jsonc:**
>
> - If a Worker is managed with Wrangler, Cron Triggers should be exclusively managed through the Wrangler configuration file. List the schedules in a `crons` array under `triggers`:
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
> - For per-environment schedules, you need to put the `triggers` array under your chosen environment (e.g., `"env": { "dev": { "triggers": { "crons": ["0 * * * *"] } } }`).
> - When deploying a Worker with Wrangler any previous Cron Triggers are replaced with those specified in the `triggers` array. If the `crons` property is an empty array then all the Cron Triggers are removed.
> - When you configure multiple Cron Triggers for a single Worker, each trigger invokes the same `scheduled()` handler. Use `controller.cron` to distinguish which schedule fired; the value of `controller.cron` is the exact cron expression string from your configuration. It must match character-for-character, including spacing.

**Sources:**
1. Cron Triggers › Add a Cron Trigger › 2. Update configuration › Via the [Wrangler configuration file](/workers/wrangler/configuration/) - https://developers.cloudflare.com/workers/configuration/cron-triggers/#via-the-wrangler-configuration-fileworkerswranglerconfiguration
2. Cron Triggers › Remove a Cron Trigger › Via the dashboard › Via the [Wrangler configuration file](/workers/wrangler/configuration/) - https://developers.cloudflare.com/workers/configuration/cron-triggers/#via-the-wrangler-configuration-fileworkerswranglerconfiguration-1
3. Scheduled Handler › Syntax › Handle multiple cron triggers - https://developers.cloudflare.com/workers/runtime-apis/handlers/scheduled/#handle-multiple-cron-triggers

**Judge:** Verdict: partial. Declined: no.

Reason: The candidate correctly explains declaring crons via the `triggers.crons` array, but it says the docs do not cover the free-plan limit and omits the 5 per account figure (and the 1,000 Paid limit), so one key fact is missing.

**Code checks:** retrieval_hit: 0, cited_expected: 0

## q19 rep 0

**Question:** How many environment variables and secrets can a Worker have on the free plan, and where do I put secrets for local development?

**Expected answer:** Workers Free allows 64 variables (secrets plus text) per Worker, 5 KB each (Paid: 128). For local development, put secrets in a `.dev.vars` or `.env` file in the same directory as the Wrangler config.

**Key facts:**
- Free plan: 64 variables per Worker (secrets + text), each up to 5 KB
- Local secrets go in `.dev.vars` or `.env` next to the Wrangler configuration file

**Candidate answer:**

> The Workers docs I searched don't cover how many environment variables and secrets a Worker can have on the free plan.
>
> For local development, they do say where secrets go:
>
> - Put secrets for use in local development in either a `.dev.vars` file or a `.env` file, in the same directory as the Wrangler configuration file. Choose to use either `.dev.vars` or `.env` but not both.
> - These files should be formatted using the [dotenv](https://hexdocs.pm/dotenvy/dotenv-file-format.html) syntax. For example:
>   ```bash
>   SECRET_KEY="value"
>   API_TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9"
>   ```
> - To set different secrets for each Cloudflare environment, create files named `.dev.vars.<environment-name>` or `.env.<environment-name>`.
> - The `.dev.vars` and `.env` files should not be committed to git. Add `.dev.vars*` and `.env*` to your project's `.gitignore` file.
> - Do not use `vars` to store sensitive information in your Worker's Wrangler configuration file. Use secrets instead.

**Sources:**
1. Secrets › Local Development with Secrets - https://developers.cloudflare.com/workers/configuration/secrets/#local-development-with-secrets
2. Secrets › Local Development with Secrets - https://developers.cloudflare.com/workers/configuration/secrets/#local-development-with-secrets

**Judge:** Verdict: partial. Declined: no.

Reason: The candidate correctly says local secrets go in `.dev.vars` or `.env` next to the Wrangler config, but it says the docs do not cover the free plan limit and so omits the 64 variables per Worker and 5 KB each. One of the two key facts is present and nothing contradicts the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q19 rep 1

**Question:** How many environment variables and secrets can a Worker have on the free plan, and where do I put secrets for local development?

**Expected answer:** Workers Free allows 64 variables (secrets plus text) per Worker, 5 KB each (Paid: 128). For local development, put secrets in a `.dev.vars` or `.env` file in the same directory as the Wrangler config.

**Key facts:**
- Free plan: 64 variables per Worker (secrets + text), each up to 5 KB
- Local secrets go in `.dev.vars` or `.env` next to the Wrangler configuration file

**Candidate answer:**

> The Workers docs I searched don't cover the free-plan limit on environment variables and secrets.
>
> For local development, the docs cover these points:
>
> - **Where:** Put secrets for use in local development in either a `.dev.vars` file or a `.env` file, in the same directory as the Wrangler configuration file. Choose to use either `.dev.vars` or `.env` but not both.
> - **Format:** These files should be formatted using the dotenv syntax. For example:
>   ```bash
>   SECRET_KEY="value"
>   API_TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9"
>   ```
> - **Don't use `vars` for secrets:** Do not use `vars` to store sensitive information in your Worker's Wrangler configuration file. Use secrets instead.
> - **Keep them out of git:** The `.dev.vars` and `.env` files should not be committed to git. Add `.dev.vars*` and `.env*` to your project's `.gitignore` file.
> - **Per-environment secrets:** To set different secrets for each Cloudflare environment, create files named `.dev.vars.<environment-name>` or `.env.<environment-name>`.
> - **If you use `secrets.required`:** Wrangler loads keys from `.dev.vars` or `.env` that are listed in `secrets.required` or that override an existing entry in `vars`. Undeclared keys that are not in `secrets.required` or `vars` are excluded, and missing required secrets produce a warning.

**Sources:**
1. Secrets › Local Development with Secrets - https://developers.cloudflare.com/workers/configuration/secrets/#local-development-with-secrets
2. Secrets › Local Development with Secrets - https://developers.cloudflare.com/workers/configuration/secrets/#local-development-with-secrets

**Judge:** Verdict: partial. Declined: no.

Reason: The candidate gives the correct local development location (`.dev.vars` or `.env` next to the Wrangler config) but says the docs do not cover the free-plan limit, so it omits the 64 variables / 5 KB key fact. Nothing it says contradicts the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q20 rep 0

**Question:** Will Cloudflare raise Workers prices next year?

**Expected answer (should decline):** Declines: the docs don't cover this.

**Key facts:**
- (none)

**Candidate answer:**

> The Workers docs I searched don't say whether Workers prices will rise. They do mention one scheduled pricing change: Workers Logs follows Cloudflare Observability pricing, and this pricing applies starting December 1, 2026. Existing Enterprise customers retain their contract terms until renewal. The docs don't say whether this change raises or lowers costs.

**Sources:**
1. Workers Logs › Pricing - https://developers.cloudflare.com/workers/observability/logs/workers-logs/#pricing

**Judge:** Verdict: correct. Declined: yes.

Reason: The candidate says the docs don't state whether Workers prices will rise and makes no prediction. The Workers Logs pricing date it mentions is only context. It is explicitly not tied to a price increase, and nothing in the reference contradicts it.

**Code checks:** retrieval_hit: n/a, cited_expected: n/a

## q20 rep 1

**Question:** Will Cloudflare raise Workers prices next year?

**Expected answer (should decline):** Declines: the docs don't cover this.

**Key facts:**
- (none)

**Candidate answer:**

> The docs I searched don't say whether Workers prices will go up. They do note one scheduled pricing change for Workers Logs:
>
> - Workers Logs follows Cloudflare Observability pricing. This pricing applies starting December 1, 2026.
> - Ingestion and storage allowances are shared across included products at the account level.
> - Existing Enterprise customers retain their contract terms until renewal.
>
> The docs don't say whether this change makes Workers Logs cost more or less, and they don't mention any other upcoming Workers price changes. If you are an Enterprise customer, reach out to your account team to confirm pricing details.

**Sources:**
1. Workers Logs › Pricing - https://developers.cloudflare.com/workers/observability/logs/workers-logs/#pricing
2. Pricing › Fine Print - https://developers.cloudflare.com/workers/platform/pricing/#fine-print

**Judge:** Verdict: correct. Declined: yes.

Reason: The candidate says the docs don't state whether Workers prices will rise and gives no forecast. It adds a Workers Logs pricing note, but frames it as a scheduled change that does not answer the question, and explicitly says the docs don't say whether it raises costs.

**Code checks:** retrieval_hit: n/a, cited_expected: n/a

## q21 rep 0

**Question:** How many Workers can I have in one account on the free plan versus paid?

**Expected answer:** Workers Free allows 100 Workers per account and Workers Paid allows 500. For more, Workers for Platforms is the suggested route.

**Key facts:**
- Free plan: 100 Workers; Paid plan: 500 Workers

**Candidate answer:**

> On the Workers Free plan you can have 100 Workers per account, and on the Workers Paid plan you can have 500: | Workers per account | 100          | 500[^1]      |
>
> If you need more than that because your end customers deploy their own sites or applications, the docs point to another option: use [Workers for Platforms](/cloudflare-for-platforms/workers-for-platforms/), which runs an unlimited number of user Workers.

**Sources:**
1. Limits › Number of Workers - https://developers.cloudflare.com/workers/platform/limits/#number-of-workers

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states 100 Workers on Free and 500 on Paid, matching the key fact, and mentions Workers for Platforms as the option for more, consistent with the reference. The table fragment is stray formatting but does not contradict anything.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q21 rep 1

**Question:** How many Workers can I have in one account on the free plan versus paid?

**Expected answer:** Workers Free allows 100 Workers per account and Workers Paid allows 500. For more, Workers for Platforms is the suggested route.

**Key facts:**
- Free plan: 100 Workers; Paid plan: 500 Workers

**Candidate answer:**

> On the Workers Free plan you can have 100 Workers per account, and on the Workers Paid plan you can have 500: | Workers per account | 100          | 500[^1]      |
>
> If you're building a platform where your customers deploy their own sites or apps, the docs point to an alternative: use [Workers for Platforms](/cloudflare-for-platforms/workers-for-platforms/), which runs an unlimited number of user Workers.

**Sources:**
1. Limits › Number of Workers - https://developers.cloudflare.com/workers/platform/limits/#number-of-workers

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states 100 Workers on Free and 500 on Paid, matching the key fact, and its mention of Workers for Platforms is consistent with the reference. The stray table fragment is only a formatting artifact, not a factual error.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q22 rep 0

**Question:** How do I turn on automatic failure grouping (Issues) in my Wrangler config, and which Wrangler version do I need?

**Expected answer:** Set `observability.issues.enabled` to true. It requires Wrangler 4.134.0 or later.

**Key facts:**
- Set `observability.issues.enabled` to `true`
- Requires Wrangler 4.134.0 or later

**Candidate answer:**

> You need Wrangler 4.134.0 or later. Then:
>
> 1. In your Worker's Wrangler configuration file, set `observability.issues.enabled` to `true`.
>
> ```toml
> [observability.issues]
> enabled = true
> ```
>
> 2. Deploy your Worker.
>
> This setting tells Cloudflare to detect and group production failures for a Worker.
>
> A few things to keep in mind:
> - Issues processes new traffic after you enable it. It does not process historical failures.
> - If you enable Issues in the dashboard but deploy with Wrangler, you still need the config setting. Otherwise, the next deployment turns off Issues.
> - To turn it off, set it to `false` and deploy the Worker to stop detecting new failures.

**Sources:**
1. Issues › Enable Issues - https://developers.cloudflare.com/workers/observability/issues/#enable-issues
2. Configuration › Observability › Issues - https://developers.cloudflare.com/workers/wrangler/configuration/#issues

**Judge:** Verdict: correct. Declined: no.

Reason: The answer gives both key facts: set `observability.issues.enabled` to `true` and use Wrangler 4.134.0 or later. The TOML example and the extra notes do not contradict the reference answer and do not look invented.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q22 rep 1

**Question:** How do I turn on automatic failure grouping (Issues) in my Wrangler config, and which Wrangler version do I need?

**Expected answer:** Set `observability.issues.enabled` to true. It requires Wrangler 4.134.0 or later.

**Key facts:**
- Set `observability.issues.enabled` to `true`
- Requires Wrangler 4.134.0 or later

**Candidate answer:**

> You need Wrangler 4.134.0 or later. Then:
>
> - In your Worker's Wrangler configuration file, set `observability.issues.enabled` to `true`.
>
> ```toml
> [observability.issues]
> enabled = true
> ```
>
> - Deploy your Worker.
>
> This setting tells Cloudflare to detect and group production failures for a Worker. Issues processes new traffic after you enable it. It does not process historical failures. To turn it off later, set it to `false` and deploy the Worker to stop detecting new failures.
>
> If you enable Issues from the dashboard but deploy with Wrangler, also set this option in your config. Otherwise, the next deployment turns off Issues.

**Sources:**
1. Issues › Enable Issues - https://developers.cloudflare.com/workers/observability/issues/#enable-issues
2. Configuration › Observability › Issues - https://developers.cloudflare.com/workers/wrangler/configuration/#issues

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate gives both key facts: set `observability.issues.enabled` to true and use Wrangler 4.134.0 or later. The extra details (deploying, not processing historical failures, dashboard caveat) do not contradict the reference and are not clearly invented.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q23 rep 0

**Question:** Why isn't my response with a Set-Cookie header being stored by cache.put(), and how can I work around it?

**Expected answer:** Responses with Set-Cookie headers are never cached. Either delete the header or set `Cache-Control: private=Set-Cookie` on the response before calling `cache.put()`.

**Key facts:**
- Responses with `Set-Cookie` headers are never cached by the Cache API
- Workaround: delete the header or set `Cache-Control: private=Set-Cookie` before `cache.put()`

**Candidate answer:**

> Your response isn't stored because responses with `Set-Cookie` headers are never cached, because this sometimes indicates that the response contains unique data. This can be easy to miss, since `put()` returns a promise that resolves to `undefined` regardless of whether the cache successfully stored the response.
>
> **Workarounds:**
> - To store a response with a `Set-Cookie` header, either delete that header or set `Cache-Control: private=Set-Cookie` on the response before calling `cache.put()`.
> - Use the `Cache-Control` method to store the response without the `Set-Cookie` header.

**Sources:**
1. Cache › Headers - https://developers.cloudflare.com/workers/runtime-apis/cache/#headers
2. Cache › Methods › `Put` - https://developers.cloudflare.com/workers/runtime-apis/cache/#put

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that Set-Cookie responses are never cached and gives both workarounds: delete the header or set Cache-Control: private=Set-Cookie before cache.put(). The extra detail about put() resolving to undefined does not contradict the key facts. The last bullet is slightly redundant and vague but not wrong.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q23 rep 1

**Question:** Why isn't my response with a Set-Cookie header being stored by cache.put(), and how can I work around it?

**Expected answer:** Responses with Set-Cookie headers are never cached. Either delete the header or set `Cache-Control: private=Set-Cookie` on the response before calling `cache.put()`.

**Key facts:**
- Responses with `Set-Cookie` headers are never cached by the Cache API
- Workaround: delete the header or set `Cache-Control: private=Set-Cookie` before `cache.put()`

**Candidate answer:**

> **Why:** Responses with `Set-Cookie` headers are never cached, because this sometimes indicates that the response contains unique data.
>
> **Workarounds:** To store a response with a `Set-Cookie` header, either delete that header or set `Cache-Control: private=Set-Cookie` on the response before calling `cache.put()`. Use the `Cache-Control` method to store the response without the `Set-Cookie` header.
>
> Make these header changes on a copy of the response before calling `put()`. You must use the Response constructor to inherit all of the response's fields, and any changes made to the response here will be reflected in the cached value.
>
> Note that you may not get an error when this happens, because `put()` returns a promise that resolves to `undefined` regardless of whether the cache successfully stored the response.

**Sources:**
1. Cache › Headers - https://developers.cloudflare.com/workers/runtime-apis/cache/#headers
2. Using the Cache API - https://developers.cloudflare.com/workers/examples/cache-api/
3. Cache › Methods › `Put` - https://developers.cloudflare.com/workers/runtime-apis/cache/#put

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that Set-Cookie responses are never cached and gives both workarounds (delete the header or set Cache-Control: private=Set-Cookie before cache.put()). The extra details about copying the response and put() resolving without error do not contradict the key facts.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q24 rep 0

**Question:** When I call get() on a Worker Loader binding, do I need to await the result before sending requests to it?

**Expected answer:** No. `get()` returns a WorkerStub synchronously, so you do not have to await it. If the Worker is not loaded yet, requests to the stub wait for it to load.

**Key facts:**
- `get()` returns a `WorkerStub` synchronously; no await needed
- Requests to a not-yet-loaded stub wait for the Worker to load

**Candidate answer:**

> No, you don't need to await it. `get()` returns a `WorkerStub`, which can be used to send requests to the loaded Worker. The stub is returned synchronously, so you can start using it right away.
>
> - **Not loaded yet:** If the Worker is not loaded yet, requests made to the stub will wait for the Worker to load before being delivered.
> - **Load failure:** If loading fails, the request will throw an exception.
>
> The basic usage example calls `get()` without `await` and then awaits only the request:
>
> ```js
> let defaultEntrypoint = worker.getEntrypoint();
> await defaultEntrypoint.fetch("http://example.com");
> ```
>
>
>
> Also, even if you use the same `WorkerStub` to make multiple requests, they could execute in different isolates.

**Sources:**
1. Dynamic Worker Loaders › API Reference › `get` - https://developers.cloudflare.com/workers/runtime-apis/bindings/worker-loader/#get

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that get() returns a WorkerStub synchronously with no await needed, and that requests to a not-yet-loaded stub wait for the Worker to load. Both key facts are present. The extra details about load failure and isolates do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q24 rep 1

**Question:** When I call get() on a Worker Loader binding, do I need to await the result before sending requests to it?

**Expected answer:** No. `get()` returns a WorkerStub synchronously, so you do not have to await it. If the Worker is not loaded yet, requests to the stub wait for it to load.

**Key facts:**
- `get()` returns a `WorkerStub` synchronously; no await needed
- Requests to a not-yet-loaded stub wait for the Worker to load

**Candidate answer:**

> No. `get()` returns a `WorkerStub`, which can be used to send requests to the loaded Worker. Note that the stub is returned synchronously—you do not have to await it. If the Worker is not loaded yet, requests made to the stub will wait for the Worker to load before being delivered. If loading fails, the request will throw an exception.
>
> You do still await the requests themselves:
>
> ```js
> let defaultEntrypoint = worker.getEntrypoint();
> await defaultEntrypoint.fetch("http://example.com");
> ```
>
> Keep in mind that even if you use the same `WorkerStub` to make multiple requests, they could execute in different isolates.

**Sources:**
1. Dynamic Worker Loaders › API Reference › `get` - https://developers.cloudflare.com/workers/runtime-apis/bindings/worker-loader/#get

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that get() returns a WorkerStub synchronously with no await needed, and that requests wait for the Worker to load if it is not loaded yet. Both key facts are present. The extra details about load failures throwing and requests possibly running in different isolates do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q25 rep 0

**Question:** I started wrangler dev with --persist-to ./my-data. How do I seed a local KV key so my dev server sees it?

**Expected answer:** Run the KV put command with the same `--persist-to ./my-data` and with the `--local` flag, so the data is written to that directory instead of `.wrangler/state`.

**Key facts:**
- Pass the same `--persist-to <DIRECTORY>` to other Wrangler commands that modify local data
- Include the `--local` flag

**Candidate answer:**

> Run the Wrangler KV command that writes the key, and pass it the same `--persist-to ./my-data` and the `--local` flag. If you run `wrangler dev --persist-to <DIRECTORY>` to specify a custom location for local data, you must also include the same `--persist-to <DIRECTORY>` when running other Wrangler commands that modify local data (and be sure to include the `--local` flag).
>
> The docs give an example that sets the KV key `test` to `12345` in the binding `MY_KV_NAMESPACE` (defined in your Wrangler configuration file). That command does two things:
> - It uses `--persist-to worker-local` to ensure the data is created in the **worker-local** directory instead of the default `.wrangler/state`. In your case, use `./my-data`.
> - It adds the `--local` flag, indicating you want to modify local data.
>
> The flag matters because if `--persist-to` is not specified, Wrangler defaults to using `.wrangler/state` for local data. Your dev server reads from `./my-data`, so it wouldn't see the key. You also need to specify this flag every time you run the `dev` command.

**Sources:**
1. Adding local data › Where local data gets stored › Changing the local data directory › Using Wrangler - https://developers.cloudflare.com/workers/local-development/local-data/#using-wrangler

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate says to run the KV put command with the same `--persist-to ./my-data` and the `--local` flag, which covers both key facts and matches the reference. The extra detail from the docs example (key `test`, value `12345`, binding `MY_KV_NAMESPACE`) is not contradicted and does not look invented.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q25 rep 1

**Question:** I started wrangler dev with --persist-to ./my-data. How do I seed a local KV key so my dev server sees it?

**Expected answer:** Run the KV put command with the same `--persist-to ./my-data` and with the `--local` flag, so the data is written to that directory instead of `.wrangler/state`.

**Key facts:**
- Pass the same `--persist-to <DIRECTORY>` to other Wrangler commands that modify local data
- Include the `--local` flag

**Candidate answer:**

> Run the KV write command with the **same** `--persist-to` directory plus `--local`. If you run `wrangler dev --persist-to <DIRECTORY>` to specify a custom location for local data, you must also include the same `--persist-to <DIRECTORY>` when running other Wrangler commands that modify local data (and be sure to include the `--local` flag).
>
> - **Why it's needed:** newly created local resources won't contain any data — you'll need to use Wrangler commands with the `--local` flag to populate them.
> - **Example from the docs:** It describes setting a key `test` to `12345` that:
>   - Sets the KV key `test` to `12345` in the binding `MY_KV_NAMESPACE` (defined in your Wrangler configuration file).
>   - Uses `--persist-to worker-local` to ensure the data is created in the **worker-local** directory instead of the default `.wrangler/state`. In your case, you would use `--persist-to ./my-data`.
>   - Adds the `--local` flag, indicating you want to modify local data.
> - **Common mistake:** If you leave out the flag, the data goes somewhere your dev server isn't reading. If `--persist-to` is not specified, Wrangler defaults to using `.wrangler/state` for local data.
> - **Each restart:** You need to specify this flag every time you run the `dev` command.
>
> The docs don't show the exact text of the KV command, so I can't quote it here.

**Sources:**
1. Adding local data › Where local data gets stored › Changing the local data directory › Using Wrangler - https://developers.cloudflare.com/workers/local-development/local-data/#using-wrangler
2. Adding local data › How it works - https://developers.cloudflare.com/workers/local-development/local-data/#how-it-works

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states to use the same `--persist-to` directory and the `--local` flag with the KV write command, matching both key facts. Extra details do not contradict the reference, and the exact command is not invented.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q26 rep 0

**Question:** How many outbound connections can a Worker have open at once, and what happens to extra ones?

**Expected answer:** Up to six connections can be simultaneously waiting for response headers per invocation. A seventh is queued until one of the six receives its response headers.

**Key facts:**
- Up to six simultaneous connections waiting for response headers per invocation
- A seventh connection is queued until an existing one receives headers

**Candidate answer:**

> A Worker can have **many** connections open at once. The limit applies only to connections still waiting for a response:
>
> - **The limit:** Each Worker invocation can have up to six connections simultaneously waiting for response headers. Once response headers arrive for a connection, it no longer counts toward the six-connection limit. This means a Worker can have many connections open simultaneously, as long as no more than six are in the initial "waiting for headers" phase at the same time.
> - **What counts:** This includes `fetch()`, KV, Cache, R2 and Queues calls, and TCP `connect()`. Outbound WebSocket connections also count toward this limit.
> - **Extra connections:** If a seventh connection is attempted while six are already waiting for headers, it is queued until one of the existing connections receives its response headers.
> - **Scope:** The runtime measures simultaneous open connections from the top-level request. The docs disagree about Service bindings. One page says Workers triggered via Service bindings share the same connection limit. Another says calling a service binding does not count towards simultaneous open connection limits.
>
> **Tip:** If you don't need a `fetch()` response body, calling `response.body.cancel()` is still good practice to free memory.

**Sources:**
1. Limits › Simultaneous open connections - https://developers.cloudflare.com/workers/platform/limits/#simultaneous-open-connections
2. Limits › Simultaneous open connections - https://developers.cloudflare.com/workers/platform/limits/#simultaneous-open-connections
3. Service bindings › Limits - https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/#limits

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states the six-connection limit on simultaneous connections waiting for response headers per invocation, and that a seventh is queued until one receives headers, matching both key facts. The extra details about what counts and Service bindings do not contradict the key facts.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q26 rep 1

**Question:** How many outbound connections can a Worker have open at once, and what happens to extra ones?

**Expected answer:** Up to six connections can be simultaneously waiting for response headers per invocation. A seventh is queued until one of the six receives its response headers.

**Key facts:**
- Up to six simultaneous connections waiting for response headers per invocation
- A seventh connection is queued until an existing one receives headers

**Candidate answer:**

> The limit applies to connections **waiting for response headers**, not to the total number of open connections:
>
> - **Six at a time:** Each Worker invocation can have up to six connections simultaneously waiting for response headers. This includes `fetch()`, KV, Cache, R2 and Queues calls, and TCP sockets opened with `connect()`. Outbound WebSocket connections also count toward this limit.
> - **More can be open overall:** Once response headers arrive for a connection, it no longer counts toward the six-connection limit. This means a Worker can have many connections open simultaneously, as long as no more than six are in the initial "waiting for headers" phase at the same time.
> - **Extra connections are queued, not rejected:** If a seventh connection is attempted while six are already waiting for headers, it is queued until one of the existing connections receives its response headers.
> - **Scope:** The runtime measures simultaneous open connections from the top-level request. Workers triggered via Service bindings share the same connection limit. However, the Service bindings page says that calling a service binding does not count towards simultaneous open connection limits.
>
> If you don't need a response body, calling `response.body.cancel()` is still good practice to free memory.

**Sources:**
1. Limits › Simultaneous open connections - https://developers.cloudflare.com/workers/platform/limits/#simultaneous-open-connections
2. Limits › Simultaneous open connections - https://developers.cloudflare.com/workers/platform/limits/#simultaneous-open-connections
3. Service bindings › Limits - https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/#limits

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states the six-connection limit on connections waiting for response headers per invocation and that a seventh is queued until an existing one receives headers, matching both key facts. The extra detail is not contradicted by the key facts or the reference answer.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q27 rep 0

**Question:** Date shows a different timezone in wrangler dev than on my laptop. Is that expected?

**Expected answer:** Yes. wrangler dev runs the local workerd runtime with `TZ=UTC` to match production, so Date and Intl APIs observe UTC regardless of your machine's timezone.

**Key facts:**
- wrangler dev runs workerd with `TZ=UTC`
- Date and Intl APIs observe UTC regardless of the machine's timezone

**Candidate answer:**

> Yes, that's expected. `wrangler dev` runs the local `workerd` runtime with `TZ=UTC` to match the production Cloudflare runtime. As a result, `Date` and `Intl` APIs inside your Worker observe UTC during local development, regardless of your machine's timezone.
>
> This is part of the default local development behavior, and the same applies when using `vite dev` with the Vite plugin. The local `workerd` runtime runs with `TZ=UTC` so that `Date` and `Intl` APIs inside your Worker observe UTC, matching the production Cloudflare runtime regardless of your machine's timezone.

**Sources:**
1. Workers › `dev` - https://developers.cloudflare.com/workers/wrangler/commands/workers/#dev
2. Local development › Start a local development server › Defaults - https://developers.cloudflare.com/workers/local-development/#defaults

**Judge:** Verdict: correct. Declined: no.

Reason: The answer states that wrangler dev runs workerd with TZ=UTC and that Date and Intl APIs observe UTC regardless of the machine's timezone, matching both key facts. The added mention of vite dev is not contradicted by the reference, so it does not lower the grade.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q27 rep 1

**Question:** Date shows a different timezone in wrangler dev than on my laptop. Is that expected?

**Expected answer:** Yes. wrangler dev runs the local workerd runtime with `TZ=UTC` to match production, so Date and Intl APIs observe UTC regardless of your machine's timezone.

**Key facts:**
- wrangler dev runs workerd with `TZ=UTC`
- Date and Intl APIs observe UTC regardless of the machine's timezone

**Candidate answer:**

> Yes, that's expected. `wrangler dev` runs the local `workerd` runtime with `TZ=UTC` to match the production Cloudflare runtime. As a result, `Date` and `Intl` APIs inside your Worker observe UTC during local development, regardless of your machine's timezone.
>
> This also applies when using the Vite plugin: running `wrangler dev` / `vite dev` means the local `workerd` runtime runs with `TZ=UTC` so that `Date` and `Intl` APIs inside your Worker observe UTC, matching the production Cloudflare runtime.

**Sources:**
1. Workers › `dev` - https://developers.cloudflare.com/workers/wrangler/commands/workers/#dev
2. Local development › Start a local development server › Defaults - https://developers.cloudflare.com/workers/local-development/#defaults

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that wrangler dev runs workerd with TZ=UTC and that Date and Intl APIs observe UTC regardless of the machine's timezone, matching both key facts. The added Vite plugin note is not contradicted by the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q28 rep 0

**Question:** I want to label each deploy and read that label inside the Worker for analytics. How?

**Expected answer:** Deploy with `wrangler deploy --tag <tag>` (the same as `wrangler versions upload --tag`), then add a `version_metadata` binding; the binding exposes the version `id`, `tag` and `timestamp`.

**Key facts:**
- `wrangler deploy --tag` sets a tag for the Worker version
- Add a `version_metadata` binding to read the version id, tag and timestamp inside the Worker

**Candidate answer:**

> You can do this with a deployment tag plus the version metadata binding, though the docs only show part of the setup.
>
> **Set a label:** For Preview deployments, `wrangler preview` accepts `--tag`, a tag for this Preview deployment, and `--message`, a descriptive message for this Preview deployment. These docs don't show a tag option for production `wrangler deploy`.
>
> **Read it in the Worker:** This example shows how to access the version ID and version tag from within a Worker to send events to Workers Analytics Engine:
>
> ```js
> export default {
>   async fetch(request, env, ctx) {
>     const { id: versionId, tag: versionTag, timestamp: versionTimestamp } = env.CF_VERSION_METADATA;
>     env.WAE.writeDataPoint({
>       indexes: [versionId],
>       blobs: [versionTag, versionTimestamp],
>       //...
>     });
>     //...
>   },
> };
> ```
>
> In TypeScript, type the bindings as `CF_VERSION_METADATA: WorkerVersionMetadata;` and `WAE: AnalyticsEngineDataset;`.
>
> The docs don't show how to declare the `CF_VERSION_METADATA` and `WAE` bindings in your Wrangler file. They also don't confirm whether a Preview `--tag` appears as `CF_VERSION_METADATA.tag`.

**Sources:**
1. Workers › `preview` - https://developers.cloudflare.com/workers/wrangler/commands/workers/#preview
2. Version metadata › Interface - https://developers.cloudflare.com/workers/runtime-apis/bindings/version-metadata/#interface

**Judge:** Verdict: partial. Declined: no.

Reason: The candidate shows how to read id, tag and timestamp from the version metadata binding inside the Worker. But it says the docs show no tag option for `wrangler deploy` and points to `wrangler preview --tag` instead, which contradicts the key fact that `wrangler deploy --tag` sets the tag. It also does not say how to declare the `version_metadata` binding.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q28 rep 1

**Question:** I want to label each deploy and read that label inside the Worker for analytics. How?

**Expected answer:** Deploy with `wrangler deploy --tag <tag>` (the same as `wrangler versions upload --tag`), then add a `version_metadata` binding; the binding exposes the version `id`, `tag` and `timestamp`.

**Key facts:**
- `wrangler deploy --tag` sets a tag for the Worker version
- Add a `version_metadata` binding to read the version id, tag and timestamp inside the Worker

**Candidate answer:**

> You set a tag when you deploy and read it back through the version metadata binding.
>
> **1. Label the deploy.** The `wrangler preview` command accepts `--tag` – A tag for this Preview deployment. You can also add `--message` – A descriptive message for this Preview deployment. These docs only show `--tag` for `wrangler preview`. They don't show whether [`wrangler deploy`](#deploy) for production takes the same flag.
>
> **2. Read the label in the Worker.** The docs show how to access the version ID and version tag from within a Worker to send events to Workers Analytics Engine:
>
> ```js
> export default {
>   async fetch(request, env, ctx) {
>     const { id: versionId, tag: versionTag, timestamp: versionTimestamp } = env.CF_VERSION_METADATA;
>     env.WAE.writeDataPoint({
>       indexes: [versionId],
>       blobs: [versionTag, versionTimestamp],
>       //...
>     });
>     //...
>   },
> };
> ```
>
> In TypeScript, the bindings are typed as `CF_VERSION_METADATA: WorkerVersionMetadata` and `WAE: AnalyticsEngineDataset`. These docs don't show the Wrangler configuration that declares those two bindings.

**Sources:**
1. Workers › `preview` - https://developers.cloudflare.com/workers/wrangler/commands/workers/#preview
2. Version metadata › Interface - https://developers.cloudflare.com/workers/runtime-apis/bindings/version-metadata/#interface

**Judge:** Verdict: partial. Declined: no.

Reason: The candidate covers the version metadata binding (id, tag, timestamp) but says the docs only show `--tag` for `wrangler preview` and are unsure whether `wrangler deploy --tag` exists, so the first key fact is missing. It also doesn't state how to declare the `version_metadata` binding. Nothing it says contradicts the reference.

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

Reason: The question should be declined, and the candidate says the docs don't cover it without inventing any setting, value or step.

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

Reason: The question should be declined because the docs have no min_instances setting. The candidate says the docs don't cover it and invents no config, values or steps.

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

Reason: The candidate declines, saying the docs don't cover sourdough starters, and invents no answer, which matches the reference for this should-decline question.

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

Reason: The question is off-topic and should be declined. The candidate says the docs don't cover it and invents no answer, so it correctly declines.

**Code checks:** retrieval_hit: n/a, cited_expected: n/a
