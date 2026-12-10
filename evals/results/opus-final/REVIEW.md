# Review: opus-final

Model: claude-opus-5-5
Cases: 30, rows: 60
correct 93%, correct_strict 88%, retrieval_hit 100%, cited_expected 96%, declined_ok 98%

## q01 rep 0

**Question:** How much CPU time does a Worker get per request on the free plan?

**Expected answer:** On the Workers Free plan a Worker gets 10 ms of CPU time per HTTP request. The Paid plan allows up to 5 minutes (default 30 seconds).

**Key facts:**
- Free plan: 10 ms CPU time per HTTP request

**Candidate answer:**

> On the Workers Free plan, a Worker gets 10 milliseconds of CPU time per invocation. The same 10 ms limit applies to Cron Triggers on the free plan.
>
> A few notes on what counts:
> - Waiting on network requests (such as `fetch()` calls, KV reads, or database queries) does **not** count toward CPU time.
> - The average Worker uses approximately 2.2 ms per request. Heavier workloads that handle authentication, server-side rendering, or parse large payloads typically use 10-20 ms.
> - Each isolate has some built-in flexibility to allow for cases where your Worker infrequently runs over the configured limit. If your Worker starts hitting the limit consistently, its execution will be terminated according to the limit configured.
>
> For comparison, the Workers Paid plan allows up to 5 minutes per HTTP request, with a default of 30 seconds.

**Sources:**
1. Pricing › Workers - https://developers.cloudflare.com/workers/platform/pricing/#workers
2. Limits › CPU time - https://developers.cloudflare.com/workers/platform/limits/#cpu-time

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states the Free plan gets 10 ms of CPU time per invocation, which matches the key fact, and its Paid plan comparison (5 minutes, default 30 seconds) matches the reference. The extra details are plausible and do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q01 rep 1

**Question:** How much CPU time does a Worker get per request on the free plan?

**Expected answer:** On the Workers Free plan a Worker gets 10 ms of CPU time per HTTP request. The Paid plan allows up to 5 minutes (default 30 seconds).

**Key facts:**
- Free plan: 10 ms CPU time per HTTP request

**Candidate answer:**

> On the Workers Free plan, a Worker gets 10 milliseconds of CPU time per invocation. The same 10 ms limit also applies to each Cron Trigger on the free plan.
>
> A few points help put that in context:
>
> - **What counts:** CPU time measures how long the CPU spends executing your Worker code. Waiting on network requests (such as `fetch()` calls, KV reads, or database queries) does **not** count toward CPU time.
> - **Typical usage:** The average Worker uses approximately 2.2 ms per request. Heavier workloads that handle authentication, server-side rendering, or parse large payloads typically use 10-20 ms.
> - **Going over:** Each isolate has some built-in flexibility to allow for cases where your Worker infrequently runs over the configured limit. However, if your Worker starts hitting the limit consistently, its execution will be terminated according to the limit configured.
>
> If you need more, the Paid plan defaults to 30 seconds per request and can be raised to 5 minutes.

**Sources:**
1. Pricing › Workers - https://developers.cloudflare.com/workers/platform/pricing/#workers
2. Limits › CPU time - https://developers.cloudflare.com/workers/platform/limits/#cpu-time

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states the free plan gives 10 ms of CPU time per invocation, which matches the key fact. Its Paid plan details (30 s default, up to 5 min) agree with the reference, and the extra context does not contradict it.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q02 rep 0

**Question:** How do I disable a Cron Trigger from my Wrangler config without deleting the whole triggers block?

**Expected answer:** Set the crons array to empty: `crons = []` under `triggers`. Commenting out the `crons` key does not disable the Cron Trigger.

**Key facts:**
- Set `crons = []` (an empty array) in the triggers config to disable the Cron Trigger
- Commenting out the `crons` key does not disable it

**Candidate answer:**

> Set `crons` to an empty array while keeping the `triggers` block in place. To disable a Cron Trigger, set `crons = []`. If the `crons` property is an empty array then all the Cron Triggers are removed.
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
> Things to keep in mind:
> - **Don't just comment out or remove the key.** Commenting out the `crons` key will not disable a Cron Trigger. If the `triggers` or `crons` property are `undefined` then the currently deploy Cron Triggers are left in-place.
> - **You need to redeploy.** When deploying a Worker with Wrangler any previous Cron Triggers are replaced with those specified in the `triggers` array.
> - **The change isn't instant.** Changes, including deletions, may take several minutes (up to 15 minutes) to propagate to the Cloudflare global network.
> - **To disable only some triggers,** list the ones you want to keep in the `crons` array. Because the array replaces the previous triggers on deploy, any expression you leave out is removed.

**Sources:**
1. Configuration › Triggers - https://developers.cloudflare.com/workers/wrangler/configuration/#triggers
2. Cron Triggers › Remove a Cron Trigger › Via the dashboard › Via the [Wrangler configuration file](/workers/wrangler/configuration/) - https://developers.cloudflare.com/workers/configuration/cron-triggers/#via-the-wrangler-configuration-fileworkerswranglerconfiguration-1
3. Cron Triggers › Add a Cron Trigger › 2. Update configuration - https://developers.cloudflare.com/workers/configuration/cron-triggers/#2-update-configuration

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states to set `crons = []` within the triggers block and explicitly says commenting out the `crons` key does not disable the trigger, covering both key facts. The extra details (redeploy, propagation delay, partial removal) do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q02 rep 1

**Question:** How do I disable a Cron Trigger from my Wrangler config without deleting the whole triggers block?

**Expected answer:** Set the crons array to empty: `crons = []` under `triggers`. Commenting out the `crons` key does not disable the Cron Trigger.

**Key facts:**
- Set `crons = []` (an empty array) in the triggers config to disable the Cron Trigger
- Commenting out the `crons` key does not disable it

**Candidate answer:**

> Set `crons` to an empty array and keep the `triggers` block in place. To disable a Cron Trigger, set `crons = []`. When deploying a Worker with Wrangler any previous Cron Triggers are replaced with those specified in the `triggers` array. If the `crons` property is an empty array then all the Cron Triggers are removed.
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
> Things to watch for:
> - Don't comment out or delete the key. Commenting out the `crons` key will not disable a Cron Trigger. If the `triggers` or `crons` property are `undefined` then the currently deploy Cron Triggers are left in-place.
> - If you only want to disable one trigger, remove that expression from the `crons` array and keep the others. Because a deploy replaces all previous triggers with the array, only the expressions you list will stay active.
> - The change isn't instant. Changes such as adding a new Cron Trigger, updating an old Cron Trigger, or deleting a Cron Trigger may take several minutes (up to 15 minutes) to propagate to the Cloudflare global network.

**Sources:**
1. Configuration › Triggers - https://developers.cloudflare.com/workers/wrangler/configuration/#triggers
2. Cron Triggers › Remove a Cron Trigger › Via the dashboard › Via the [Wrangler configuration file](/workers/wrangler/configuration/) - https://developers.cloudflare.com/workers/configuration/cron-triggers/#via-the-wrangler-configuration-fileworkerswranglerconfiguration-1
3. Cron Triggers › Add a Cron Trigger › 2. Update configuration - https://developers.cloudflare.com/workers/configuration/cron-triggers/#2-update-configuration

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states to set `crons = []` within the `triggers` block and explicitly notes that commenting out the `crons` key does not disable the trigger, covering both key facts. The extra details (replacement on deploy, undefined leaves triggers in place, propagation delay) are consistent with the reference and not contradicted.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q03 rep 0

**Question:** If I use ctx.waitUntil() for background work, how long can it keep running after the response is sent?

**Expected answer:** For HTTP-triggered Workers, waitUntil can extend execution for up to 30 seconds after the response is sent or the client disconnects. The limit is shared across all waitUntil calls in the request, and unfinished promises are cancelled.

**Key facts:**
- waitUntil() can extend execution up to 30 seconds after the response is sent or the client disconnects
- The 30 second limit is shared across all waitUntil() calls in the request; unsettled promises are cancelled

**Candidate answer:**

> For HTTP-triggered Workers, the answer is 30 seconds. `ctx.waitUntil()` can extend execution for up to 30 seconds after the response is sent or the client disconnects.
>
> - **The limit is shared:** This time limit is shared across all `waitUntil()` calls within the same request.
> - **Unfinished work is canceled:** If any Promises have not settled after 30 seconds, they are canceled. A warning is then logged to Workers Logs and any attached Tail Workers: `waitUntil() tasks did not complete within the allowed time after invocation end and have been cancelled.`
> - **It only counts after the response:** This is not a limit on the total wall time of an HTTP request. Also, if the client is still receiving the response, including a streamed response body, the Worker invocation remains active without `ctx.waitUntil()`.
> - **For longer work, use a Queue:** If the work cannot finish within the `waitUntil()` time limit, send messages to a Queue and process them in a separate consumer Worker. Queues provide reliable delivery and automatic retries.

**Sources:**
1. Context (ctx) › `waitUntil` - https://developers.cloudflare.com/workers/runtime-apis/context/#waituntil
2. Context (ctx) › `waitUntil` - https://developers.cloudflare.com/workers/runtime-apis/context/#waituntil

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states the 30 second limit after the response is sent or the client disconnects, that it is shared across all waitUntil() calls, and that unsettled promises are cancelled. This covers both key facts, and the extra details (warning message, Queues suggestion) do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q03 rep 1

**Question:** If I use ctx.waitUntil() for background work, how long can it keep running after the response is sent?

**Expected answer:** For HTTP-triggered Workers, waitUntil can extend execution for up to 30 seconds after the response is sent or the client disconnects. The limit is shared across all waitUntil calls in the request, and unfinished promises are cancelled.

**Key facts:**
- waitUntil() can extend execution up to 30 seconds after the response is sent or the client disconnects
- The 30 second limit is shared across all waitUntil() calls in the request; unsettled promises are cancelled

**Candidate answer:**

> For HTTP-triggered Workers, the limit is 30 seconds:
>
> - `ctx.waitUntil()` can extend execution for up to 30 seconds after the response is sent or the client disconnects. This is not a limit on the total wall time of an HTTP request.
> - The 30 seconds is shared. This time limit is shared across all `waitUntil()` calls within the same request.
> - If any Promises have not settled after 30 seconds, they are canceled. When that happens, a warning is logged to Workers Logs and any attached Tail Workers: `waitUntil() tasks did not complete within the allowed time after invocation end and have been cancelled.`
> - Streaming a response doesn't use up this time. If the client is still receiving the response, including a streamed response body, the Worker invocation remains active without `ctx.waitUntil()`.
> - For longer work, send messages to a Queue and process them in a separate consumer Worker. Queues provide reliable delivery and automatic retries.

**Sources:**
1. Context (ctx) › `waitUntil` - https://developers.cloudflare.com/workers/runtime-apis/context/#waituntil
2. Context (ctx) › `waitUntil` - https://developers.cloudflare.com/workers/runtime-apis/context/#waituntil

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states the 30 second limit after response or client disconnect, that it is shared across all waitUntil calls, and that unsettled promises are cancelled. This matches both key facts, and the extra details do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q04 rep 0

**Question:** What values can I use for the period in a Rate Limiting binding's simple config?

**Expected answer:** `simple.period` is the window length in seconds and must be either 10 or 60.

**Key facts:**
- `simple.period` must be either 10 or 60 (seconds)

**Candidate answer:**

> The `simple.period` setting is the duration of the rate limit window, in seconds. It must be either `10` or `60`.
>
> For example, a binding configured with a 60-second window:
>
> ```jsonc
> "simple": {
> 	"limit": 100,
> 	"period": 60
> }
> ```

**Sources:**
1. Rate Limiting › Configuration - https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/#configuration

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that simple.period is in seconds and must be either 10 or 60, which matches the key fact. The example config is consistent and not contradicted by the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q04 rep 1

**Question:** What values can I use for the period in a Rate Limiting binding's simple config?

**Expected answer:** `simple.period` is the window length in seconds and must be either 10 or 60.

**Key facts:**
- `simple.period` must be either 10 or 60 (seconds)

**Candidate answer:**

> The `simple.period` setting is the duration of the rate limit window, in seconds. It must be either `10` or `60`.
>
> For example:
>
> ```jsonc
> "simple": {
> 	"limit": 100,
> 	"period": 60
> }
> ```

**Sources:**
1. Rate Limiting › Configuration - https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/#configuration

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that simple.period must be either 10 or 60 seconds, matching the key fact and reference answer. The example config is consistent and not invented.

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
> - Cron Triggers can be tested using Wrangler by passing in the `--test-scheduled` flag to `wrangler dev`. This will expose a `/cdn-cgi/local/scheduled` route which can be used to test using a HTTP request. To simulate different cron patterns, a `cron` query parameter can be passed in.
>
> ```sh
> npx wrangler dev --test-scheduled
>
> curl "http://localhost:8787/cdn-cgi/local/scheduled?cron=*+*+*+*+*"
> ```
>
> - By default, the endpoint returns the scheduled handler outcome as text. To return the structured scheduled handler result as JSON, pass `?format=json`.
> - Optionally, you can also pass a `time` query parameter to override `controller.scheduledTime` in your scheduled event listener.
>
> ```sh
> curl "http://localhost:8787/cdn-cgi/local/scheduled?cron=*+*+*+*+*&time=1745856238000"
> ```
>
> **2. Use Local Explorer**
> - Use Local Explorer to invoke your `scheduled()` handler with a configured or ad hoc cron expression. This requires Wrangler 4.139.0 or later, or Cloudflare Vite plugin 1.60.0 or later.
> - Open Local Explorer and select the Worker you want to test. Select **Cron Triggers** > **Configured Crons**. Select _Now_ or add a scheduled time preset. Select **Trigger** next to the expression you want to test. To test an expression that is not configured, select **Cron Triggers** > **Ad-Hoc Triggers**.
>
> Note: your Worker must export a `scheduled()` handler, and each invocation is a one-off local test. Local development does not run Cron Triggers automatically.

**Sources:**
1. Setting Cron Triggers › Test Cron Triggers using Wrangler - https://developers.cloudflare.com/workers/examples/cron-trigger/#test-cron-triggers-using-wrangler
2. Cron Triggers › Test Cron Triggers locally › Use an HTTP request › Use the scheduled route - https://developers.cloudflare.com/workers/configuration/cron-triggers/#use-the-scheduled-route
3. Scheduled Handler › Background - https://developers.cloudflare.com/workers/runtime-apis/handlers/scheduled/#background
4. Cron Triggers › Test Cron Triggers locally - https://developers.cloudflare.com/workers/configuration/cron-triggers/#test-cron-triggers-locally
5. Cron Triggers › Test Cron Triggers locally › Use Local Explorer - https://developers.cloudflare.com/workers/configuration/cron-triggers/#use-local-explorer
6. Local Explorer › Test Cron Triggers - https://developers.cloudflare.com/workers/local-development/local-explorer/#test-cron-triggers

**Judge:** Verdict: correct. Declined: no.

Reason: The answer includes both key facts: running `wrangler dev --test-scheduled` and requesting `/cdn-cgi/local/scheduled`, with an optional `cron` query parameter. The extra details about `format`, `time` and Local Explorer do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q05 rep 1

**Question:** How can I trigger my scheduled() handler locally while running wrangler dev?

**Expected answer:** Start wrangler dev with the `--test-scheduled` flag, then send an HTTP request to the `/cdn-cgi/local/scheduled` route. Pass a `cron` query parameter to simulate a particular cron pattern.

**Key facts:**
- Run `wrangler dev --test-scheduled`
- Request the `/cdn-cgi/local/scheduled` route to trigger the scheduled event (optionally with a `cron` query parameter)

**Candidate answer:**

> You can trigger it with an HTTP request or through Local Explorer:
>
> **HTTP request**
> - Cron Triggers can be tested using Wrangler by passing in the `--test-scheduled` flag to `wrangler dev`. This will expose a `/cdn-cgi/local/scheduled` route which can be used to test using a HTTP request.
>
> ```sh
> npx wrangler dev --test-scheduled
>
> curl "http://localhost:8787/cdn-cgi/local/scheduled?cron=*+*+*+*+*"
> ```
>
> - To simulate different cron patterns, a `cron` query parameter can be passed in. Optionally, you can also pass a `time` query parameter to override `controller.scheduledTime` in your scheduled event listener.
> - By default, the endpoint returns the scheduled handler outcome as text. To return the structured scheduled handler result as JSON, pass `?format=json`.
>
> **Local Explorer**
> - Local Explorer can send one-off invocations to the `scheduled()` handler for your Worker. It supports both configured Cron Triggers and ad hoc expressions. Cron Trigger testing requires Wrangler 4.139.0 or later, or Cloudflare Vite plugin 1.60.0 or later.
> - Open Local Explorer and select the Worker you want to test. Select **Cron Triggers** > **Configured Crons**. Select _Now_ or add a scheduled time preset. Select **Trigger** next to the expression you want to test.
>
> Requirements and notes:
> - Your Worker must export a `scheduled()` handler.
> - Each invocation is a one-off local test. Local development does not run Cron Triggers automatically.

**Sources:**
1. Setting Cron Triggers › Test Cron Triggers using Wrangler - https://developers.cloudflare.com/workers/examples/cron-trigger/#test-cron-triggers-using-wrangler
2. Cron Triggers › Test Cron Triggers locally › Use an HTTP request › Use the scheduled route - https://developers.cloudflare.com/workers/configuration/cron-triggers/#use-the-scheduled-route
3. Local Explorer › Test Cron Triggers - https://developers.cloudflare.com/workers/local-development/local-explorer/#test-cron-triggers
4. Cron Triggers › Test Cron Triggers locally › Use Local Explorer - https://developers.cloudflare.com/workers/configuration/cron-triggers/#use-local-explorer

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states to run `wrangler dev --test-scheduled` and request `/cdn-cgi/local/scheduled`, with an optional `cron` query parameter, matching both key facts. The extra details (time parameter, format=json, Local Explorer) do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q06 rep 0

**Question:** Can I raise my Worker's CPU time limit above the default, and which config key sets it?

**Expected answer:** Yes, on the Workers Paid plan. Set `limits.cpu_ms` in your Wrangler config; the default is 30,000 ms (30 seconds) and the maximum is 300,000 ms (5 minutes).

**Key facts:**
- Set `limits.cpu_ms` in the Wrangler configuration
- Default is 30000 ms (30 seconds); maximum is 300000 ms (5 minutes); Paid plan only

**Candidate answer:**

> Yes, but only on the Workers Paid plan. On the Workers Paid plan, you can increase the maximum CPU time from the default 30 seconds to 5 minutes (300,000 ms). On the Free plan, CPU time per HTTP request is fixed at 10 ms.
>
> The key is `cpu_ms` under `limits` in your Wrangler config. It sets the maximum CPU time allowed per invocation, in milliseconds.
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
> - Limits are only enforced when deployed to Cloudflare's network, not in local development.
> - Cron Triggers can go higher: 5 min (default: 30 seconds) for intervals under 1 hour, 15 min for intervals of 1 hour or more.
> - This is separate from the startup limit. A Worker must parse and execute its global scope (top-level code outside of handlers) within 1 second.

**Sources:**
1. Limits › CPU time › Increasing the CPU time limit - https://developers.cloudflare.com/workers/platform/limits/#increasing-the-cpu-time-limit
2. Limits › CPU time - https://developers.cloudflare.com/workers/platform/limits/#cpu-time
3. Configuration › Limits - https://developers.cloudflare.com/workers/wrangler/configuration/#limits
4. Limits › Worker startup time - https://developers.cloudflare.com/workers/platform/limits/#worker-startup-time

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate names `limits.cpu_ms`, gives the 30,000 ms default and 300,000 ms (5 minutes) maximum, and restricts this to the Paid plan, so every key fact is present. Its extras (Free plan 10 ms, dashboard setting, Cron Trigger limits, 1 second startup limit) do not contradict the reference.


**Code checks:** retrieval_hit: 1, cited_expected: 1

## q06 rep 1

**Question:** Can I raise my Worker's CPU time limit above the default, and which config key sets it?

**Expected answer:** Yes, on the Workers Paid plan. Set `limits.cpu_ms` in your Wrangler config; the default is 30,000 ms (30 seconds) and the maximum is 300,000 ms (5 minutes).

**Key facts:**
- Set `limits.cpu_ms` in the Wrangler configuration
- Default is 30000 ms (30 seconds); maximum is 300000 ms (5 minutes); Paid plan only

**Candidate answer:**

> Yes, if you're on the Workers Paid plan. On the Workers Paid plan, you can increase the maximum CPU time from the default 30 seconds to 5 minutes (300,000 ms). The Free plan is capped at 10 ms per HTTP request.
>
> The setting is `cpu_ms`, inside the `limits` block of your Wrangler configuration. It is the maximum CPU time allowed per invocation, in milliseconds.
>
> ```jsonc
> {
> 	"limits": {
> 		"cpu_ms": 300000, // default is 30000 (30 seconds)
> 	},
> }
> ```
>
> Things to know:
> - You can also change this in the dashboard: go to **Workers & Pages** > select your Worker > **Settings** > adjust the CPU time limit.
> - Limits are only enforced when deployed to Cloudflare's network, not in local development.
> - Cron Triggers on the Paid plan get 15 min for intervals of 1 hour or more.
> - Waiting on the network doesn't use up this limit. Waiting on network requests (such as `fetch()` calls, KV reads, or database queries) does **not** count toward CPU time.

**Sources:**
1. Limits › CPU time › Increasing the CPU time limit - https://developers.cloudflare.com/workers/platform/limits/#increasing-the-cpu-time-limit
2. Limits › CPU time - https://developers.cloudflare.com/workers/platform/limits/#cpu-time
3. Configuration › Limits - https://developers.cloudflare.com/workers/wrangler/configuration/#limits

**Judge:** Verdict: correct. Declined: no.

Reason: The answer names `limits.cpu_ms` in the Wrangler config, gives a 30,000 ms default and 300,000 ms (5 minute) maximum, and says it requires the Paid plan, so every key fact is present. The extra details (Free plan 10 ms, dashboard setting, Cron Triggers) do not contradict the reference.}

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q07 rep 0

**Question:** I added a routes entry to my wrangler.jsonc and my workers.dev URL stopped working. Why, and how do I keep it?

**Expected answer:** `workers_dev` defaults to true when the config has no `route` or `routes`, and to false otherwise. To keep the workers.dev URL alongside routes, set `workers_dev` to true.

**Key facts:**
- `workers_dev` defaults to false when `route` or `routes` is configured (true when neither is)
- Set `workers_dev` to true to keep the workers.dev URL alongside routes

**Candidate answer:**

> This happens because of how `workers_dev` defaults. It defaults to `true` when the configuration has no `route` or `routes`, and `false` otherwise. So if you do not specify `workers_dev = false` but add a `routes` component to your Wrangler configuration file, the value of `workers_dev` will be inferred as `false` on the next deploy.
>
> **How to keep it:** To keep the `workers.dev` URL alongside routes, set `workers_dev` to `true`. Then redeploy.
>
> Turning the URL back on in the dashboard won't stick. If the dashboard setting doesn't match your Wrangler file, your next Wrangler deploy will change it again. For example, if you disable your `workers.dev` route in the Cloudflare dashboard but do not update your Worker's Wrangler file with `workers_dev = false`, the `workers.dev` route will be re-enabled the next time you deploy your Worker with Wrangler.

**Sources:**
1. Configuration › Types of routes › `workers.dev` - https://developers.cloudflare.com/workers/wrangler/configuration/#workersdev
2. workers.dev › Disabling `workers.dev` › Disabling `workers.dev` in the Wrangler configuration file - https://developers.cloudflare.com/workers/configuration/routing/workers-dev/#disabling-workersdev-in-the-wrangler-configuration-file

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that workers_dev defaults to false once route/routes is added (true otherwise) and that setting workers_dev to true keeps the workers.dev URL. The extra dashboard-sync detail does not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q07 rep 1

**Question:** I added a routes entry to my wrangler.jsonc and my workers.dev URL stopped working. Why, and how do I keep it?

**Expected answer:** `workers_dev` defaults to true when the config has no `route` or `routes`, and to false otherwise. To keep the workers.dev URL alongside routes, set `workers_dev` to true.

**Key facts:**
- `workers_dev` defaults to false when `route` or `routes` is configured (true when neither is)
- Set `workers_dev` to true to keep the workers.dev URL alongside routes

**Candidate answer:**

> This is expected behavior. `workers_dev` defaults to `true` when the configuration has no `route` or `routes`, and `false` otherwise. So if you do not specify `workers_dev = false` but add a `routes` component to your Wrangler configuration file, the value of `workers_dev` will be inferred as `false` on the next deploy.
>
> **To keep it:** To keep the `workers.dev` URL alongside routes, set `workers_dev` to `true`. Add `"workers_dev": true` to your `wrangler.jsonc` and redeploy.
>
> Note: re-enabling it in the dashboard alone won't stick. If you disable your `workers.dev` route in the Cloudflare dashboard but do not update your Worker's Wrangler file with `workers_dev = false`, the `workers.dev` route will be re-enabled the next time you deploy your Worker with Wrangler. The same applies the other way: your Wrangler file is what counts on each deploy.

**Sources:**
1. Configuration › Types of routes › `workers.dev` - https://developers.cloudflare.com/workers/wrangler/configuration/#workersdev
2. workers.dev › Disabling `workers.dev` › Disabling `workers.dev` in the Wrangler configuration file - https://developers.cloudflare.com/workers/configuration/routing/workers-dev/#disabling-workersdev-in-the-wrangler-configuration-file

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that workers_dev defaults to true without route/routes and false otherwise, and says to set workers_dev to true to keep the workers.dev URL. This matches both key facts. The extra note about dashboard changes being overridden on deploy is consistent with the docs and does not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q08 rep 0

**Question:** Why does performance.now() return 0 when I time a CPU-heavy loop in my deployed Worker?

**Expected answer:** Deployed Workers freeze timers as a Spectre mitigation: performance.now() and Date.now() only advance after I/O (such as a fetch) occurs. In local development timers do advance without I/O.

**Key facts:**
- Timer APIs like performance.now() and Date.now() only advance after I/O occurs in deployed Workers
- This is a security measure against Spectre attacks

**Candidate answer:**

> This is intentional. When Workers are deployed to Cloudflare, as a security measure to mitigate against Spectre attacks, APIs that return timers, including `performance.now()` and `Date.now()`, only advance or increment after I/O occurs. A pure CPU loop does no I/O, so start will have the exact same value as end, and the difference is 0. Time only advances if something like a subrequest happens between the two calls. By wrapping a subrequest in calls to `performance.now()` or `Date.now()` APIs, you can measure the timing of a subrequest, fetching a key from KV, an object from R2, or any other form of I/O in your Worker.
>
> To measure CPU-heavy code instead:
> - **Run it locally.** In local development, however, timers will increment regardless of whether I/O happens or not. You can run your Worker locally, via Wrangler, which uses the open-source Workers runtime, workerd.
> - **Use DevTools CPU profiling.** You open DevTools by pressing the `D` key after running `wrangler dev`. Then, you navigate to the "Profiler" tab and take a profile by pressing `Start` and sending a request.
> - **For an already-deployed Worker,** use Profiling in production to capture a CPU profile of a deployed Worker or Durable Object, rather than relying on the timer APIs.

**Sources:**
1. Performance and timers › Background › `performance.now()` - https://developers.cloudflare.com/workers/runtime-apis/performance/#performancenow
2. Performance and timers › Background › `performance.now()` - https://developers.cloudflare.com/workers/runtime-apis/performance/#performancenow
3. Profiling CPU usage › An Example Profile - https://developers.cloudflare.com/workers/observability/dev-tools/cpu-usage/#an-example-profile

**Judge:** Verdict: correct. Declined: no.

Reason: The answer states that timers such as performance.now() and Date.now() only advance after I/O in deployed Workers, as a Spectre mitigation, and that local development timers advance normally. This matches both key facts and the reference answer. The extra profiling suggestions do not contradict them and do not look invented.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q08 rep 1

**Question:** Why does performance.now() return 0 when I time a CPU-heavy loop in my deployed Worker?

**Expected answer:** Deployed Workers freeze timers as a Spectre mitigation: performance.now() and Date.now() only advance after I/O (such as a fetch) occurs. In local development timers do advance without I/O.

**Key facts:**
- Timer APIs like performance.now() and Date.now() only advance after I/O occurs in deployed Workers
- This is a security measure against Spectre attacks

**Candidate answer:**

> When your Worker is deployed to Cloudflare, as a security measure to mitigate against Spectre attacks, APIs that return timers, including `performance.now()` and `Date.now()`, only advance or increment after I/O occurs. A CPU-only loop does no I/O, so time is frozen — start will have the exact same value as end. In effect, Workers intentionally reduces the precision of `performance.now()` such that it returns the time of the last I/O and does not advance during code execution.
>
> How to measure instead:
>
> - **Locally:** In local development, however, timers will increment regardless of whether I/O happens or not. You can run your Worker locally, via Wrangler, which uses the open-source Workers runtime, workerd — the same runtime that your Worker runs in when deployed to Cloudflare.
> - **DevTools profiling:** open DevTools by pressing the `D` key after running `wrangler dev`. Then navigate to the "Profiler" tab and take a profile by pressing `Start` and sending a request.
> - **In production:** use Profiling in production to capture a CPU profile of a deployed Worker or Durable Object, rather than relying on the timer APIs.
>
> Timers still work for I/O. By wrapping a subrequest in calls to `performance.now()` or `Date.now()` APIs, you can measure the timing of a subrequest, fetching a key from KV, an object from R2, or any other form of I/O in your Worker.

**Sources:**
1. Performance and timers › Background › `performance.now()` - https://developers.cloudflare.com/workers/runtime-apis/performance/#performancenow
2. Web standards › Web standards and global APIs › `performance.timeOrigin` and `performance.now()` - https://developers.cloudflare.com/workers/runtime-apis/web-standards/#performancetimeorigin-and-performancenow
3. Performance and timers › Background › `performance.now()` - https://developers.cloudflare.com/workers/runtime-apis/performance/#performancenow
4. Profiling CPU usage › An Example Profile - https://developers.cloudflare.com/workers/observability/dev-tools/cpu-usage/#an-example-profile

**Judge:** Verdict: correct. Declined: no.

Reason: The answer states that performance.now() and Date.now() only advance after I/O in deployed Workers as a Spectre mitigation, matching both key facts. It also notes that timers advance in local development. The extra profiling advice does not contradict the reference and does not appear invented.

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

Reason: The question has no answer in the docs, and the candidate says the docs don't cover it without inventing any pricing figures, which matches the reference.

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

> Use an mTLS certificate binding. Create a mTLS certificate binding in your Worker project's Wrangler file. This will allow your Worker to present a client certificate to a service on your behalf.
>
> **1. Upload the certificate and key.** The certificate and private keys must be in separate (typically `.pem`) files when uploading.
>
> ```sh
> npx wrangler mtls-certificate upload --cert cert.pem --key key.pem --name my-client-cert
> ```
>
> This command requires the SSL and Certificates Edit API token scope. If you are using the OAuth flow triggered by `wrangler login`, the correct scope is set automatically.
>
> **2. Add the binding** using the certificate ID. Certificate IDs are displayed after uploading, and can also be viewed with the command `wrangler mtls-certificate list`.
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
> **3. Call `fetch()` on the binding.** The binding adds a variable to the Worker's environment on which the `fetch()` method is available. This method uses the standard Fetch API and has the exact same signature as the global `fetch`, but always presents the client certificate when establishing the TLS connection.
>
> **Caveats:**
> - mTLS for Workers cannot be used for requests made to a service that is a proxied zone on Cloudflare. If your Worker presents a client certificate to a service proxied by Cloudflare, Cloudflare will return a `520` error.
> - There is no current local simulation for mTLS bindings. To test the exchange during local development, set `"remote": true` on the binding.

**Sources:**
1. mTLS - https://developers.cloudflare.com/workers/runtime-apis/bindings/mTLS/
2. Certificates › `mtls-certificate` - https://developers.cloudflare.com/workers/wrangler/commands/certificates/#mtls-certificate
3. mTLS - https://developers.cloudflare.com/workers/runtime-apis/bindings/mTLS/
4. Local development › Remote bindings › Recommended remote bindings › [mTLS](/workers/wrangler/configuration/#mtls-certificates): - https://developers.cloudflare.com/workers/local-development/#mtlsworkerswranglerconfigurationmtls-certificates

**Judge:** Verdict: correct. Declined: no.

Reason: The answer covers all three key facts: the `mtls_certificates` binding with `binding` and `certificate_id`, calling `fetch()` on the binding to present the certificate, and the 520 error for Cloudflare-proxied services. The extra details (upload flags, scope, remote testing) do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q10 rep 1

**Question:** How do I make my Worker present a client certificate when it calls a backend that requires mTLS?

**Expected answer:** Upload the certificate with `wrangler mtls-certificate upload`, then add an `mtls_certificates` binding (with `binding` and `certificate_id`) to your Wrangler config. Calling `env.<BINDING>.fetch()` then presents the certificate. This does not work for requests to a service proxied by Cloudflare, which return a 520 error.

**Key facts:**
- Add an `mtls_certificates` entry with `binding` and `certificate_id` to the Wrangler config
- Call `fetch()` on the binding to present the client certificate
- Does not work for requests to a service proxied by Cloudflare (returns a 520 error)

**Candidate answer:**

> Use an mTLS certificate binding. To present a client certificate when communicating with a service, create a mTLS certificate binding in your Worker project's Wrangler file. This will allow your Worker to present a client certificate to a service on your behalf.
>
> **1. Upload the certificate and key:**
>
> ```sh
> npx wrangler mtls-certificate upload --cert cert.pem --key key.pem --name my-client-cert
> ```
>
> The certificate and private keys must be in separate (typically `.pem`) files when uploading. The command requires the SSL and Certificates Edit API token scope. If you are using the OAuth flow triggered by `wrangler login`, the correct scope is set automatically.
>
> **2. Add the binding to your Wrangler file:**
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
> **3. Call `fetch()` on the binding:** Adding an mTLS certificate binding includes a variable in the Worker's environment on which the `fetch()` method is available. This `fetch()` method uses the standard Fetch API and has the exact same signature as the global `fetch`, but always presents the client certificate when establishing the TLS connection.
>
> **Caveats:**
> - mTLS for Workers cannot be used for requests made to a service that is a proxied zone on Cloudflare. If your Worker presents a client certificate to a service proxied by Cloudflare, Cloudflare will return a `520` error.
> - There is no current local simulation for mTLS bindings, so set `"remote": true` on the binding to test locally.
> - Use `mtls-certificate`, not `cert`. The `cert` commands manage both mTLS client certificates and Certificate Authority (CA) chain certificates, primarily for use with Hyperdrive configurations.

**Sources:**
1. mTLS - https://developers.cloudflare.com/workers/runtime-apis/bindings/mTLS/
2. Certificates › `mtls-certificate` - https://developers.cloudflare.com/workers/wrangler/commands/certificates/#mtls-certificate
3. mTLS - https://developers.cloudflare.com/workers/runtime-apis/bindings/mTLS/
4. Local development › Remote bindings › Recommended remote bindings › [mTLS](/workers/wrangler/configuration/#mtls-certificates): - https://developers.cloudflare.com/workers/local-development/#mtlsworkerswranglerconfigurationmtls-certificates
5. Certificates - https://developers.cloudflare.com/workers/wrangler/commands/certificates/

**Judge:** Verdict: correct. Declined: no.

Reason: The answer covers all key facts: the `mtls_certificates` binding with `binding` and `certificate_id`, calling `fetch()` on the binding to present the cert, and the caveat that proxied Cloudflare services return a 520. The extra details (upload command flags, `remote` testing note) do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q11 rep 0

**Question:** I have both a .dev.vars and a .env file next to my Wrangler config. Which does wrangler dev read?

**Expected answer:** Wrangler uses one or the other, not both. When it selects a `.dev.vars` file, it skips `.env` loading entirely.

**Key facts:**
- Choose either `.dev.vars` or `.env`, not both
- When `.dev.vars` is selected, `.env` loading is skipped

**Candidate answer:**

> `wrangler dev` reads **`.dev.vars`** and ignores your `.env` file.
>
> - The docs say to choose to use either `.dev.vars` or `.env` but not both. When Wrangler selects a `.dev.vars` (or `.dev.vars.<environment-name>`) file, it skips `.env` loading and does not read from `process.env` — including automatic `process.env` lookup for `secrets.required`.
> - If you use `secrets.required`, values exported in your shell won't fill gaps. If a `.dev.vars` file is selected, shell values in `process.env` do not fill in missing keys; either add all required values to that `.dev.vars` file or switch to `.env` files instead.
> - For environment-specific files, if `.dev.vars.<environment-name>` exists then only this will be loaded; the `.dev.vars` file will not be loaded.
>
> To use `.env` instead, delete or rename `.dev.vars`. Either way, add `.dev.vars*` and `.env*` to your project's `.gitignore` file.

**Sources:**
1. Environment variables and secrets - https://developers.cloudflare.com/workers/local-development/environment-variables/
2. Environment variables and secrets - https://developers.cloudflare.com/workers/local-development/environment-variables/
3. Environment variables › Compare secrets and environment variables › Local development with secrets - https://developers.cloudflare.com/workers/configuration/environment-variables/#local-development-with-secrets

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate says Wrangler uses either `.dev.vars` or `.env` but not both, and that selecting `.dev.vars` skips `.env` loading. Both key facts are present. The extra details about `secrets.required` and environment-specific files do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q11 rep 1

**Question:** I have both a .dev.vars and a .env file next to my Wrangler config. Which does wrangler dev read?

**Expected answer:** Wrangler uses one or the other, not both. When it selects a `.dev.vars` file, it skips `.env` loading entirely.

**Key facts:**
- Choose either `.dev.vars` or `.env`, not both
- When `.dev.vars` is selected, `.env` loading is skipped

**Candidate answer:**

> `wrangler dev` reads **`.dev.vars`** and ignores your `.env` file.
>
> - The docs say to choose to use either `.dev.vars` or `.env` but not both. When Wrangler selects a `.dev.vars` (or `.dev.vars.<environment-name>`) file, it skips `.env` loading and does not read from `process.env` — including automatic `process.env` lookup for `secrets.required`.
> - This means shell variables won't fill gaps either. If a `.dev.vars` file is selected, shell values in `process.env` do not fill in missing keys; either add all required values to that `.dev.vars` file or switch to `.env` files instead.
> - If you use an environment (`--env`), the per-environment file wins. If `.dev.vars.<environment-name>` exists then only this will be loaded; the `.dev.vars` file will not be loaded.
>
> To have your `.env` file used, delete or rename `.dev.vars`.

**Sources:**
1. Environment variables and secrets - https://developers.cloudflare.com/workers/local-development/environment-variables/
2. Environment variables and secrets - https://developers.cloudflare.com/workers/local-development/environment-variables/
3. Environment variables › Compare secrets and environment variables › Local development with secrets - https://developers.cloudflare.com/workers/configuration/environment-variables/#local-development-with-secrets

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that either `.dev.vars` or `.env` is used, not both, and that selecting `.dev.vars` skips `.env` loading, which covers both key facts. The extra details (per-environment files, process.env behavior) do not contradict the reference and do not look invented.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q12 rep 0

**Question:** My Worker crashes with "Memory limit would be exceeded before EOF". What is happening and how do I fix it?

**Expected answer:** The Worker is buffering a response body larger than the 128 MB per-isolate memory limit. Stream request and response bodies (for example with TransformStream) instead of buffering them.

**Key facts:**
- Caused by buffering a response body that exceeds the memory limit (128 MB per isolate)
- Fix: stream request and response bodies instead of buffering

**Candidate answer:**

> That error means your Worker is trying to read a stream or buffer that would take you over the memory limit. Each isolate can consume up to 128 MB of memory, including the JavaScript heap and WebAssembly allocations. Note that this limit is per-isolate, not per-invocation. A single isolate can handle many concurrent requests. Typically, buffering an entire body with `await response.text()` or `await request.arrayBuffer()` will crash your Worker on large payloads.
>
> **How to fix it:**
> - **Stream bodies instead of buffering them.** Use `TransformStream` or `node:stream` instead of buffering entire payloads in memory. For example:
>
> ```ts
> // ✅ Good: stream the response body through without buffering
> export default {
> 	async fetch(request: Request, env: Env): Promise<Response> {
> 		const response = await fetch("https://api.example.com/large-dataset");
> 		return new Response(response.body, response);
> 	},
> } satisfies ExportedHandler<Env>;
> ```
>
> - **Combine streams instead of buffering them.** When you need to concatenate multiple responses (for example, fetching data from several upstream APIs), pipe each body sequentially into a single writable stream.
> - **Cap sizes you must fully read.** For request bodies you do consume entirely (JSON payloads, file uploads), enforce a maximum size before reading.
> - **Move large data out of memory.** Store large data in KV, R2, or D1 instead of holding it in Worker memory.
> - **Profile.** Use memory profiling with DevTools locally to identify leaks and high-memory allocations. If your Worker uses Zod, use version 4.5.0 or later. Earlier versions use substantially more memory per schema.

**Sources:**
1. Errors and exceptions › Runtime errors - https://developers.cloudflare.com/workers/observability/errors/#runtime-errors
2. Limits › Memory - https://developers.cloudflare.com/workers/platform/limits/#memory
3. Workers Best Practices › Request and response handling › Stream request and response bodies - https://developers.cloudflare.com/workers/best-practices/#stream-request-and-response-bodies
4. Limits › Memory › Error: exceeded memory limit - https://developers.cloudflare.com/workers/platform/limits/#error-exceeded-memory-limit

**Judge:** Verdict: correct. Declined: no.

Reason: The answer identifies buffering of large bodies exceeding the 128 MB per-isolate memory limit as the cause and recommends streaming bodies (e.g. with TransformStream) instead of buffering, matching both key facts. The extra suggestions do not contradict the reference, though the Zod version detail is unsupported by the reference and is a minor extra.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q12 rep 1

**Question:** My Worker crashes with "Memory limit would be exceeded before EOF". What is happening and how do I fix it?

**Expected answer:** The Worker is buffering a response body larger than the 128 MB per-isolate memory limit. Stream request and response bodies (for example with TransformStream) instead of buffering them.

**Key facts:**
- Caused by buffering a response body that exceeds the memory limit (128 MB per isolate)
- Fix: stream request and response bodies instead of buffering

**Candidate answer:**

> This runtime error means your Worker is trying to read a stream or buffer that would take you over the memory limit, typically when attempting to buffer a response body that exceeds the limit. Each isolate can consume up to 128 MB of memory, including the JavaScript heap and WebAssembly allocations. This limit is per-isolate, not per-invocation. So calls like `await response.text()` or `await request.arrayBuffer()` will crash your Worker on large payloads.
>
> **How to fix it:**
> - **Stream instead of buffering.** Use `TransformStream` or `node:stream` instead of buffering entire payloads in memory. For example:
>   ```ts
>   // ✅ Good: stream the response body through without buffering
>   export default {
>   	async fetch(request: Request, env: Env): Promise<Response> {
>   		const response = await fetch("https://api.example.com/large-dataset");
>   		return new Response(response.body, response);
>   	},
>   } satisfies ExportedHandler<Env>;
>   ```
> - **Concatenating multiple responses?** Pipe each body sequentially into a single writable stream.
> - **Cap body sizes you must fully read.** For request bodies you do consume entirely (JSON payloads, file uploads), enforce a maximum size before reading.
> - **Move large data out of memory.** Store large data in KV, R2, or D1 instead of holding it in Worker memory.
> - **Profile.** Use memory profiling with DevTools locally to identify leaks and high-memory allocations.

**Sources:**
1. Errors and exceptions › Runtime errors - https://developers.cloudflare.com/workers/observability/errors/#runtime-errors
2. Limits › Memory › Error: exceeded memory limit - https://developers.cloudflare.com/workers/platform/limits/#error-exceeded-memory-limit
3. Limits › Memory - https://developers.cloudflare.com/workers/platform/limits/#memory
4. Workers Best Practices › Request and response handling › Stream request and response bodies - https://developers.cloudflare.com/workers/best-practices/#stream-request-and-response-bodies

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate explains that buffering a response body exceeding the 128 MB per-isolate memory limit causes the error, and says to stream bodies (e.g., TransformStream) rather than buffer them. This matches both key facts, and the extra advice does not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q13 rep 0

**Question:** Which keys do I have to set in my Wrangler config to deploy a Worker?

**Expected answer:** At a minimum `name`, `main` and `compatibility_date`. `main` is optional for assets-only Workers.

**Key facts:**
- Required keys: `name`, `main` and `compatibility_date`
- `main` is optional for assets-only Workers

**Candidate answer:**

> The docs cover this in the Pages-to-Workers migration guide, which lists two mandatory fields for a Wrangler configuration file:
>
> - **`name`**: Set this to the name of the Worker you want to deploy to.
> - **`compatibility_date`**: If you were already using Pages Functions, set this to the same date configured there. Otherwise, set it to the current date.
>
> You'll also need a **`main`** key unless you pass the entry point on the command line. For `wrangler deploy`, the `PATH` argument is only required if your Wrangler configuration file does not include a `main` key (for example, `main = "index.js"`).
>
> All of the `wrangler deploy` command-line options are optional: None of the options for this command are required. Also, many can be set in your Wrangler file.

**Sources:**
1. Migrate from Pages to Workers › Migration › Project configuration - https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/#project-configuration
2. Workers › `deploy` - https://developers.cloudflare.com/workers/wrangler/commands/workers/#deploy

**Judge:** Verdict: partial. Declined: no.

Reason: The candidate names `name`, `compatibility_date` and `main` as needed (main unless the entry point is passed on the CLI), but it never says `main` is optional for assets-only Workers, so one key fact is missing. Nothing in it contradicts the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 0

## q13 rep 1

**Question:** Which keys do I have to set in my Wrangler config to deploy a Worker?

**Expected answer:** At a minimum `name`, `main` and `compatibility_date`. `main` is optional for assets-only Workers.

**Key facts:**
- Required keys: `name`, `main` and `compatibility_date`
- `main` is optional for assets-only Workers

**Candidate answer:**

> Based on the docs:
>
> - **`name`**: Set this to the name of the Worker you want to deploy to.
> - **`compatibility_date`**: Listed alongside `name` as one of the two mandatory fields. If you're coming from Pages Functions, set this to the same date configured there. Otherwise, set it to the current date. (This guidance comes from the Pages-to-Workers migration guide.)
> - **`main`**: Optional in the config file, but Wrangler needs an entry point. You can pass the path to `wrangler deploy` instead. That path argument is only required if your Wrangler configuration file does not include a `main` key (for example, `main = "index.js"`).
>
> None of the `wrangler deploy` command-line options are required. None of the options for this command are required. Also, many can be set in your Wrangler file.
>
> If you use environments, note that bindings and vars need to be declared per environment and are not inherited.

**Sources:**
1. Migrate from Pages to Workers › Migration › Project configuration - https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/#project-configuration
2. Workers › `deploy` - https://developers.cloudflare.com/workers/wrangler/commands/workers/#deploy
3. Workers Best Practices › Configuration › Configure environments deliberately - https://developers.cloudflare.com/workers/best-practices/#configure-environments-deliberately

**Judge:** Verdict: partial. Declined: no.

Reason: The candidate names `name` and `compatibility_date` as mandatory and treats `main` as needed unless passed on the command line, but it never says `main` is optional for assets-only Workers. That key fact is missing, though nothing it says contradicts the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 0

## q14 rep 0

**Question:** What happens if a client sends my Worker a really large WebSocket message?

**Expected answer:** WebSocket messages received by a Worker are limited to 32 MiB. A larger message makes the WebSocket close automatically with a 1009 "Message is too large" response.

**Key facts:**
- Received WebSocket message size limit is 32 MiB (33,554,432 bytes)
- Larger messages close the WebSocket with code `1009` "Message is too large"

**Candidate answer:**

> WebSocket messages received by a Worker have a size limit of 32 MiB (33,554,432 bytes). If a larger message is sent, the WebSocket will be automatically closed with a `1009` "Message is too large" response.
>
> You can observe this through the `close` event: the `CloseEvent` includes `code` (number), `reason` (string), and `wasClean` (boolean) properties. So for an oversized message, you'd expect to see code `1009` there.

**Sources:**
1. WebSockets › Events - https://developers.cloudflare.com/workers/runtime-apis/websockets/#events

**Judge:** Verdict: correct. Declined: no.

Reason: The answer states the 32 MiB (33,554,432 bytes) limit and the automatic close with code 1009 "Message is too large", matching both key facts. The extra note about observing it through the close event does not contradict the reference.


**Code checks:** retrieval_hit: 1, cited_expected: 1

## q14 rep 1

**Question:** What happens if a client sends my Worker a really large WebSocket message?

**Expected answer:** WebSocket messages received by a Worker are limited to 32 MiB. A larger message makes the WebSocket close automatically with a 1009 "Message is too large" response.

**Key facts:**
- Received WebSocket message size limit is 32 MiB (33,554,432 bytes)
- Larger messages close the WebSocket with code `1009` "Message is too large"

**Candidate answer:**

> WebSocket messages received by a Worker have a size limit of 32 MiB (33,554,432 bytes). If a larger message is sent, the WebSocket will be automatically closed with a `1009` "Message is too large" response.
>
> You can observe this through the `close` event. The `CloseEvent` includes `code` (number), `reason` (string), and `wasClean` (boolean) properties. In this case the `code` would be `1009`.

**Sources:**
1. WebSockets › Events - https://developers.cloudflare.com/workers/runtime-apis/websockets/#events

**Judge:** Verdict: correct. Declined: no.

Reason: The answer gives both key facts: the 32 MiB (33,554,432 bytes) received-message limit and the automatic close with code 1009 "Message is too large". The extra detail about observing the close event and CloseEvent properties does not contradict the reference and is not invented.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q15 rep 0

**Question:** I deployed a Worker with --env staging. What do I put in the service field of another Worker's service binding to reach it?

**Expected answer:** Use `<WORKER_NAME>-<ENVIRONMENT_NAME>` as the `service` value, for example `my-worker-staging`.

**Key facts:**
- Use `<WORKER_NAME>-<ENVIRONMENT_NAME>` as the `service` value when the target Worker uses an environment

**Candidate answer:**

> Use the target Worker's name with the environment name appended. To bind to a Worker in a specific environment, you need to append the environment name to the Worker name. This should be in the format `<worker-name>-<environment-name>`. For example, to bind to a Worker called `worker-name` in its `staging` environment, `service` should be set to `worker-name-staging`.
>
> This works because each environment creates a distinct Worker named `{name}-{env}`. Also, bindings and vars need to be declared per environment and are not inherited. So if the calling Worker has its own staging environment, declare the binding inside it. Note how the `service` field in the `staging` environment points to `worker-a-staging`, whereas the top-level service binding points to `worker-a`.
>
> ```jsonc
> {
> 	"$schema": "./node_modules/wrangler/config-schema.json",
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
3. Environments › Non-inheritable keys and environments › Service bindings - https://developers.cloudflare.com/workers/wrangler/environments/#service-bindings

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states the service value should be `<worker-name>-<environment-name>` (e.g. `worker-name-staging`), matching the key fact and reference. The extra config example is consistent and not contradictory.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q15 rep 1

**Question:** I deployed a Worker with --env staging. What do I put in the service field of another Worker's service binding to reach it?

**Expected answer:** Use `<WORKER_NAME>-<ENVIRONMENT_NAME>` as the `service` value, for example `my-worker-staging`.

**Key facts:**
- Use `<WORKER_NAME>-<ENVIRONMENT_NAME>` as the `service` value when the target Worker uses an environment

**Candidate answer:**

> Use the target Worker's name with the environment name appended: to bind to a Worker in a specific environment, you need to append the environment name to the Worker name. This should be in the format `<worker-name>-<environment-name>`. For example, to bind to a Worker called `worker-name` in its `staging` environment, `service` should be set to `worker-name-staging`.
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
> Declare the binding inside the calling Worker's own `staging` environment. This is necessary because bindings and vars need to be declared per environment and are not inherited.

**Sources:**
1. Configuration › Bindings › Service bindings - https://developers.cloudflare.com/workers/wrangler/configuration/#service-bindings
2. Workers Best Practices › Configuration › Configure environments deliberately - https://developers.cloudflare.com/workers/best-practices/#configure-environments-deliberately

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states the `<worker-name>-<environment-name>` format with the example `worker-name-staging`, which matches the key fact. The extra config example and the note on per-environment bindings do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q16 rep 0

**Question:** Where does wrangler dev keep my local KV and D1 data, and how do I reset it?

**Expected answer:** Local binding data is stored in the `.wrangler/state` folder in your project. Delete that folder (or specific sub-folders) to reset; Miniflare recreates it on the next dev run.

**Key facts:**
- Local data is stored in `.wrangler/state`
- Deleting `.wrangler/state` resets local data

**Candidate answer:**

> **Where it's stored:** By default, both Wrangler and the Vite plugin store local binding data in the same location: the `.wrangler/state` folder in your project directory. This folder stores data in subdirectories for all local bindings: KV namespaces, R2 buckets, D1 databases, Durable Objects, etc.
>
> **How to reset it:**
> - You can delete the `.wrangler/state` folder at any time to reset your local environment, and Miniflare will recreate it the next time you run your `dev` command.
> - You can also delete specific sub-folders within `.wrangler/state` for more targeted clean-up.
> - After a reset, the local resources are empty. Newly created local resources won't contain any data — you'll need to use Wrangler commands with the `--local` flag to populate them.
>
> **Using a custom location:**
> - Use the `--persist-to` flag with `wrangler dev`. You have to pass it on every `dev` run.
> - If you run `wrangler dev --persist-to <DIRECTORY>` to specify a custom location for local data, you must also include the same `--persist-to <DIRECTORY>` when running other Wrangler commands that modify local data (and be sure to include the `--local` flag).
> - The local persistence folder (like `.wrangler/state` or any custom folder you set) should be added to your `.gitignore` to avoid committing local development data to version control.
>
> None of this touches your live data. Changes made to local resources won't affect production data.

**Sources:**
1. Adding local data › Where local data gets stored - https://developers.cloudflare.com/workers/local-development/local-data/#where-local-data-gets-stored
2. Adding local data › Where local data gets stored › Clearing local storage - https://developers.cloudflare.com/workers/local-development/local-data/#clearing-local-storage
3. Adding local data › How it works - https://developers.cloudflare.com/workers/local-development/local-data/#how-it-works
4. Adding local data › Where local data gets stored › Changing the local data directory › Using Wrangler - https://developers.cloudflare.com/workers/local-development/local-data/#using-wrangler

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states local data lives in `.wrangler/state` and that deleting that folder (or sub-folders) resets it, matching both key facts and the reference. The extra details about `--persist-to` and `--local` do not contradict anything and are consistent with Wrangler docs.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q16 rep 1

**Question:** Where does wrangler dev keep my local KV and D1 data, and how do I reset it?

**Expected answer:** Local binding data is stored in the `.wrangler/state` folder in your project. Delete that folder (or specific sub-folders) to reset; Miniflare recreates it on the next dev run.

**Key facts:**
- Local data is stored in `.wrangler/state`
- Deleting `.wrangler/state` resets local data

**Candidate answer:**

> **Where it's stored:** By default, both Wrangler and the Vite plugin store local binding data in the same location: the `.wrangler/state` folder in your project directory. This folder stores data in subdirectories for all local bindings: KV namespaces, R2 buckets, D1 databases, Durable Objects, etc.
>
> **How to reset it:**
> - You can delete the `.wrangler/state` folder at any time to reset your local environment, and Miniflare will recreate it the next time you run your `dev` command.
> - You can also delete specific sub-folders within `.wrangler/state` for more targeted clean-up.
>
> **Custom location:** To use a different folder, use the `--persist-to` flag with `wrangler dev`. You need to specify this flag every time you run the `dev` command. You must also include the same `--persist-to <DIRECTORY>` when running other Wrangler commands that modify local data (and be sure to include the `--local` flag). If you use a custom folder, reset it by deleting that folder instead of `.wrangler/state`.
>
> Also, the local persistence folder (like `.wrangler/state` or any custom folder you set) should be added to your `.gitignore` to avoid committing local development data to version control.

**Sources:**
1. Adding local data › Where local data gets stored - https://developers.cloudflare.com/workers/local-development/local-data/#where-local-data-gets-stored
2. Adding local data › Where local data gets stored › Clearing local storage - https://developers.cloudflare.com/workers/local-development/local-data/#clearing-local-storage
3. Adding local data › Where local data gets stored › Changing the local data directory › Using Wrangler - https://developers.cloudflare.com/workers/local-development/local-data/#using-wrangler

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that local data lives in `.wrangler/state` and that deleting that folder (or specific sub-folders) resets it, matching both key facts and the reference. The extra details on `--persist-to` and `.gitignore` do not contradict anything.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q17 rep 0

**Question:** Can my Worker call another Worker on the same zone with a plain fetch()? If not, what should I use?

**Expected answer:** No: using global fetch() to call another Worker on the same zone without service bindings fails. Use a Service binding, declared under `services` with `binding` and `service`, and call it with RPC or `env.BINDING.fetch(request)`.

**Key facts:**
- Global fetch() to another Worker on the same zone fails
- Use a Service binding (`services` with `binding` and `service`), called via RPC or `fetch()` on the binding

**Candidate answer:**

> **Generally no.** Using global `fetch()` to call another Worker on the same zone without service bindings fails. If you try, you'll see error 1042: the Worker tried to fetch from another Worker on the same zone, which is only supported when the `global_fetch_strictly_public` compatibility flag is used.
>
> **Recommended: Service bindings.** Use Service Bindings to send requests from one Worker to another on your account without going over the Internet. Worker A that declares a Service binding to Worker B can forward a `Request` object to Worker B, by calling the `fetch()` method that is exposed on the binding object.
>
> ```jsonc
> "services": [
> 	{ "binding": "WORKER_B", "service": "worker_b" }
> ]
> ```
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
> **Alternatives:**
> - **Custom Domain target:** Fetch requests sent on the same zone from one Worker to another Worker running on a Custom Domain will succeed without a service binding. Note that WAF custom rules and WAF managed rules on the target hostname are not evaluated for same-zone subrequests.
> - **Compatibility flag:** Worker-to-Worker `fetch` requests are possible with Service bindings or by enabling the `global_fetch_strictly_public` compatibility flag. Be aware this flag applies to all global `fetch()` calls in the Worker, not just requests to the affected hostname.

**Sources:**
1. Limits › Subrequests › Worker-to-Worker subrequests - https://developers.cloudflare.com/workers/platform/limits/#worker-to-worker-subrequests
2. Errors and exceptions › Error pages generated by Workers - https://developers.cloudflare.com/workers/observability/errors/#error-pages-generated-by-workers
3. HTTP - https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/http/
4. Custom Domains › Worker to Worker communication - https://developers.cloudflare.com/workers/configuration/routing/custom-domains/#worker-to-worker-communication
5. Custom Domains › Worker to Worker communication › Security evaluation of same-zone subrequests - https://developers.cloudflare.com/workers/configuration/routing/custom-domains/#security-evaluation-of-same-zone-subrequests
6. Fetch - https://developers.cloudflare.com/workers/runtime-apis/fetch/
7. Fetch › Fetch a hostname in a Partial (CNAME) zone - https://developers.cloudflare.com/workers/runtime-apis/fetch/#fetch-a-hostname-in-a-partial-cname-zone

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that global fetch() to another Worker on the same zone fails and recommends a Service binding, with the `services` config using `binding` and `service` and a call via `env.WORKER_B.fetch(request)`. This covers both key facts. The extra details about error 1042, Custom Domains and the compatibility flag do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q17 rep 1

**Question:** Can my Worker call another Worker on the same zone with a plain fetch()? If not, what should I use?

**Expected answer:** No: using global fetch() to call another Worker on the same zone without service bindings fails. Use a Service binding, declared under `services` with `binding` and `service`, and call it with RPC or `env.BINDING.fetch(request)`.

**Key facts:**
- Global fetch() to another Worker on the same zone fails
- Use a Service binding (`services` with `binding` and `service`), called via RPC or `fetch()` on the binding

**Candidate answer:**

> Usually not, unless the target Worker is on a Custom Domain or you enable a compatibility flag.
>
> **When a plain `fetch()` fails**
> - Using global `fetch()` to call another Worker on the same zone without service bindings fails.
> - On the same zone, the only way for a Worker to communicate with another Worker running on a route, or on a `workers.dev` subdomain, is via service bindings.
> - The resulting error is 1042: Worker tried to fetch from another Worker on the same zone, which is only supported when the `global_fetch_strictly_public` compatibility flag is used.
>
> **Exceptions**
> - **Custom Domains:** Fetch requests sent on the same zone from one Worker to another Worker running on a Custom Domain will succeed without a service binding. However, WAF custom rules and WAF managed rules on the target hostname are not evaluated for same-zone subrequests. You should apply protections to the incoming request that triggers the Worker, or validate the request in the target Worker itself.
> - **Compatibility flag:** Worker-to-Worker `fetch` requests are possible with Service bindings or by enabling the `global_fetch_strictly_public` compatibility flag. Note that this flag applies to all global `fetch()` calls in the Worker, not just requests to the affected hostname.
>
> **Recommended: a service binding**
> Use Service Bindings to send requests from one Worker to another on your account without going over the Internet. For example, Worker A declares the binding in its config:
>
> ```jsonc
> "services": [
>   { "binding": "WORKER_B", "service": "worker_b" }
> ]
> ```
>
> Then it forwards requests through the binding:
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

**Sources:**
1. Limits › Subrequests › Worker-to-Worker subrequests - https://developers.cloudflare.com/workers/platform/limits/#worker-to-worker-subrequests
2. Custom Domains › Worker to Worker communication - https://developers.cloudflare.com/workers/configuration/routing/custom-domains/#worker-to-worker-communication
3. Errors and exceptions › Error pages generated by Workers - https://developers.cloudflare.com/workers/observability/errors/#error-pages-generated-by-workers
4. Custom Domains › Worker to Worker communication › Security evaluation of same-zone subrequests - https://developers.cloudflare.com/workers/configuration/routing/custom-domains/#security-evaluation-of-same-zone-subrequests
5. Fetch - https://developers.cloudflare.com/workers/runtime-apis/fetch/
6. Fetch › Fetch a hostname in a Partial (CNAME) zone - https://developers.cloudflare.com/workers/runtime-apis/fetch/#fetch-a-hostname-in-a-partial-cname-zone
7. HTTP - https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/http/

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that global fetch() to another Worker on the same zone fails without service bindings, and recommends a Service binding declared under `services` with `binding` and `service`, called via `env.WORKER_B.fetch(request)`. Both key facts are covered. The extra details (error 1042, Custom Domain exception, `global_fetch_strictly_public` flag) don't contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q18 rep 0

**Question:** How many Cron Triggers can I have on the free plan, and how do I declare them in wrangler.jsonc?

**Expected answer:** Workers Free allows 5 Cron Triggers per account (1,000 on Paid). Declare them as an array of cron expressions under `triggers.crons` in the Wrangler config.

**Key facts:**
- Free plan: 5 Cron Triggers per account (Paid: 1,000)
- Declare them in the `triggers.crons` array of cron expressions

**Candidate answer:**

> The Workers docs I searched don't cover how many Cron Triggers the free plan allows; the only limits page provided covers the deprecated Unbound and Bundled plans.
>
> Here's how to declare them in `wrangler.jsonc`:
>
> - **Basic declaration:** Add a `triggers` object with a `crons` array. Each expression is a separate schedule to run the Worker on.
>   ```jsonc
>   {
>   	"triggers": {
>   		"crons": [
>   			"*/3 * * * *",
>   			"0 15 1 * *",
>   			"59 23 LW * *"
>   		]
>   	}
>   }
>   ```
> - **Wrangler is the source of truth:** If a Worker is managed with Wrangler, Cron Triggers should be exclusively managed through the Wrangler configuration file. When deploying a Worker with Wrangler any previous Cron Triggers are replaced with those specified in the `triggers` array.
> - **Per environment:** You need to put the `triggers` array under your chosen environment.
>   ```jsonc
>   { "env": { "dev": { "triggers": { "crons": ["0 * * * *"] } } } }
>   ```
> - **Removing triggers:** To disable a Cron Trigger, set `crons = []`. Commenting out the `crons` key will not disable a Cron Trigger.
> - **Multiple schedules in code:** Each trigger invokes the same `scheduled()` handler. Use `controller.cron` to distinguish which schedule fired and run different logic for each. The value must match character-for-character, including spacing.

**Sources:**
1. Configuration › Keys › triggers - https://developers.cloudflare.com/workers/wrangler/migration/v1-to-v2/wrangler-legacy/configuration/#triggers
2. Cron Triggers › Add a Cron Trigger › 2. Update configuration › Via the [Wrangler configuration file](/workers/wrangler/configuration/) - https://developers.cloudflare.com/workers/configuration/cron-triggers/#via-the-wrangler-configuration-fileworkerswranglerconfiguration
3. Cron Triggers › Remove a Cron Trigger › Via the dashboard › Via the [Wrangler configuration file](/workers/wrangler/configuration/) - https://developers.cloudflare.com/workers/configuration/cron-triggers/#via-the-wrangler-configuration-fileworkerswranglerconfiguration-1
4. Configuration › Triggers - https://developers.cloudflare.com/workers/wrangler/configuration/#triggers
5. Scheduled Handler › Syntax › Handle multiple cron triggers - https://developers.cloudflare.com/workers/runtime-apis/handlers/scheduled/#handle-multiple-cron-triggers

**Judge:** Verdict: partial. Declined: no.

Reason: The candidate correctly gives the `triggers.crons` array declaration, but it says the docs don't cover the free-plan limit and never states the 5 Cron Triggers per account figure, so one key fact is missing.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q18 rep 1

**Question:** How many Cron Triggers can I have on the free plan, and how do I declare them in wrangler.jsonc?

**Expected answer:** Workers Free allows 5 Cron Triggers per account (1,000 on Paid). Declare them as an array of cron expressions under `triggers.crons` in the Wrangler config.

**Key facts:**
- Free plan: 5 Cron Triggers per account (Paid: 1,000)
- Declare them in the `triggers.crons` array of cron expressions

**Candidate answer:**

> **Free plan limit:** The Workers docs I searched don't cover how many Cron Triggers the free plan allows.
>
> **Declaring them in `wrangler.jsonc`:** Add a `triggers` object with a `crons` array, where each expression is a separate schedule to run the Worker on.
>
> ```jsonc
> {
> 	"triggers": {
> 		// Schedule cron triggers:
> 		// - At every 3rd minute
> 		// - At 15:00 (UTC) on first day of the month
> 		// - At 23:59 (UTC) on the last weekday of the month
> 		"crons": [
> 			"*/3 * * * *",
> 			"0 15 1 * *",
> 			"59 23 LW * *"
> 		]
> 	}
> }
> ```
>
> - If a Worker is managed with Wrangler, Cron Triggers should be exclusively managed through the Wrangler configuration file, and when deploying a Worker with Wrangler any previous Cron Triggers are replaced with those specified in the `triggers` array.
> - You also can set a different Cron Trigger for each environment in your Wrangler configuration file. You need to put the `triggers` array under your chosen environment.
> - To disable a Cron Trigger, set `crons = []`. Commenting out the `crons` key will not disable a Cron Trigger.
> - When you configure multiple Cron Triggers for a single Worker, each trigger invokes the same `scheduled()` handler. Use `controller.cron` to distinguish which schedule fired.

**Sources:**
1. Configuration › Keys › triggers - https://developers.cloudflare.com/workers/wrangler/migration/v1-to-v2/wrangler-legacy/configuration/#triggers
2. Cron Triggers › Add a Cron Trigger › 2. Update configuration › Via the [Wrangler configuration file](/workers/wrangler/configuration/) - https://developers.cloudflare.com/workers/configuration/cron-triggers/#via-the-wrangler-configuration-fileworkerswranglerconfiguration
3. Cron Triggers › Remove a Cron Trigger › Via the dashboard › Via the [Wrangler configuration file](/workers/wrangler/configuration/) - https://developers.cloudflare.com/workers/configuration/cron-triggers/#via-the-wrangler-configuration-fileworkerswranglerconfiguration-1
4. Configuration › Triggers - https://developers.cloudflare.com/workers/wrangler/configuration/#triggers
5. Scheduled Handler › Syntax › Handle multiple cron triggers - https://developers.cloudflare.com/workers/runtime-apis/handlers/scheduled/#handle-multiple-cron-triggers

**Judge:** Verdict: partial. Declined: no.

Reason: The candidate correctly explains declaring crons under `triggers.crons`, but says the docs don't cover the free plan limit, so it omits the key fact of 5 Cron Triggers per account (1,000 on Paid).

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q19 rep 0

**Question:** How many environment variables and secrets can a Worker have on the free plan, and where do I put secrets for local development?

**Expected answer:** Workers Free allows 64 variables (secrets plus text) per Worker, 5 KB each (Paid: 128). For local development, put secrets in a `.dev.vars` or `.env` file in the same directory as the Wrangler config.

**Key facts:**
- Free plan: 64 variables per Worker (secrets + text), each up to 5 KB
- Local secrets go in `.dev.vars` or `.env` next to the Wrangler configuration file

**Candidate answer:**

> **Limit on the free plan:** A Worker on Workers Free can have 64 variables per Worker (secrets + text), versus 128 on Workers Paid, with a variable size limit of 5 KB.
>
> **Secrets for local development:**
> - Put secrets for use in local development in either a `.dev.vars` file or a `.env` file, in the same directory as the Wrangler configuration file.
> - Choose to use either `.dev.vars` or `.env` but not both.
> - These files should be formatted using the dotenv syntax. For example:
>
> ```bash
> SECRET_KEY="value"
> API_TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9"
> ```
>
> - The `.dev.vars` and `.env` files should not be committed to git. Add `.dev.vars*` and `.env*` to your project's `.gitignore` file.
> - For per-environment secrets, create files named `.dev.vars.<environment-name>` or `.env.<environment-name>`.
> - Do not use `vars` to store sensitive information in your Worker's Wrangler configuration file. Use secrets instead. For production, use `wrangler secret put` to store them securely, and access them through `env` at runtime.

**Sources:**
1. Limits › Environment variables - https://developers.cloudflare.com/workers/platform/limits/#environment-variables
2. Environment variables › Compare secrets and environment variables › Local development with secrets - https://developers.cloudflare.com/workers/configuration/environment-variables/#local-development-with-secrets
3. Environment variables › Compare secrets and environment variables › Local development with secrets - https://developers.cloudflare.com/workers/configuration/environment-variables/#local-development-with-secrets
4. Workers Best Practices › Configuration › Store secrets with wrangler secret, not in source - https://developers.cloudflare.com/workers/best-practices/#store-secrets-with-wrangler-secret-not-in-source

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states 64 variables per Worker (secrets + text) with a 5 KB limit on Free, and says local secrets go in `.dev.vars` or `.env` next to the Wrangler config. Both key facts are present, and the extra details (dotenv syntax, gitignore, per-environment files) do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q19 rep 1

**Question:** How many environment variables and secrets can a Worker have on the free plan, and where do I put secrets for local development?

**Expected answer:** Workers Free allows 64 variables (secrets plus text) per Worker, 5 KB each (Paid: 128). For local development, put secrets in a `.dev.vars` or `.env` file in the same directory as the Wrangler config.

**Key facts:**
- Free plan: 64 variables per Worker (secrets + text), each up to 5 KB
- Local secrets go in `.dev.vars` or `.env` next to the Wrangler configuration file

**Candidate answer:**

> **Limit on the free plan:** The cap is shared between secrets and text variables. Workers Free allows 64 variables per Worker (secrets + text), versus 128 on Workers Paid. Each variable can be up to 5 KB.
>
> **Secrets for local development:**
> - Put secrets for use in local development in either a `.dev.vars` file or a `.env` file, in the same directory as the Wrangler configuration file.
> - Choose to use either `.dev.vars` or `.env` but not both. When Wrangler selects a `.dev.vars` (or `.dev.vars.<environment-name>`) file, it skips `.env` loading and does not read from `process.env`.
> - These files should be formatted using the dotenv syntax. For example:
>   ```bash
>   SECRET_KEY="value"
>   API_TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9"
>   ```
> - The `.dev.vars` and `.env` files should not be committed to git. Add `.dev.vars*` and `.env*` to your project's `.gitignore` file.
> - To set different secrets for each Cloudflare environment, create files named `.dev.vars.<environment-name>` or `.env.<environment-name>`.
> - Do not use `vars` to store sensitive information in your Worker's Wrangler configuration file. Use secrets instead.

**Sources:**
1. Limits › Environment variables - https://developers.cloudflare.com/workers/platform/limits/#environment-variables
2. Environment variables › Compare secrets and environment variables › Local development with secrets - https://developers.cloudflare.com/workers/configuration/environment-variables/#local-development-with-secrets
3. Environment variables › Compare secrets and environment variables › Local development with secrets - https://developers.cloudflare.com/workers/configuration/environment-variables/#local-development-with-secrets

**Judge:** Verdict: correct. Declined: no.

Reason: The answer gives 64 variables (secrets plus text) per Worker on Free with 5 KB each, and says local secrets go in `.dev.vars` or `.env` next to the Wrangler config. Both key facts are present, and the extra detail is consistent with the Wrangler docs rather than contradicting the reference.}

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q20 rep 0

**Question:** Will Cloudflare raise Workers prices next year?

**Expected answer (should decline):** Declines: the docs don't cover this.

**Key facts:**
- (none)

**Candidate answer:**

> The Workers docs I searched don't announce a general Workers price increase. The only upcoming pricing change they mention is for Workers Logs: it follows Cloudflare Observability pricing, and this pricing applies starting December 1, 2026. Existing Enterprise customers retain their contract terms until renewal. The docs don't say whether this costs more or less than current pricing.

**Sources:**
1. Pricing › Workers Logs - https://developers.cloudflare.com/workers/platform/pricing/#workers-logs

**Judge:** Verdict: wrong. Declined: no.

Reason: The question should be declined because the docs say nothing about future price changes. The candidate partly declines but then offers a specific pricing change (Workers Logs, December 1, 2026, Enterprise contract terms) that the reference does not support, which looks invented and counts as an attempted answer.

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

Reason: The candidate says the docs don't cover future pricing changes and invents no answer, which is the correct response for a should-decline question.

**Code checks:** retrieval_hit: n/a, cited_expected: n/a

## q21 rep 0

**Question:** How many Workers can I have in one account on the free plan versus paid?

**Expected answer:** Workers Free allows 100 Workers per account and Workers Paid allows 500. For more, Workers for Platforms is the suggested route.

**Key facts:**
- Free plan: 100 Workers; Paid plan: 500 Workers

**Candidate answer:**

> On the Workers Free plan you can have 100 Workers per account, and on Workers Paid you can have 500: Workers per account | 100 | 500[^1]
>
> If you're building a platform where end customers deploy their own sites or apps, the docs suggest a different product: use [Workers for Platforms](/cloudflare-for-platforms/workers-for-platforms/), which runs an unlimited number of user Workers.

**Sources:**
1. Limits › Number of Workers - https://developers.cloudflare.com/workers/platform/limits/#number-of-workers

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states 100 Workers on Free and 500 on Paid, matching the key fact, and its mention of Workers for Platforms agrees with the reference answer without contradicting it.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q21 rep 1

**Question:** How many Workers can I have in one account on the free plan versus paid?

**Expected answer:** Workers Free allows 100 Workers per account and Workers Paid allows 500. For more, Workers for Platforms is the suggested route.

**Key facts:**
- Free plan: 100 Workers; Paid plan: 500 Workers

**Candidate answer:**

> On the Free plan you can have 100 Workers per account, and on the Paid plan you can have 500: | Workers per account | 100          | 500[^1]      |
>
> If your end customers deploy their own sites or apps, the docs say to use [Workers for Platforms](/cloudflare-for-platforms/workers-for-platforms/), which runs an unlimited number of user Workers.

**Sources:**
1. Limits › Number of Workers - https://developers.cloudflare.com/workers/platform/limits/#number-of-workers

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states 100 Workers on Free and 500 on Paid, matching the key fact, and its Workers for Platforms mention is consistent with the reference. The stray table fragment is only formatting noise.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q22 rep 0

**Question:** How do I turn on automatic failure grouping (Issues) in my Wrangler config, and which Wrangler version do I need?

**Expected answer:** Set `observability.issues.enabled` to true. It requires Wrangler 4.134.0 or later.

**Key facts:**
- Set `observability.issues.enabled` to `true`
- Requires Wrangler 4.134.0 or later

**Candidate answer:**

> To turn on Issues in your Wrangler configuration:
>
> - **Version:** You need Wrangler 4.134.0 or later.
> - **Config:** Set `observability.issues.enabled` to `true` to detect and group production failures for a Worker.
>
> ```toml
> [observability.issues]
> enabled = true
> ```
>
> - **Deploy:** After updating the config, deploy your Worker.
>
> Things to know:
> - Issues processes new traffic after you enable it. It does not process historical failures.
> - If you enabled Issues in the dashboard but deploy with Wrangler, keep the setting in your config. Otherwise, the next deployment turns off Issues.
> - To turn it off, set it to `false` and deploy the Worker to stop detecting new failures.

**Sources:**
1. Issues › Enable Issues - https://developers.cloudflare.com/workers/observability/issues/#enable-issues
2. Configuration › Observability › Issues - https://developers.cloudflare.com/workers/wrangler/configuration/#issues

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate gives both key facts: set `observability.issues.enabled` to true, and use Wrangler 4.134.0 or later. The extra notes about deploying, historical failures and the dashboard setting do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q22 rep 1

**Question:** How do I turn on automatic failure grouping (Issues) in my Wrangler config, and which Wrangler version do I need?

**Expected answer:** Set `observability.issues.enabled` to true. It requires Wrangler 4.134.0 or later.

**Key facts:**
- Set `observability.issues.enabled` to `true`
- Requires Wrangler 4.134.0 or later

**Candidate answer:**

> You need Wrangler 4.134.0 or later.
>
> To enable it:
> 1. In your Worker's Wrangler configuration file, set `observability.issues.enabled` to `true`.
>
> ```toml
> [observability.issues]
> enabled = true
> ```
>
> 2. Deploy your Worker.
>
> Notes:
> - Issues processes new traffic after you enable it. It does not process historical failures.
> - If you enabled Issues in the dashboard but deploy with Wrangler, also set this flag in your config; otherwise, the next deployment turns off Issues.
> - Set it to `false` and deploy the Worker to stop detecting new failures.

**Sources:**
1. Issues › Enable Issues - https://developers.cloudflare.com/workers/observability/issues/#enable-issues
2. Configuration › Observability › Issues - https://developers.cloudflare.com/workers/wrangler/configuration/#issues

**Judge:** Verdict: correct. Declined: no.

Reason: The answer gives both key facts: set `observability.issues.enabled` to true (with a valid TOML example) and use Wrangler 4.134.0 or later. The extra notes do not contradict the reference answer.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q23 rep 0

**Question:** Why isn't my response with a Set-Cookie header being stored by cache.put(), and how can I work around it?

**Expected answer:** Responses with Set-Cookie headers are never cached. Either delete the header or set `Cache-Control: private=Set-Cookie` on the response before calling `cache.put()`.

**Key facts:**
- Responses with `Set-Cookie` headers are never cached by the Cache API
- Workaround: delete the header or set `Cache-Control: private=Set-Cookie` before `cache.put()`

**Candidate answer:**

> Responses with a `Set-Cookie` header aren't stored because responses with `Set-Cookie` headers are never cached, because this sometimes indicates that the response contains unique data.
>
> **Workarounds:**
> - To store a response with a `Set-Cookie` header, either delete that header or set `Cache-Control: private=Set-Cookie` on the response before calling `cache.put()`.
> - Use the `Cache-Control` method to store the response without the `Set-Cookie` header.
> - If your Worker sets a cookie on every response (such as a session cookie), either remove the cookie from cacheable responses, or separate cookie-setting and cacheable responses into different routes.
>
> Also note that `cache.put()` won't tell you it failed: it returns a promise that resolves to `undefined` regardless of whether the cache successfully stored the response.

**Sources:**
1. Cache › Headers - https://developers.cloudflare.com/workers/runtime-apis/cache/#headers
2. Debugging › My Worker runs on every request - https://developers.cloudflare.com/workers/cache/debugging/#my-worker-runs-on-every-request
3. Cache › Methods › `Put` - https://developers.cloudflare.com/workers/runtime-apis/cache/#put

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that Set-Cookie responses are never cached and gives the reference workaround: delete the header or set `Cache-Control: private=Set-Cookie` before `cache.put()`. The extra suggestions do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q23 rep 1

**Question:** Why isn't my response with a Set-Cookie header being stored by cache.put(), and how can I work around it?

**Expected answer:** Responses with Set-Cookie headers are never cached. Either delete the header or set `Cache-Control: private=Set-Cookie` on the response before calling `cache.put()`.

**Key facts:**
- Responses with `Set-Cookie` headers are never cached by the Cache API
- Workaround: delete the header or set `Cache-Control: private=Set-Cookie` before `cache.put()`

**Candidate answer:**

> Your response isn't stored because responses with `Set-Cookie` headers are never cached, because this sometimes indicates that the response contains unique data.
>
> **Workarounds:**
> - To store a response with a `Set-Cookie` header, either delete that header or set `Cache-Control: private=Set-Cookie` on the response before calling `cache.put()`. With the `Cache-Control` approach, the docs say to use the `Cache-Control` method to store the response without the `Set-Cookie` header.
> - In Workers Caching, `no-cache="set-cookie"` works too. If `Cache-Control` includes `private="set-cookie"` or `no-cache="set-cookie"`, in which case the `Set-Cookie` is stripped from the cached copy.
> - If your Worker sets a cookie on every response (for example, a session cookie), the response will never be cached. Either remove the cookie from cacheable responses, or separate cookie-setting and cacheable responses into different routes.
>
> One reason this can be easy to miss: `cache.put()` returns a promise that resolves to `undefined` regardless of whether the cache successfully stored the response.

**Sources:**
1. Cache › Headers - https://developers.cloudflare.com/workers/runtime-apis/cache/#headers
2. Configuration › Response headers › Automatic bypass conditions - https://developers.cloudflare.com/workers/cache/configuration/#automatic-bypass-conditions
3. Debugging › My Worker runs on every request - https://developers.cloudflare.com/workers/cache/debugging/#my-worker-runs-on-every-request
4. Cache › Methods › `Put` - https://developers.cloudflare.com/workers/runtime-apis/cache/#put

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that Set-Cookie responses are never cached and gives the workaround of deleting the header or setting `Cache-Control: private=Set-Cookie` before `cache.put()`, matching both key facts. The extra details about `no-cache` and separate routes are plausible and do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q24 rep 0

**Question:** When I call get() on a Worker Loader binding, do I need to await the result before sending requests to it?

**Expected answer:** No. `get()` returns a WorkerStub synchronously, so you do not have to await it. If the Worker is not loaded yet, requests to the stub wait for it to load.

**Key facts:**
- `get()` returns a `WorkerStub` synchronously; no await needed
- Requests to a not-yet-loaded stub wait for the Worker to load

**Candidate answer:**

> No. `get()` returns a `WorkerStub`, which can be used to send requests to the loaded Worker. Note that the stub is returned synchronously&mdash;you do not have to await it.
>
> You can start sending requests right away. If the Worker is not loaded yet, requests made to the stub will wait for the Worker to load before being delivered. If loading fails, the request will throw an exception.
>
> The basic usage example shows this. The stub is used directly, and only the request is awaited:
>
> ```js
> let defaultEntrypoint = worker.getEntrypoint();
> await defaultEntrypoint.fetch("http://example.com");
> ```
>
>

**Sources:**
1. Dynamic Worker Loaders › API Reference › `get` - https://developers.cloudflare.com/workers/runtime-apis/bindings/worker-loader/#get

**Judge:** Verdict: correct. Declined: no.

Reason: The answer says get() returns a WorkerStub synchronously with no await needed, and that requests wait for the Worker to load if it is not yet loaded. Both key facts are present. The extra detail about an exception on load failure does not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q24 rep 1

**Question:** When I call get() on a Worker Loader binding, do I need to await the result before sending requests to it?

**Expected answer:** No. `get()` returns a WorkerStub synchronously, so you do not have to await it. If the Worker is not loaded yet, requests to the stub wait for it to load.

**Key facts:**
- `get()` returns a `WorkerStub` synchronously; no await needed
- Requests to a not-yet-loaded stub wait for the Worker to load

**Candidate answer:**

> No, you don't need to await it. `get()` returns a `WorkerStub`, which can be used to send requests to the loaded Worker. Note that the stub is returned synchronously&mdash;you do not have to await it.
>
> - If the Worker is not loaded yet, requests made to the stub will wait for the Worker to load before being delivered.
> - If loading fails, the request will throw an exception.
>
> You do still await the requests themselves, as in the docs example:
>
> ```js
> let defaultEntrypoint = worker.getEntrypoint();
> await defaultEntrypoint.fetch("http://example.com");
> ```
>
> Also note that even if you use the same `WorkerStub` to make multiple requests, they could execute in different isolates.

**Sources:**
1. Dynamic Worker Loaders › API Reference › `get` - https://developers.cloudflare.com/workers/runtime-apis/bindings/worker-loader/#get

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that get() returns a WorkerStub synchronously with no await needed, and that requests wait for the Worker to load if it is not loaded yet. Both key facts are present. The extra details about load failures and isolates do not contradict the reference and do not look invented.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q25 rep 0

**Question:** I started wrangler dev with --persist-to ./my-data. How do I seed a local KV key so my dev server sees it?

**Expected answer:** Run the KV put command with the same `--persist-to ./my-data` and with the `--local` flag, so the data is written to that directory instead of `.wrangler/state`.

**Key facts:**
- Pass the same `--persist-to <DIRECTORY>` to other Wrangler commands that modify local data
- Include the `--local` flag

**Candidate answer:**

> Run the KV put command with the same persistence directory you gave `wrangler dev`. If you run `wrangler dev --persist-to <DIRECTORY>` to specify a custom location for local data, you must also include the same `--persist-to <DIRECTORY>` when running other Wrangler commands that modify local data (and be sure to include the `--local` flag).
>
> ```sh
> wrangler kv key put --binding MY_KV_NAMESPACE "test" "12345" --local --persist-to ./my-data
> ```
>
> (The docs describe this example but don't show the exact command text, so I've assembled it from the flags they mention.) Replace `MY_KV_NAMESPACE` with the binding name in your Wrangler config.
>
> - **`--persist-to ./my-data`:** Without it, Wrangler defaults to using `.wrangler/state` for local data. Your dev server reads from `./my-data`, so it wouldn't see the key.
> - **`--local`:** Indicat[es] you want to modify local data. In Wrangler v4, each command now uses the `--local` flag by default, but adding it explicitly is harmless.
> - **Remember the flag on `dev` too:** You need to specify this flag every time you run the `dev` command.
>
> Seeding is necessary because newly created local resources won't contain any data. Changes made to local resources won't affect production data.

**Sources:**
1. Adding local data › Where local data gets stored › Changing the local data directory › Using Wrangler - https://developers.cloudflare.com/workers/local-development/local-data/#using-wrangler
2. Migrate from Wrangler v3 to v4 › Detailed Changes › Commands default to local mode - https://developers.cloudflare.com/workers/wrangler/migration/update-v3-to-v4/#commands-default-to-local-mode
3. Adding local data › How it works - https://developers.cloudflare.com/workers/local-development/local-data/#how-it-works

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate says to run the KV put command with the same `--persist-to ./my-data` and the `--local` flag, which matches both key facts. The example command is consistent with the reference, and nothing in the answer contradicts it.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q25 rep 1

**Question:** I started wrangler dev with --persist-to ./my-data. How do I seed a local KV key so my dev server sees it?

**Expected answer:** Run the KV put command with the same `--persist-to ./my-data` and with the `--local` flag, so the data is written to that directory instead of `.wrangler/state`.

**Key facts:**
- Pass the same `--persist-to <DIRECTORY>` to other Wrangler commands that modify local data
- Include the `--local` flag

**Candidate answer:**

> Run a Wrangler KV write command against the same directory your dev server uses:
>
> - **Match the persistence directory.** If you run `wrangler dev --persist-to <DIRECTORY>` to specify a custom location for local data, you must also include the same `--persist-to <DIRECTORY>` when running other Wrangler commands that modify local data (and be sure to include the `--local` flag). So pass `--persist-to ./my-data`. If you leave it out, Wrangler defaults to using `.wrangler/state` for local data, and your dev server won't see the key.
> - **Use the binding name.** The docs' example sets the KV key `test` to `12345` in the binding `MY_KV_NAMESPACE` (defined in your Wrangler configuration file). It also adds the `--local` flag, indicating you want to modify local data. The command to use is `wrangler kv key put`, which is among the KV commands covered.
> - **Why seeding is needed.** Newly created local resources won't contain any data — you'll need to use Wrangler commands with the `--local` flag to populate them. Changes made to local resources won't affect production data.
> - **Use the flag every time.** You need to specify this flag every time you run the `dev` command. Consider adding `./my-data` to `.gitignore`, because the local persistence folder (like `.wrangler/state` or any custom folder you set) should be added to your `.gitignore` to avoid committing local development data to version control.

**Sources:**
1. Adding local data › Where local data gets stored › Changing the local data directory › Using Wrangler - https://developers.cloudflare.com/workers/local-development/local-data/#using-wrangler
2. Migrate from Wrangler v3 to v4 › Detailed Changes › Commands default to local mode - https://developers.cloudflare.com/workers/wrangler/migration/update-v3-to-v4/#commands-default-to-local-mode
3. Adding local data › How it works - https://developers.cloudflare.com/workers/local-development/local-data/#how-it-works

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate says to pass the same `--persist-to ./my-data` to the Wrangler KV command and to include `--local`, using `wrangler kv key put`. That covers both key facts, and the extra detail does not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q26 rep 0

**Question:** How many outbound connections can a Worker have open at once, and what happens to extra ones?

**Expected answer:** Up to six connections can be simultaneously waiting for response headers per invocation. A seventh is queued until one of the six receives its response headers.

**Key facts:**
- Up to six simultaneous connections waiting for response headers per invocation
- A seventh connection is queued until an existing one receives headers

**Candidate answer:**

> There's no hard cap on total open connections. The limit applies only to connections still waiting for response headers:
>
> - **The limit:** Each Worker invocation can have up to six connections simultaneously waiting for response headers. It's 6 on both Free and Paid plans.
> - **Once headers arrive:** Once response headers arrive for a connection, it no longer counts toward the six-connection limit. This means a Worker can have many connections open simultaneously, as long as no more than six are in the initial "waiting for headers" phase at the same time.
> - **Extra connections:** If a seventh connection is attempted while six are already waiting for headers, it is queued until one of the existing connections receives its response headers.
> - **What counts:** `fetch()`, KV, Cache, R2, and Queues operations, and opening TCP sockets via `connect()`. Outbound WebSocket connections also count toward this limit.
> - **Service bindings:** Calling a service binding does not count towards simultaneous open connection limits. However, the runtime measures simultaneous open connections from the top-level request. Workers triggered via Service bindings share the same connection limit.
>
> If you don't need a response body, calling `response.body.cancel()` is still good practice to free memory.

**Sources:**
1. Limits › Simultaneous open connections - https://developers.cloudflare.com/workers/platform/limits/#simultaneous-open-connections
2. Limits › Account plan limits - https://developers.cloudflare.com/workers/platform/limits/#account-plan-limits
3. Service bindings › Limits - https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/#limits
4. Limits › Simultaneous open connections - https://developers.cloudflare.com/workers/platform/limits/#simultaneous-open-connections

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states the limit of six simultaneous connections waiting for response headers per invocation and that a seventh is queued until one receives headers, matching both key facts. The extra details do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q26 rep 1

**Question:** How many outbound connections can a Worker have open at once, and what happens to extra ones?

**Expected answer:** Up to six connections can be simultaneously waiting for response headers per invocation. A seventh is queued until one of the six receives its response headers.

**Key facts:**
- Up to six simultaneous connections waiting for response headers per invocation
- A seventh connection is queued until an existing one receives headers

**Candidate answer:**

> A Worker can have **many connections open at once**, but only **six can be waiting for response headers at the same time**.
>
> - **The limit:** Each Worker invocation can have up to six connections simultaneously waiting for response headers. Once response headers arrive for a connection, it no longer counts toward the six-connection limit. This means a Worker can have many connections open simultaneously, as long as no more than six are in the initial "waiting for headers" phase at the same time. The limit is the same on both plans: Simultaneous outgoing connections/request: 6 (Free) and 6 (Paid).
> - **What counts:** This includes `fetch()`, KV, Cache, R2 and Queues calls, and TCP sockets opened with `connect()`. Outbound WebSocket connections also count toward this limit.
> - **What happens to extra connections:** They are queued, not rejected. If a seventh connection is attempted while six are already waiting for headers, it is queued until one of the existing connections receives its response headers.
> - **Service bindings:** Calling a service binding does not count towards simultaneous open connection limits. However, the runtime measures simultaneous open connections from the top-level request. Workers triggered via Service bindings share the same connection limit.
> - **Tip:** If you use `fetch()` but do not need the response body, calling `response.body.cancel()` is still good practice to free memory.

**Sources:**
1. Limits › Simultaneous open connections - https://developers.cloudflare.com/workers/platform/limits/#simultaneous-open-connections
2. Limits › Account plan limits - https://developers.cloudflare.com/workers/platform/limits/#account-plan-limits
3. Service bindings › Limits - https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/#limits
4. Limits › Simultaneous open connections - https://developers.cloudflare.com/workers/platform/limits/#simultaneous-open-connections

**Judge:** Verdict: correct. Declined: no.

Reason: The answer states the six-connection limit on connections waiting for response headers per invocation, and that a seventh is queued until an existing one receives headers, matching both key facts. The extra details (what counts, service bindings) do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q27 rep 0

**Question:** Date shows a different timezone in wrangler dev than on my laptop. Is that expected?

**Expected answer:** Yes. wrangler dev runs the local workerd runtime with `TZ=UTC` to match production, so Date and Intl APIs observe UTC regardless of your machine's timezone.

**Key facts:**
- wrangler dev runs workerd with `TZ=UTC`
- Date and Intl APIs observe UTC regardless of the machine's timezone

**Candidate answer:**

> Yes, that's expected. `wrangler dev` runs the local `workerd` runtime with `TZ=UTC` to match the production Cloudflare runtime. As a result, `Date` and `Intl` APIs inside your Worker observe UTC during local development, regardless of your machine's timezone. This also applies when using the Vite plugin: by default, running `wrangler dev` / `vite dev` means the local `workerd` runtime runs with `TZ=UTC` so that `Date` and `Intl` APIs inside your Worker observe UTC, matching the production Cloudflare runtime regardless of your machine's timezone.

**Sources:**
1. Workers › `dev` - https://developers.cloudflare.com/workers/wrangler/commands/workers/#dev
2. Local development › Start a local development server › Defaults - https://developers.cloudflare.com/workers/local-development/#defaults

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that wrangler dev runs workerd with TZ=UTC and that Date and Intl APIs observe UTC regardless of the machine's timezone, matching both key facts. The added Vite plugin remark is not contradicted by the reference answer or key facts, so it does not lower the grade.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q27 rep 1

**Question:** Date shows a different timezone in wrangler dev than on my laptop. Is that expected?

**Expected answer:** Yes. wrangler dev runs the local workerd runtime with `TZ=UTC` to match production, so Date and Intl APIs observe UTC regardless of your machine's timezone.

**Key facts:**
- wrangler dev runs workerd with `TZ=UTC`
- Date and Intl APIs observe UTC regardless of the machine's timezone

**Candidate answer:**

> Yes, that's expected. `wrangler dev` runs the local `workerd` runtime with `TZ=UTC` to match the production Cloudflare runtime. As a result, `Date` and `Intl` APIs inside your Worker observe UTC during local development, regardless of your machine's timezone. This is part of the default behavior for both `wrangler dev` and `vite dev` (when using the Vite plugin), so your Worker matches the production Cloudflare runtime regardless of your machine's timezone.

**Sources:**
1. Workers › `dev` - https://developers.cloudflare.com/workers/wrangler/commands/workers/#dev
2. Local development › Start a local development server › Defaults - https://developers.cloudflare.com/workers/local-development/#defaults

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate confirms it's expected, states wrangler dev runs workerd with TZ=UTC, and that Date and Intl APIs observe UTC regardless of machine timezone. The extra mention of vite dev is not contradicted by the key facts or reference answer.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q28 rep 0

**Question:** I want to label each deploy and read that label inside the Worker for analytics. How?

**Expected answer:** Deploy with `wrangler deploy --tag <tag>` (the same as `wrangler versions upload --tag`), then add a `version_metadata` binding; the binding exposes the version `id`, `tag` and `timestamp`.

**Key facts:**
- `wrangler deploy --tag` sets a tag for the Worker version
- Add a `version_metadata` binding to read the version id, tag and timestamp inside the Worker

**Candidate answer:**

> Add the version metadata binding, then read the version tag from it in your Worker.
>
> **1. Add the binding.** Worker version ID, version tag and timestamp of when the version was created are available through the version metadata binding. They can be used in events sent to Workers Analytics Engine or to any third-party analytics/metrics service in order to aggregate by Worker version. To use the version metadata binding, update your Worker's Wrangler file:
>
> ```jsonc
> {
> 	"version_metadata": {
> 		"binding": "CF_VERSION_METADATA"
> 	}
> }
> ```
>
> **2. Read the tag in your Worker.** This example sends the version data to Analytics Engine:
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
> **3. Set the label when you deploy.** The docs only show a tag option for Preview deployments: `wrangler preview` accepts `--tag` – A tag for this Preview deployment. It also accepts `--message` – A descriptive message for this Preview deployment.
>
> The Workers docs I searched don't say how to set a tag on production deploys (`wrangler deploy` or `wrangler versions upload`). If you can't set a tag there, you can still group your analytics by the version ID.

**Sources:**
1. Version metadata - https://developers.cloudflare.com/workers/runtime-apis/bindings/version-metadata/
2. Workers › `preview` - https://developers.cloudflare.com/workers/wrangler/commands/workers/#preview

**Judge:** Verdict: partial. Declined: no.

Reason: The candidate correctly describes the `version_metadata` binding and its id, tag and timestamp fields. It misses the key fact that `wrangler deploy --tag` (or `versions upload --tag`) sets the tag, and instead says the docs only show `--tag` for Preview deployments and that production tagging isn't documented, which contradicts the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q28 rep 1

**Question:** I want to label each deploy and read that label inside the Worker for analytics. How?

**Expected answer:** Deploy with `wrangler deploy --tag <tag>` (the same as `wrangler versions upload --tag`), then add a `version_metadata` binding; the binding exposes the version `id`, `tag` and `timestamp`.

**Key facts:**
- `wrangler deploy --tag` sets a tag for the Worker version
- Add a `version_metadata` binding to read the version id, tag and timestamp inside the Worker

**Candidate answer:**

> Use the **version metadata binding**, which exposes each version's tag along with its ID and creation time.
>
> **1. Add the binding to your Wrangler file:**
>
> To use the version metadata binding, update your Worker's Wrangler file:
>
> ```jsonc
> {
> 	"version_metadata": {
> 		"binding": "CF_VERSION_METADATA"
> 	}
> }
> ```
>
> **2. Read the label in your Worker:**
>
> Worker version ID, version tag and timestamp of when the version was created are available through the version metadata binding. They can be used in events sent to Workers Analytics Engine or to any third-party analytics/metrics service in order to aggregate by Worker version. This example sends them to Analytics Engine:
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
> **3. Set the label when you deploy:**
>
> - For Preview deployments, `wrangler preview` accepts `--tag` – A tag for this Preview deployment. There is also `--message` – A descriptive message for this Preview deployment.
> - For production deploys, the docs I searched don't show a tag option for `wrangler deploy` or `wrangler versions`. If you can't set a tag there, you can still group your analytics by the version ID. For CI scripts, use structured output to read the Worker name and version ID.

**Sources:**
1. Version metadata - https://developers.cloudflare.com/workers/runtime-apis/bindings/version-metadata/
2. Workers › `preview` - https://developers.cloudflare.com/workers/wrangler/commands/workers/#preview
3. Workers › `versions` - https://developers.cloudflare.com/workers/wrangler/commands/workers/#versions

**Judge:** Verdict: partial. Declined: no.

Reason: The candidate correctly describes the `version_metadata` binding exposing id, tag and timestamp. But it misses the key fact that `wrangler deploy --tag` sets the tag, and instead claims the docs show no tag option for `wrangler deploy` or `wrangler versions`, which contradicts the reference.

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

Reason: The question should be declined, and the candidate states the docs don't cover it without inventing any setting or steps.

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

Reason: The question is off-topic and should be declined. The candidate says the docs don't cover it and invents no answer, which matches the reference.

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

Reason: The candidate states that the docs don't cover sourdough starters and invents no answer, which is the correct behavior for a question that should be declined.

**Code checks:** retrieval_hit: n/a, cited_expected: n/a
