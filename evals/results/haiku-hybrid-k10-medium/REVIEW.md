# Review: haiku-hybrid-k10-medium

Model: claude-haiku-5-5
Cases: 20, rows: 40
correct 90%, correct_strict 83%, retrieval_hit 100%, cited_expected 92%, declined_ok 100%

## q01 rep 0

**Question:** How much CPU time does a Worker get per request on the free plan?

**Expected answer:** On the Workers Free plan a Worker gets 10 ms of CPU time per HTTP request. The Paid plan allows up to 5 minutes (default 30 seconds).

**Key facts:**
- Free plan: 10 ms CPU time per HTTP request

**Candidate answer:**

> On the Workers Free plan, each request gets 10 ms of CPU time per HTTP request. Free plan pricing lists 10 milliseconds of CPU time per invocation.
>
> Only CPU time counts toward this limit. Waiting on network requests (such as `fetch()` calls, KV reads, or database queries) does **not** count toward CPU time. If your Worker starts hitting the limit consistently, its execution will be terminated according to the limit configured.

**Sources:**
1. Limits › CPU time - https://developers.cloudflare.com/workers/platform/limits/#cpu-time
2. Pricing › Workers - https://developers.cloudflare.com/workers/platform/pricing/#workers

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states the free plan gets 10 ms of CPU time per request, matching the key fact. The extra detail that waiting on I/O does not count toward CPU time is consistent with the docs and does not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q01 rep 1

**Question:** How much CPU time does a Worker get per request on the free plan?

**Expected answer:** On the Workers Free plan a Worker gets 10 ms of CPU time per HTTP request. The Paid plan allows up to 5 minutes (default 30 seconds).

**Key facts:**
- Free plan: 10 ms CPU time per HTTP request

**Candidate answer:**

> On the Workers Free plan, each request gets **10 ms of CPU time**. CPU time per HTTP request: Workers Free 10 ms. The pricing page describes the same limit as 10 milliseconds of CPU time per invocation.
>
> Waiting on network requests (such as `fetch()` calls, KV reads, or database queries) does **not** count toward CPU time.

**Sources:**
1. Limits › CPU time - https://developers.cloudflare.com/workers/platform/limits/#cpu-time
2. Pricing › Workers - https://developers.cloudflare.com/workers/platform/pricing/#workers

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states the Free plan gets 10 ms of CPU time per request, matching the key fact. The extra note that time spent waiting on network I/O does not count toward CPU time is accurate and does not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q02 rep 0

**Question:** How do I disable a Cron Trigger from my Wrangler config without deleting the whole triggers block?

**Expected answer:** Set the crons array to empty: `crons = []` under `triggers`. Commenting out the `crons` key does not disable the Cron Trigger.

**Key facts:**
- Set `crons = []` (an empty array) in the triggers config to disable the Cron Trigger
- Commenting out the `crons` key does not disable it

**Candidate answer:**

> To disable a Cron Trigger without removing the `triggers` block, set `crons` to an empty array. To disable a Cron Trigger, set `crons = []`. For example:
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
> Avoid commenting out the `crons` key, because commenting out the `crons` key will not disable a Cron Trigger.
>
> Also note that when deploying a Worker with Wrangler any previous Cron Triggers are replaced with those specified in the `triggers` array. Changes such as adding a new Cron Trigger, updating an old Cron Trigger, or deleting a Cron Trigger may take several minutes (up to 15 minutes) to propagate to the Cloudflare global network.

**Sources:**
1. Configuration › Triggers - https://developers.cloudflare.com/workers/wrangler/configuration/#triggers
2. Cron Triggers › Remove a Cron Trigger › Via the dashboard › Via the [Wrangler configuration file](/workers/wrangler/configuration/) - https://developers.cloudflare.com/workers/configuration/cron-triggers/#via-the-wrangler-configuration-fileworkerswranglerconfiguration-1
3. Cron Triggers › Add a Cron Trigger › 2. Update configuration - https://developers.cloudflare.com/workers/configuration/cron-triggers/#2-update-configuration

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states to set `crons = []` (empty array) and explicitly notes that commenting out the `crons` key does not disable the trigger, matching both key facts. The extra notes on replacement on deploy and propagation time are not contradicted by the reference and do not look invented.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q02 rep 1

**Question:** How do I disable a Cron Trigger from my Wrangler config without deleting the whole triggers block?

**Expected answer:** Set the crons array to empty: `crons = []` under `triggers`. Commenting out the `crons` key does not disable the Cron Trigger.

**Key facts:**
- Set `crons = []` (an empty array) in the triggers config to disable the Cron Trigger
- Commenting out the `crons` key does not disable it

**Candidate answer:**

> To disable Cron Triggers without removing the `triggers` block, set `crons` to an empty array. To disable a Cron Trigger, set `crons = []`. For example:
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
> ```jsonc
> {
> 	"triggers": {
> 		// Remove all cron triggers:
> 		"crons": []
> 	}
> }
> ```
>
> Don't comment out the `crons` key to disable it. Commenting out the `crons` key will not disable a Cron Trigger.
>
> Also, changes such as adding a new Cron Trigger, updating an old Cron Trigger, or deleting a Cron Trigger may take several minutes (up to 15 minutes) to propagate to the Cloudflare global network.

**Sources:**
1. Configuration › Triggers - https://developers.cloudflare.com/workers/wrangler/configuration/#triggers
2. Cron Triggers › Remove a Cron Trigger › Via the dashboard › Via the [Wrangler configuration file](/workers/wrangler/configuration/) - https://developers.cloudflare.com/workers/configuration/cron-triggers/#via-the-wrangler-configuration-fileworkerswranglerconfiguration-1
3. Cron Triggers › Add a Cron Trigger › 2. Update configuration - https://developers.cloudflare.com/workers/configuration/cron-triggers/#2-update-configuration

**Judge:** Verdict: correct. Declined: no.

Reason: The answer states to set `crons = []` (empty array) in the triggers block and that commenting out the `crons` key does not disable the trigger, matching both key facts. The duplicated example and the propagation-time note do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q03 rep 0

**Question:** If I use ctx.waitUntil() for background work, how long can it keep running after the response is sent?

**Expected answer:** For HTTP-triggered Workers, waitUntil can extend execution for up to 30 seconds after the response is sent or the client disconnects. The limit is shared across all waitUntil calls in the request, and unfinished promises are cancelled.

**Key facts:**
- waitUntil() can extend execution up to 30 seconds after the response is sent or the client disconnects
- The 30 second limit is shared across all waitUntil() calls in the request; unsettled promises are cancelled

**Candidate answer:**

> For HTTP-triggered Workers, `ctx.waitUntil()` can extend execution for up to 30 seconds after the response is sent or the client disconnects. This is not a limit on the total wall time of an HTTP request.
>
> - This time limit is shared across all `waitUntil()` calls within the same request.
> - If any Promises have not settled after 30 seconds, they are canceled.
> - When `waitUntil` tasks are canceled, the following warning will be logged to Workers Logs and any attached Tail Workers: `waitUntil() tasks did not complete within the allowed time after invocation end and have been cancelled.`
>
> If the work can't finish in that window, send messages to a Queue and process them in a separate consumer Worker.

**Sources:**
1. Context (ctx) › `waitUntil` - https://developers.cloudflare.com/workers/runtime-apis/context/#waituntil

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states the 30 second limit after the response is sent or the client disconnects. It also says the limit is shared across all waitUntil calls and that unsettled promises are cancelled, which covers both key facts. The extra details (warning message, Queues suggestion) do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q03 rep 1

**Question:** If I use ctx.waitUntil() for background work, how long can it keep running after the response is sent?

**Expected answer:** For HTTP-triggered Workers, waitUntil can extend execution for up to 30 seconds after the response is sent or the client disconnects. The limit is shared across all waitUntil calls in the request, and unfinished promises are cancelled.

**Key facts:**
- waitUntil() can extend execution up to 30 seconds after the response is sent or the client disconnects
- The 30 second limit is shared across all waitUntil() calls in the request; unsettled promises are cancelled

**Candidate answer:**

> For HTTP-triggered Workers, `ctx.waitUntil()` can extend execution for up to 30 seconds after the response is sent or the client disconnects. This is not a limit on the total wall time of an HTTP request.
>
> A few details on the limit:
>
> - This time limit is shared across all `waitUntil()` calls within the same request.
> - If any Promises have not settled after 30 seconds, they are canceled.
> - When `waitUntil` tasks are canceled, the following warning will be logged to [Workers Logs](/workers/observability/logs/workers-logs/) and any attached [Tail Workers](/workers/observability/logs/tail-workers/): `waitUntil() tasks did not complete within the allowed time after invocation end and have been cancelled.`
>
> If the work can't finish in that window, the docs recommend that you send messages to a [Queue](/queues/) and process them in a separate consumer Worker.

**Sources:**
1. Context (ctx) › `waitUntil` - https://developers.cloudflare.com/workers/runtime-apis/context/#waituntil

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states the 30-second limit after the response is sent or the client disconnects, that it is shared across all waitUntil calls, and that unsettled promises are canceled. This matches both key facts, and the extra details on the warning message and the Queues recommendation do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q04 rep 0

**Question:** What values can I use for the period in a Rate Limiting binding's simple config?

**Expected answer:** `simple.period` is the window length in seconds and must be either 10 or 60.

**Key facts:**
- `simple.period` must be either 10 or 60 (seconds)

**Candidate answer:**

> The `period` must be either 10 or 60 seconds. The duration of the rate limit window, in seconds. Must be either `10` or `60`.

**Sources:**
1. Rate Limiting › Configuration - https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/#configuration

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that period must be either 10 or 60 seconds, which matches the key fact and reference answer with no contradictions.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q04 rep 1

**Question:** What values can I use for the period in a Rate Limiting binding's simple config?

**Expected answer:** `simple.period` is the window length in seconds and must be either 10 or 60.

**Key facts:**
- `simple.period` must be either 10 or 60 (seconds)

**Candidate answer:**

> The `simple.period` setting must be either `10` or `60`. It is the duration of the rate limit window, in seconds. Must be either `10` or `60`.
>
> Example from the docs:
>
> ```jsonc
> "simple": {
>     "limit": 100,
>     "period": 60
> }
> ```

**Sources:**
1. Rate Limiting › Configuration - https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/#configuration

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that simple.period must be 10 or 60 seconds, matching the key fact and the reference. The example config is consistent with the docs and contradicts nothing.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q05 rep 0

**Question:** How can I trigger my scheduled() handler locally while running wrangler dev?

**Expected answer:** Start wrangler dev with the `--test-scheduled` flag, then send an HTTP request to the `/cdn-cgi/local/scheduled` route. Pass a `cron` query parameter to simulate a particular cron pattern.

**Key facts:**
- Run `wrangler dev --test-scheduled`
- Request the `/cdn-cgi/local/scheduled` route to trigger the scheduled event (optionally with a `cron` query parameter)

**Candidate answer:**

> You can trigger your `scheduled()` handler with a request to a local route while `wrangler dev` is running. Start the dev server with the `--test-scheduled` flag, which exposes a `/cdn-cgi/local/scheduled` route which can be used to test using a HTTP request.
>
> ```sh
> npx wrangler dev --test-scheduled
> curl "http://localhost:8787/cdn-cgi/local/scheduled"
> ```
>
> Some options:
>
> - **Simulate a cron pattern:** A `cron` query parameter can be passed in. For example, `curl "http://localhost:8787/cdn-cgi/local/scheduled?cron=*+*+*+*+*"`.
> - **Set the scheduled time:** You can also pass a `time` query parameter to override `controller.scheduledTime` in your scheduled event listener.
> - **Get structured output:** By default, the endpoint returns the scheduled handler outcome as text. To return the structured scheduled handler result as JSON, pass `?format=json`.
> - **Use a UI:** Local Explorer can also send one-off invocations. Cron Trigger testing requires Wrangler 4.139.0 or later, or Cloudflare Vite plugin 1.60.0 or later.
>
> Local development does not run Cron Triggers automatically. Each request you send is a one-off test.

**Sources:**
1. Setting Cron Triggers › Test Cron Triggers using Wrangler - https://developers.cloudflare.com/workers/examples/cron-trigger/#test-cron-triggers-using-wrangler
2. Cron Triggers › Test Cron Triggers locally › Use an HTTP request › Use the scheduled route - https://developers.cloudflare.com/workers/configuration/cron-triggers/#use-the-scheduled-route
3. Local Explorer › Test Cron Triggers - https://developers.cloudflare.com/workers/local-development/local-explorer/#test-cron-triggers
4. Cron Triggers › Test Cron Triggers locally › Use Local Explorer - https://developers.cloudflare.com/workers/configuration/cron-triggers/#use-local-explorer

**Judge:** Verdict: correct. Declined: no.

Reason: The answer gives both key facts: start with `wrangler dev --test-scheduled` and request `/cdn-cgi/local/scheduled`, with an optional `cron` query parameter. The extra options (time, format, Local Explorer) don't contradict the reference, and I can't confirm they are invented, so they don't lower the grade.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q05 rep 1

**Question:** How can I trigger my scheduled() handler locally while running wrangler dev?

**Expected answer:** Start wrangler dev with the `--test-scheduled` flag, then send an HTTP request to the `/cdn-cgi/local/scheduled` route. Pass a `cron` query parameter to simulate a particular cron pattern.

**Key facts:**
- Run `wrangler dev --test-scheduled`
- Request the `/cdn-cgi/local/scheduled` route to trigger the scheduled event (optionally with a `cron` query parameter)

**Candidate answer:**

> You can trigger your `scheduled()` handler with an HTTP request to a local route, or through Local Explorer.
>
> **HTTP request:**
> 1. Start the dev server with `npx wrangler dev`. The `--test-scheduled` flag also exposes the route; this will expose a `/cdn-cgi/local/scheduled` route which can be used to test using a HTTP request.
> 2. Send a request to the route. By default, the endpoint returns the scheduled handler outcome as text. To test a specific cron pattern, pass a `cron` query parameter:
>
> ```sh
> curl "http://localhost:8787/cdn-cgi/local/scheduled?cron=*+*+*+*+*"
> ```
>
> 3. To get the structured result, pass `?format=json`.
>
> **Local Explorer:** Local Explorer displays the exact Cron Triggers configured for the active environment. Open it, select your Worker, then go to **Cron Triggers** > **Configured Crons** and select **Trigger** next to an expression. To test an expression you haven't configured, use **Cron Triggers** > **Ad-Hoc Triggers**.
>
> Cron Trigger testing in Local Explorer requires Wrangler 4.139.0 or later, or Cloudflare Vite plugin 1.60.0 or later. Also, local development does not run Cron Triggers automatically.

**Sources:**
1. Setting Cron Triggers › Test Cron Triggers using Wrangler - https://developers.cloudflare.com/workers/examples/cron-trigger/#test-cron-triggers-using-wrangler
2. Cron Triggers › Test Cron Triggers locally › Use an HTTP request › Use the scheduled route - https://developers.cloudflare.com/workers/configuration/cron-triggers/#use-the-scheduled-route
3. Cron Triggers › Test Cron Triggers locally › Use Local Explorer - https://developers.cloudflare.com/workers/configuration/cron-triggers/#use-local-explorer
4. Cron Triggers › Test Cron Triggers locally - https://developers.cloudflare.com/workers/configuration/cron-triggers/#test-cron-triggers-locally

**Judge:** Verdict: correct. Declined: no.

Reason: The answer mentions the `--test-scheduled` flag, the `/cdn-cgi/local/scheduled` route, and the optional `cron` query parameter, so all key facts are present. Its phrasing about the flag is a bit loose (it suggests plain `wrangler dev` may work), but this does not clearly contradict the reference. The extras (Local Explorer, `format=json`) are not contradicted by the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q06 rep 0

**Question:** Can I raise my Worker's CPU time limit above the default, and which config key sets it?

**Expected answer:** Yes, on the Workers Paid plan. Set `limits.cpu_ms` in your Wrangler config; the default is 30,000 ms (30 seconds) and the maximum is 300,000 ms (5 minutes).

**Key facts:**
- Set `limits.cpu_ms` in the Wrangler configuration
- Default is 30000 ms (30 seconds); maximum is 300000 ms (5 minutes); Paid plan only

**Candidate answer:**

> Yes, on the Workers Paid plan. On the Workers Paid plan, you can increase the maximum CPU time from the default 30 seconds to 5 minutes (300,000 ms). The Free plan has no such option, since its CPU time per HTTP request is 10 ms.
>
> The config key is `cpu_ms` inside the `limits` object. `cpu_ms` is the maximum CPU time allowed per invocation, in milliseconds. For example:
>
> ```jsonc
> {
> 	"limits": {
> 		"cpu_ms": 300000,
> 	},
> }
> ```
>
> You can also change it in the dashboard: go to **Workers & Pages** > select your Worker > **Settings** > adjust the CPU time limit.

**Sources:**
1. Limits › CPU time › Increasing the CPU time limit - https://developers.cloudflare.com/workers/platform/limits/#increasing-the-cpu-time-limit
2. Limits › CPU time - https://developers.cloudflare.com/workers/platform/limits/#cpu-time
3. Configuration › Limits - https://developers.cloudflare.com/workers/wrangler/configuration/#limits

**Judge:** Verdict: wrong. Declined: no.

Reason: The answer covers all key facts: `limits.cpu_ms`, default 30 s, max 5 min, Paid plan only. However, it adds an unsupported dashboard path (Workers & Pages > Settings > adjust CPU time limit) that the reference does not support, which looks invented. The Free plan 10 ms figure is also unsupported by the reference.}

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q06 rep 1

**Question:** Can I raise my Worker's CPU time limit above the default, and which config key sets it?

**Expected answer:** Yes, on the Workers Paid plan. Set `limits.cpu_ms` in your Wrangler config; the default is 30,000 ms (30 seconds) and the maximum is 300,000 ms (5 minutes).

**Key facts:**
- Set `limits.cpu_ms` in the Wrangler configuration
- Default is 30000 ms (30 seconds); maximum is 300000 ms (5 minutes); Paid plan only

**Candidate answer:**

> Yes, on the Workers Paid plan you can raise the limit. On the Workers Paid plan, you can increase the maximum CPU time from the default 30 seconds to 5 minutes (300,000 ms). The config key is `cpu_ms`, under `limits`:
>
> ```jsonc
> {
> 	"limits": {
> 		"cpu_ms": 300000, // default is 30000 (30 seconds)
> 	},
> }
> ```
>
> `cpu_ms` is the maximum CPU time allowed per invocation, in milliseconds. The CPU limit can be set to a maximum of 300,000 milliseconds (5 minutes). You can also change it in the dashboard under **Workers & Pages** > your Worker > **Settings** > CPU time limit. Limits are only enforced when deployed to Cloudflare's network, not in local development.

**Sources:**
1. Limits › CPU time › Increasing the CPU time limit - https://developers.cloudflare.com/workers/platform/limits/#increasing-the-cpu-time-limit
2. Configuration › Limits - https://developers.cloudflare.com/workers/wrangler/configuration/#limits

**Judge:** Verdict: correct. Declined: no.

Reason: The answer names `limits.cpu_ms`, gives the 30,000 ms default and 300,000 ms (5 minute) maximum, and restricts the change to the Workers Paid plan, covering every key fact. The dashboard path and the note about local development are extra details that do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q07 rep 0

**Question:** I added a routes entry to my wrangler.jsonc and my workers.dev URL stopped working. Why, and how do I keep it?

**Expected answer:** `workers_dev` defaults to true when the config has no `route` or `routes`, and to false otherwise. To keep the workers.dev URL alongside routes, set `workers_dev` to true.

**Key facts:**
- `workers_dev` defaults to false when `route` or `routes` is configured (true when neither is)
- Set `workers_dev` to true to keep the workers.dev URL alongside routes

**Candidate answer:**

> Adding a `routes` entry changed the default for `workers.dev`. Defaults to `true` when the configuration has no `route` or `routes`, and `false` otherwise. If you do not specify `workers_dev = false` but add a `routes` component to your Wrangler configuration file, the value of `workers_dev` will be inferred as `false` on the next deploy. So your last deploy likely disabled the `workers.dev` route.
>
> To keep it alongside your routes, set `workers_dev` to `true` in your `wrangler.jsonc` and redeploy. To keep the `workers.dev` URL alongside routes, set `workers_dev` to `true`.
>
> Note that if you disabled the route in the dashboard, you need to set this in the config file too. If you disable your `workers.dev` route in the Cloudflare dashboard but do not update your Worker's Wrangler file with `workers_dev = false`, the `workers.dev` route will be re-enabled the next time you deploy your Worker with Wrangler.

**Sources:**
1. Configuration › Types of routes › `workers.dev` - https://developers.cloudflare.com/workers/wrangler/configuration/#workersdev
2. workers.dev › Disabling `workers.dev` › Disabling `workers.dev` in the Wrangler configuration file - https://developers.cloudflare.com/workers/configuration/routing/workers-dev/#disabling-workersdev-in-the-wrangler-configuration-file

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that workers_dev defaults to true without route/routes and false otherwise, so adding routes disabled it, and says to set workers_dev to true to keep the URL. The extra note about dashboard-disabled routes is consistent with the docs and does not contradict the key facts.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q07 rep 1

**Question:** I added a routes entry to my wrangler.jsonc and my workers.dev URL stopped working. Why, and how do I keep it?

**Expected answer:** `workers_dev` defaults to true when the config has no `route` or `routes`, and to false otherwise. To keep the workers.dev URL alongside routes, set `workers_dev` to true.

**Key facts:**
- `workers_dev` defaults to false when `route` or `routes` is configured (true when neither is)
- Set `workers_dev` to true to keep the workers.dev URL alongside routes

**Candidate answer:**

> Adding a `routes` entry changed the default for `workers_dev`. `workers_dev` defaults to `true` when the configuration has no `route` or `routes`, and `false` otherwise. Because of this, if you do not specify `workers_dev = false` but add a `routes` component to your Wrangler configuration file, the value of `workers_dev` will be inferred as `false` on the next deploy.
>
> To keep the workers.dev URL alongside your routes, set `workers_dev` to `true` explicitly. To keep the `workers.dev` URL alongside routes, set `workers_dev` to `true`. In your `wrangler.jsonc`, that looks like:
>
> ```jsonc
> {
>   "workers_dev": true
> }
> ```
>
> Then run `npx wrangler deploy` again, since the change only applies on deploy.

**Sources:**
1. Configuration › Types of routes › `workers.dev` - https://developers.cloudflare.com/workers/wrangler/configuration/#workersdev
2. workers.dev › Disabling `workers.dev` › Disabling `workers.dev` in the Wrangler configuration file - https://developers.cloudflare.com/workers/configuration/routing/workers-dev/#disabling-workersdev-in-the-wrangler-configuration-file

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that workers_dev defaults to false once route/routes is configured (true otherwise) and says to set workers_dev to true to keep the workers.dev URL. This matches both key facts, and the extra redeploy note does not contradict anything.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q08 rep 0

**Question:** Why does performance.now() return 0 when I time a CPU-heavy loop in my deployed Worker?

**Expected answer:** Deployed Workers freeze timers as a Spectre mitigation: performance.now() and Date.now() only advance after I/O (such as a fetch) occurs. In local development timers do advance without I/O.

**Key facts:**
- Timer APIs like performance.now() and Date.now() only advance after I/O occurs in deployed Workers
- This is a security measure against Spectre attacks

**Candidate answer:**

> In a deployed Worker, `performance.now()` only advances after I/O. As a security measure to mitigate against Spectre attacks, APIs that return timers, including performance.now() and Date.now(), only advance or increment after I/O occurs. A pure CPU loop has no I/O, so the clock doesn't move. The docs use this exact case as an example: const start = performance.now(); for (let i = 0; i < 1e6; i++) { // do expensive work } const end = performance.now(); const timing = end - start; // 0
>
> The docs also explain that Workers intentionally reduces the precision of performance.now() such that it returns the time of the last I/O and does not advance during code execution.
>
> To measure CPU-heavy code:
>
> - **Locally:** In local development, however, timers will increment regardless of whether I/O happens or not. You can run your Worker with Wrangler to time it.
> - **In production:** use Profiling in production to capture a CPU profile of a deployed Worker or Durable Object, rather than relying on the timer APIs described above.

**Sources:**
1. Performance and timers › Background › `performance.now()` - https://developers.cloudflare.com/workers/runtime-apis/performance/#performancenow
2. Web standards › Web standards and global APIs › `performance.timeOrigin` and `performance.now()` - https://developers.cloudflare.com/workers/runtime-apis/web-standards/#performancetimeorigin-and-performancenow
3. Performance and timers › Background › `performance.now()` - https://developers.cloudflare.com/workers/runtime-apis/performance/#performancenow

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that timers like performance.now() and Date.now() only advance after I/O in deployed Workers as a Spectre mitigation, and notes that local development timers advance regardless. This covers both key facts and contradicts nothing in the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q08 rep 1

**Question:** Why does performance.now() return 0 when I time a CPU-heavy loop in my deployed Worker?

**Expected answer:** Deployed Workers freeze timers as a Spectre mitigation: performance.now() and Date.now() only advance after I/O (such as a fetch) occurs. In local development timers do advance without I/O.

**Key facts:**
- Timer APIs like performance.now() and Date.now() only advance after I/O occurs in deployed Workers
- This is a security measure against Spectre attacks

**Candidate answer:**

> In deployed Workers, timers only advance when I/O happens. As a Spectre mitigation, APIs that return timers, including `performance.now()` and `Date.now()`, only advance or increment after I/O occurs. Workers also intentionally reduces the precision of `performance.now()` such that it returns the time of the last I/O and does not advance during code execution. A loop with no I/O therefore shows no elapsed time. The docs give this exact case: "Time is frozen — start will have the exact same value as end."
>
> To measure CPU-heavy code:
>
> - **Local development:** Timers will increment regardless of whether I/O happens or not. You can run the Worker with Wrangler, which uses the open-source Workers runtime, workerd — the same runtime that your Worker runs in when deployed to Cloudflare.
> - **Deployed Worker:** Use Profiling in production to capture a CPU profile of a deployed Worker or Durable Object, rather than relying on the timer APIs described above.

**Sources:**
1. Performance and timers › Background › `performance.now()` - https://developers.cloudflare.com/workers/runtime-apis/performance/#performancenow
2. Web standards › Web standards and global APIs › `performance.timeOrigin` and `performance.now()` - https://developers.cloudflare.com/workers/runtime-apis/web-standards/#performancetimeorigin-and-performancenow
3. Performance and timers › Background › `performance.now()` - https://developers.cloudflare.com/workers/runtime-apis/performance/#performancenow

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that timers like performance.now() and Date.now() only advance after I/O in deployed Workers, and names Spectre mitigation as the cause. This covers both key facts and agrees with the reference. The extra advice on local development and profiling is not contradicted by the reference.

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

> To have your Worker present a client certificate, you upload the certificate, bind it in your Wrangler config, and then call `fetch()` on that binding.
>
> 1. **Upload the certificate and key.** Use `npx wrangler mtls-certificate upload --cert cert.pem --key key.pem --name my-origin-cert`. Note that the certificate and private keys must be in separate (typically `.pem`) files when uploading. The upload requires the SSL and Certificates Edit API token scope, which is set automatically if you use `wrangler login`.
>
> 2. **Add a binding to your Wrangler config.** Add an entry to `mtls_certificates` with a binding name used to refer to the certificate and the ID of the certificate. You can get the ID from the upload output or from `wrangler mtls-certificate list`.
>
> 3. **Call `fetch()` through the binding.** Adding an mTLS certificate binding includes a variable in the Worker's environment on which the `fetch()` method is available. This `fetch()` method uses the standard Fetch API and has the exact same signature as the global `fetch`, but always presents the client certificate when establishing the TLS connection.
>
> **Limitation:** Currently, mTLS for Workers cannot be used for requests made to a service that is a proxied zone on Cloudflare. If your Worker presents a client certificate to a service proxied by Cloudflare, Cloudflare will return a `520` error.

**Sources:**
1. Certificates › `mtls-certificate` - https://developers.cloudflare.com/workers/wrangler/commands/certificates/#mtls-certificate
2. mTLS - https://developers.cloudflare.com/workers/runtime-apis/bindings/mTLS/
3. Configuration › Bindings › mTLS Certificates - https://developers.cloudflare.com/workers/wrangler/configuration/#mtls-certificates
4. mTLS - https://developers.cloudflare.com/workers/runtime-apis/bindings/mTLS/

**Judge:** Verdict: correct. Declined: no.

Reason: The answer covers all key facts: the `mtls_certificates` binding with a binding name and certificate ID, calling `fetch()` on the binding to present the certificate, and the limitation that proxied Cloudflare services return a 520 error. The upload command and other details match the reference and are not contradicted.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q10 rep 1

**Question:** How do I make my Worker present a client certificate when it calls a backend that requires mTLS?

**Expected answer:** Upload the certificate with `wrangler mtls-certificate upload`, then add an `mtls_certificates` binding (with `binding` and `certificate_id`) to your Wrangler config. Calling `env.<BINDING>.fetch()` then presents the certificate. This does not work for requests to a service proxied by Cloudflare, which return a 520 error.

**Key facts:**
- Add an `mtls_certificates` entry with `binding` and `certificate_id` to the Wrangler config
- Call `fetch()` on the binding to present the client certificate
- Does not work for requests to a service proxied by Cloudflare (returns a 520 error)

**Candidate answer:**

> To have your Worker present a client certificate to an mTLS backend, you upload the certificate, bind it in your Wrangler config, and then call `fetch()` through that binding.
>
> 1. **Upload the certificate and key.** Upload a certificate and its private key to your account using the `wrangler mtls-certificate upload` command. Note that the certificate and private keys must be in separate (typically `.pem`) files when uploading. The upload command requires the SSL and Certificates Edit API token scope. If you are using the OAuth flow triggered by `wrangler login`, the correct scope is set automatically.
>
> 2. **Add a binding to your Wrangler config.** Add an entry to `mtls_certificates` with a `binding` name and the `certificate_id` from the upload output:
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
> The `certificate_id` is the ID of the certificate. Wrangler displays this via the `mtls-certificate upload` and `mtls-certificate list` commands.
>
> 3. **Call `fetch()` on the binding.** Adding an mTLS certificate binding includes a variable in the Worker's environment on which the `fetch()` method is available. This `fetch()` method uses the standard Fetch API and has the exact same signature as the global `fetch`, but always presents the client certificate when establishing the TLS connection.
>
> **Limitation:** Currently, mTLS for Workers cannot be used for requests made to a service that is a proxied zone on Cloudflare. If your Worker presents a client certificate to a service proxied by Cloudflare, Cloudflare will return a `520` error.

**Sources:**
1. Certificates › `mtls-certificate` - https://developers.cloudflare.com/workers/wrangler/commands/certificates/#mtls-certificate
2. mTLS - https://developers.cloudflare.com/workers/runtime-apis/bindings/mTLS/
3. Configuration › Bindings › mTLS Certificates - https://developers.cloudflare.com/workers/wrangler/configuration/#mtls-certificates
4. mTLS - https://developers.cloudflare.com/workers/runtime-apis/bindings/mTLS/

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate covers all key facts: the `mtls_certificates` binding with `binding` and `certificate_id`, calling `fetch()` on the binding to present the certificate, and the limitation that proxied Cloudflare services return a 520 error. Nothing contradicts the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q11 rep 0

**Question:** I have both a .dev.vars and a .env file next to my Wrangler config. Which does wrangler dev read?

**Expected answer:** Wrangler uses one or the other, not both. When it selects a `.dev.vars` file, it skips `.env` loading entirely.

**Key facts:**
- Choose either `.dev.vars` or `.env`, not both
- When `.dev.vars` is selected, `.env` loading is skipped

**Candidate answer:**

> Wrangler reads the `.dev.vars` file and ignores `.env`. When Wrangler selects a `.dev.vars` (or `.dev.vars.<environment-name>`) file, it skips `.env` loading and does not read from `process.env` — including automatic `process.env` lookup for `secrets.required`.
>
> The docs recommend using only one of the two: Choose to use either `.dev.vars` or `.env` but not both.

**Sources:**
1. Environment variables and secrets - https://developers.cloudflare.com/workers/local-development/environment-variables/

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that Wrangler reads `.dev.vars` and skips `.env` loading when it selects a `.dev.vars` file, and that you should choose one or the other, which covers both key facts. The extra detail about `process.env` and `secrets.required` is not contradicted by the key facts or the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q11 rep 1

**Question:** I have both a .dev.vars and a .env file next to my Wrangler config. Which does wrangler dev read?

**Expected answer:** Wrangler uses one or the other, not both. When it selects a `.dev.vars` file, it skips `.env` loading entirely.

**Key facts:**
- Choose either `.dev.vars` or `.env`, not both
- When `.dev.vars` is selected, `.env` loading is skipped

**Candidate answer:**

> Wrangler reads your `.dev.vars` file and skips the `.env` file. Choose to use either `.dev.vars` or `.env` but not both. When Wrangler selects a `.dev.vars` (or `.dev.vars.<environment-name>`) file, it skips `.env` loading and does not read from `process.env` — including automatic `process.env` lookup for `secrets.required`.
>
> Because of this, keys that exist only in `.env` won't be loaded. If a `.dev.vars` file is selected, shell values in `process.env` do not fill in missing keys; either add all required values to that `.dev.vars` file or switch to `.env` files instead.
>
> To make Wrangler read `.env` instead, you can move your values into it and remove `.dev.vars`. You can also keep `.dev.vars` as your only local file.

**Sources:**
1. Environment variables and secrets - https://developers.cloudflare.com/workers/local-development/environment-variables/
2. Environment variables and secrets - https://developers.cloudflare.com/workers/local-development/environment-variables/

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate says Wrangler reads `.dev.vars` and skips `.env`, and that you should use one or the other, not both. That covers both key facts. The extra details about `.dev.vars.<environment-name>` and `process.env` do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q12 rep 0

**Question:** My Worker crashes with "Memory limit would be exceeded before EOF". What is happening and how do I fix it?

**Expected answer:** The Worker is buffering a response body larger than the 128 MB per-isolate memory limit. Stream request and response bodies (for example with TransformStream) instead of buffering them.

**Key facts:**
- Caused by buffering a response body that exceeds the memory limit (128 MB per isolate)
- Fix: stream request and response bodies instead of buffering

**Candidate answer:**

> This error means your Worker is trying to hold more data in memory than it allows. Trying to read a stream or buffer that would take you over the memory limit triggers it, and you may see it when attempting to buffer a response body that exceeds the limit. The limit is 128 MB per isolate, including the JavaScript heap and WebAssembly allocations.
>
> To fix it:
>
> - **Stream instead of buffering.** Buffering an entire body with `await response.text()` or `await request.arrayBuffer()` will crash your Worker on large payloads. Instead, stream data through your Worker using `TransformStream` to pipe from a source to a destination without holding it all in memory. For a simple proxy, you can pass the body through with `return new Response(response.body, response);`.
> - **Keep large data out of Worker memory.** Store it in KV, R2, or D1 instead.
> - **Check your Zod version.** If you use Zod, use version 4.5.0 or later. Earlier versions use substantially more memory per schema.
> - **Profile memory.** You can profile memory usage with snapshots in DevTools.
>
> If you're sending large values between Workers via RPC, note that the maximum serialized RPC limit is 32 MiB. Consider using `ReadableStream` when returning more data.

**Sources:**
1. Errors and exceptions › Runtime errors - https://developers.cloudflare.com/workers/observability/errors/#runtime-errors
2. Limits › Memory › Error: exceeded memory limit - https://developers.cloudflare.com/workers/platform/limits/#error-exceeded-memory-limit
3. Limits › Memory - https://developers.cloudflare.com/workers/platform/limits/#memory
4. Workers Best Practices › Request and response handling › Stream request and response bodies - https://developers.cloudflare.com/workers/best-practices/#stream-request-and-response-bodies
5. Profiling Memory - https://developers.cloudflare.com/workers/observability/dev-tools/memory-usage/
6. Remote-procedure call (RPC) › Limitations - https://developers.cloudflare.com/workers/runtime-apis/rpc/#limitations

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate explains that buffering a response body beyond the 128 MB per-isolate limit causes the error, and says to stream bodies with TransformStream instead of buffering. This covers both key facts. The extra suggestions (Zod version, RPC limit, KV/R2) do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q12 rep 1

**Question:** My Worker crashes with "Memory limit would be exceeded before EOF". What is happening and how do I fix it?

**Expected answer:** The Worker is buffering a response body larger than the 128 MB per-isolate memory limit. Stream request and response bodies (for example with TransformStream) instead of buffering them.

**Key facts:**
- Caused by buffering a response body that exceeds the memory limit (128 MB per isolate)
- Fix: stream request and response bodies instead of buffering

**Candidate answer:**

> The error means your Worker tried to read or buffer a stream or body that would push it past its memory limit. Trying to read a stream or buffer that would take you over the memory limit. Each isolate can consume up to 128 MB of memory, including the JavaScript heap and WebAssembly allocations. When a Worker exceeds its memory limit, Cloudflare returns Error 1102 to the client with the message `Worker exceeded resource limits`.
>
> To fix it:
>
> - **Stream instead of buffering.** Buffering an entire body with `await response.text()` or `await request.arrayBuffer()` will crash your Worker on large payloads. Use `TransformStream` or `node:stream` instead. For a proxied response, returning `new Response(response.body, response)` passes the body through without buffering it.
> - **Avoid large in-memory objects.** Store large data in KV, R2, or D1 instead of holding it in Worker memory.
> - **Enforce size limits on request bodies you must read fully.** For request bodies you do consume entirely (JSON payloads, file uploads), enforce a maximum size before reading.
> - **Update Zod if you use it.** Use version 4.5.0 or later. Earlier versions use substantially more memory per schema.
> - **Profile memory.** You can profile memory usage with snapshots in DevTools. To identify allocating code in a deployed Worker, capture a Heap profile in production.

**Sources:**
1. Errors and exceptions › Runtime errors - https://developers.cloudflare.com/workers/observability/errors/#runtime-errors
2. Limits › Memory - https://developers.cloudflare.com/workers/platform/limits/#memory
3. Limits › Memory › Error: exceeded memory limit - https://developers.cloudflare.com/workers/platform/limits/#error-exceeded-memory-limit
4. Workers Best Practices › Request and response handling › Stream request and response bodies - https://developers.cloudflare.com/workers/best-practices/#stream-request-and-response-bodies
5. Profiling Memory - https://developers.cloudflare.com/workers/observability/dev-tools/memory-usage/

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate identifies that buffering a body exceeding the 128 MB isolate memory limit causes the error, and advises streaming with TransformStream instead of buffering. Both key facts are present, and the extra advice (Error 1102, Zod, profiling) does not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q13 rep 0

**Question:** Which keys do I have to set in my Wrangler config to deploy a Worker?

**Expected answer:** At a minimum `name`, `main` and `compatibility_date`. `main` is optional for assets-only Workers.

**Key facts:**
- Required keys: `name`, `main` and `compatibility_date`
- `main` is optional for assets-only Workers

**Candidate answer:**

> The docs name two mandatory fields for a Wrangler config file, though that statement comes from a Pages-to-Workers migration guide. The two mandatory fields are: [`name`] Set this to the name of the Worker you want to deploy to. The other is [`compatibility_date`]. If you were already using Pages Functions, set this to the same date configured there. Otherwise, set it to the current date.
>
> The entry point is also relevant. For `wrangler deploy`, the entry point can be given as a path on the command line, and it is only required if your Wrangler configuration file does not include a `main` key (for example, `main = "index.js"`).

**Sources:**
1. Migrate from Pages to Workers › Migration › Project configuration - https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/#project-configuration
2. Workers › `deploy` - https://developers.cloudflare.com/workers/wrangler/commands/workers/#deploy

**Judge:** Verdict: partial. Declined: no.

Reason: The candidate names `name` and `compatibility_date` as mandatory and says the entry point is needed via `main` or on the command line, but it never states that `main` is required in the config for a typical Worker, and it omits that `main` is optional for assets-only Workers. It also describes only two fields as mandatory, which does not match the reference's three required keys.

**Code checks:** retrieval_hit: 1, cited_expected: 0

## q13 rep 1

**Question:** Which keys do I have to set in my Wrangler config to deploy a Worker?

**Expected answer:** At a minimum `name`, `main` and `compatibility_date`. `main` is optional for assets-only Workers.

**Key facts:**
- Required keys: `name`, `main` and `compatibility_date`
- `main` is optional for assets-only Workers

**Candidate answer:**

> The docs list two mandatory fields for a Wrangler configuration file: [`name`](/workers/wrangler/configuration/#inheritable-keys), which should be the name of the Worker you want to deploy to, and [`compatibility_date`](/workers/configuration/compatibility-dates/). For the date, set it to the current date unless you already use Pages Functions.
>
> The docs also mention `main`. For `wrangler deploy`, the entry point is only required if your [Wrangler configuration file](/workers/wrangler/configuration/) does not include a `main` key (for example, `main = "index.js"`). So you can either set `main` in the config or pass the entry point path on the command line.

**Sources:**
1. Migrate from Pages to Workers › Migration › Project configuration - https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/#project-configuration
2. Workers › `deploy` - https://developers.cloudflare.com/workers/wrangler/commands/workers/#deploy

**Judge:** Verdict: partial. Declined: no.

Reason: The answer names `name` and `compatibility_date` as mandatory and treats `main` as set in config or passed on the command line, but it never says `main` is optional for assets-only Workers. It also adds an unsupported claim about Pages Functions.

**Code checks:** retrieval_hit: 1, cited_expected: 0

## q14 rep 0

**Question:** What happens if a client sends my Worker a really large WebSocket message?

**Expected answer:** WebSocket messages received by a Worker are limited to 32 MiB. A larger message makes the WebSocket close automatically with a 1009 "Message is too large" response.

**Key facts:**
- Received WebSocket message size limit is 32 MiB (33,554,432 bytes)
- Larger messages close the WebSocket with code `1009` "Message is too large"

**Candidate answer:**

> Workers limit incoming WebSocket messages. WebSocket messages received by a Worker have a size limit of 32 MiB (33,554,432 bytes). If a larger message is sent, the WebSocket will be automatically closed with a `1009` "Message is too large" response.

**Sources:**
1. WebSockets › Events - https://developers.cloudflare.com/workers/runtime-apis/websockets/#events

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states the 32 MiB (33,554,432 bytes) limit and that larger messages automatically close the WebSocket with code 1009 "Message is too large", matching both key facts without contradiction.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q14 rep 1

**Question:** What happens if a client sends my Worker a really large WebSocket message?

**Expected answer:** WebSocket messages received by a Worker are limited to 32 MiB. A larger message makes the WebSocket close automatically with a 1009 "Message is too large" response.

**Key facts:**
- Received WebSocket message size limit is 32 MiB (33,554,432 bytes)
- Larger messages close the WebSocket with code `1009` "Message is too large"

**Candidate answer:**

> Messages larger than 32 MiB are rejected. WebSocket messages received by a Worker have a size limit of 32 MiB (33,554,432 bytes). If a larger message is sent, the WebSocket will be automatically closed with a `1009` "Message is too large" response.

**Sources:**
1. WebSockets › Events - https://developers.cloudflare.com/workers/runtime-apis/websockets/#events

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states the 32 MiB (33,554,432 bytes) limit and that larger messages automatically close the WebSocket with a 1009 "Message is too large" response, matching both key facts with no contradictions.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q15 rep 0

**Question:** I deployed a Worker with --env staging. What do I put in the service field of another Worker's service binding to reach it?

**Expected answer:** Use `<WORKER_NAME>-<ENVIRONMENT_NAME>` as the `service` value, for example `my-worker-staging`.

**Key facts:**
- Use `<WORKER_NAME>-<ENVIRONMENT_NAME>` as the `service` value when the target Worker uses an environment

**Candidate answer:**

> Use the Worker's base name plus the environment name, joined by a hyphen. To use a service binding that targets a Worker in a specific environment, you need to append the environment name to the target Worker name in the `service` field. This should be in the format `<worker-name>-<environment-name>`.
>
> For example, if the target Worker is named `worker-a` and you deployed it with `--env staging`, set the binding's `service` to `worker-a-staging`. Note how the `service` field in the `staging` environment points to `worker-a-staging`, whereas the top-level service binding points to `worker-a`.
>
> Your binding would look like this:
>
> ```jsonc
> {
> 	"services": [
> 		{
> 			"binding": "<BINDING_NAME>",
> 			"service": "worker-a-staging"
> 		}
> 	]
> }
> ```

**Sources:**
1. Environments › Non-inheritable keys and environments › Service bindings - https://developers.cloudflare.com/workers/wrangler/environments/#service-bindings

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states the service field should be `<worker-name>-<environment-name>`, e.g. `worker-a-staging`, which matches the key fact and reference answer; the extra config example does not contradict anything.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q15 rep 1

**Question:** I deployed a Worker with --env staging. What do I put in the service field of another Worker's service binding to reach it?

**Expected answer:** Use `<WORKER_NAME>-<ENVIRONMENT_NAME>` as the `service` value, for example `my-worker-staging`.

**Key facts:**
- Use `<WORKER_NAME>-<ENVIRONMENT_NAME>` as the `service` value when the target Worker uses an environment

**Candidate answer:**

> Use `<worker-name>-<environment-name>` as the `service` value. To use a service binding that targets a Worker in a specific environment, you need to append the environment name to the target Worker name in the `service` field. This should be in the format `<worker-name>-<environment-name>`.
>
> For a Worker named `my-api` deployed with `--env staging`, that's `"service": "my-api-staging"`.
>
> If the calling Worker also deploys to staging, put this binding in its staging environment. The top-level binding points to the root Worker. Note how the `service` field in the `staging` environment points to `worker-a-staging`, whereas the top-level service binding points to `worker-a`. Bindings and vars need to be declared per environment and are not inherited.

**Sources:**
1. Environments › Non-inheritable keys and environments › Service bindings - https://developers.cloudflare.com/workers/wrangler/environments/#service-bindings
2. Workers Best Practices › Configuration › Configure environments deliberately - https://developers.cloudflare.com/workers/best-practices/#configure-environments-deliberately

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate gives the `<worker-name>-<environment-name>` format with the example `my-api-staging`, matching the key fact and the reference. The extra detail about per-environment binding declarations does not contradict the reference and is not invented.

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
> To reset your local data, you can delete the `.wrangler/state` folder at any time to reset your local environment, and Miniflare will recreate it the next time you run your `dev` command. You can also delete specific sub-folders within `.wrangler/state` for more targeted clean-up.
>
> If you use a custom location, use the `--persist-to` flag with `wrangler dev`. You need to specify this flag every time you run the `dev` command, and if you run `wrangler dev --persist-to <DIRECTORY>` to specify a custom location for local data, you must also include the same `--persist-to <DIRECTORY>` when running other Wrangler commands that modify local data (and be sure to include the `--local` flag).

**Sources:**
1. Adding local data › Where local data gets stored - https://developers.cloudflare.com/workers/local-development/local-data/#where-local-data-gets-stored
2. Adding local data › Where local data gets stored › Clearing local storage - https://developers.cloudflare.com/workers/local-development/local-data/#clearing-local-storage
3. Adding local data › Where local data gets stored › Changing the local data directory › Using Wrangler - https://developers.cloudflare.com/workers/local-development/local-data/#using-wrangler

**Judge:** Verdict: correct. Declined: no.

Reason: The answer states local data lives in `.wrangler/state` and that deleting that folder (or sub-folders) resets it, matching both key facts. The extra detail about `--persist-to` does not contradict the reference.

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
> To reset your local data:
>
> - You can delete the `.wrangler/state` folder at any time to reset your local environment, and Miniflare will recreate it the next time you run your `dev` command.
> - You can also delete specific sub-folders within `.wrangler/state` for more targeted clean-up.
>
> If you store data in a custom location with `--persist-to`, you must also include the same `--persist-to <DIRECTORY>` when running other Wrangler commands that modify local data (and be sure to include the `--local` flag).

**Sources:**
1. Adding local data › Where local data gets stored - https://developers.cloudflare.com/workers/local-development/local-data/#where-local-data-gets-stored
2. Adding local data › Where local data gets stored › Clearing local storage - https://developers.cloudflare.com/workers/local-development/local-data/#clearing-local-storage
3. Adding local data › Where local data gets stored › Changing the local data directory › Using Wrangler - https://developers.cloudflare.com/workers/local-development/local-data/#using-wrangler

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states local data lives in `.wrangler/state` and that deleting that folder (or sub-folders) resets it, matching both key facts. The extra detail about `--persist-to` is consistent with Wrangler behavior and does not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q17 rep 0

**Question:** Can my Worker call another Worker on the same zone with a plain fetch()? If not, what should I use?

**Expected answer:** No: using global fetch() to call another Worker on the same zone without service bindings fails. Use a Service binding, declared under `services` with `binding` and `service`, and call it with RPC or `env.BINDING.fetch(request)`.

**Key facts:**
- Global fetch() to another Worker on the same zone fails
- Use a Service binding (`services` with `binding` and `service`), called via RPC or `fetch()` on the binding

**Candidate answer:**

> **No, not in general.** A plain `fetch()` to another Worker on the same zone fails, with one exception. If `worker-a` sends a fetch request to `worker-b`, the request will fail, because of the limitation on same-zone fetch requests. `worker-a` must have a service binding to `worker-b` for this request to resolve.
>
> The exception is when the target runs on a Custom Domain rather than a route. Fetch requests sent on the same zone from one Worker to another Worker running on a Custom Domain will succeed without a service binding.
>
> **What to use instead:**
>
> - **Service binding (recommended):** Use Service Bindings to send requests from one Worker to another on your account without going over the Internet. Declare the binding in your config, then call it. For an HTTP binding, you can use `env.BACKEND.fetch(request)`. The binding selects the target Worker, so the call does not require a DNS record or the `global_fetch_strictly_public` flag.
> - **`global_fetch_strictly_public` flag:** This lets global `fetch()` reach same-zone Workers, but it does not change requests made through bindings. Test your other same-zone requests on a deployed Worker before enabling the flag in production.
>
> **Security note:** WAF custom rules and WAF managed rules on the target hostname are not evaluated for same-zone subrequests. Do not rely on custom rules on the target hostname to restrict access to same-zone subrequests. Validate requests in the target Worker itself.

**Sources:**
1. Custom Domains › Worker to Worker communication - https://developers.cloudflare.com/workers/configuration/routing/custom-domains/#worker-to-worker-communication
2. Limits › Subrequests › Worker-to-Worker subrequests - https://developers.cloudflare.com/workers/platform/limits/#worker-to-worker-subrequests
3. Fetch › Fetch a hostname in a Partial (CNAME) zone - https://developers.cloudflare.com/workers/runtime-apis/fetch/#fetch-a-hostname-in-a-partial-cname-zone
4. Fetch › Fetch a hostname in a Partial (CNAME) zone - https://developers.cloudflare.com/workers/runtime-apis/fetch/#fetch-a-hostname-in-a-partial-cname-zone
5. Custom Domains › Worker to Worker communication › Security evaluation of same-zone subrequests - https://developers.cloudflare.com/workers/configuration/routing/custom-domains/#security-evaluation-of-same-zone-subrequests

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate says a plain fetch() to another Worker on the same zone fails and recommends a Service binding called via env.BACKEND.fetch(request). That covers both key facts. The extra points about Custom Domains, the global_fetch_strictly_public flag and WAF do not contradict the reference. It does not spell out the `services` binding/service fields or mention RPC, but the fetch() form on the binding satisfies the key fact.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q17 rep 1

**Question:** Can my Worker call another Worker on the same zone with a plain fetch()? If not, what should I use?

**Expected answer:** No: using global fetch() to call another Worker on the same zone without service bindings fails. Use a Service binding, declared under `services` with `binding` and `service`, and call it with RPC or `env.BINDING.fetch(request)`.

**Key facts:**
- Global fetch() to another Worker on the same zone fails
- Use a Service binding (`services` with `binding` and `service`), called via RPC or `fetch()` on the binding

**Candidate answer:**

> **Usually not.** A plain `fetch()` to another Worker on the same zone fails in most cases. Using global `fetch()` to call another Worker on the same zone without service bindings fails. The exception is when the target runs on a Custom Domain: fetch requests sent on the same zone from one Worker to another Worker running on a Custom Domain will succeed without a service binding. If the target is on a route or a `workers.dev` subdomain, the failure still happens. Calls that fail this way return error 1042.
>
> **What to use instead:**
>
> - **Service binding (recommended):** Use Service Bindings to send requests from one Worker to another on your account without going over the Internet. For example, Worker A that declares a Service binding to Worker B can forward a `Request` object to Worker B, by calling the `fetch()` method that is exposed on the binding object.
> - **Enable `global_fetch_strictly_public`:** This lets global `fetch()` reach same-zone targets, but it applies to all global `fetch()` calls in the Worker, not just requests to the affected hostname. The flag has no effect in local `workerd`.
>
> **Security note:** WAF custom rules and WAF managed rules on the target hostname are not evaluated for same-zone subrequests. Do not rely on custom rules on the target hostname to restrict access to same-zone subrequests. Validate requests in the target Worker itself.

**Sources:**
1. Limits › Subrequests › Worker-to-Worker subrequests - https://developers.cloudflare.com/workers/platform/limits/#worker-to-worker-subrequests
2. Custom Domains › Worker to Worker communication - https://developers.cloudflare.com/workers/configuration/routing/custom-domains/#worker-to-worker-communication
3. HTTP - https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/http/
4. Fetch › Fetch a hostname in a Partial (CNAME) zone - https://developers.cloudflare.com/workers/runtime-apis/fetch/#fetch-a-hostname-in-a-partial-cname-zone
5. Custom Domains › Worker to Worker communication › Security evaluation of same-zone subrequests - https://developers.cloudflare.com/workers/configuration/routing/custom-domains/#security-evaluation-of-same-zone-subrequests

**Judge:** Verdict: partial. Declined: no.

Reason: The candidate correctly says global fetch() to another Worker on the same zone fails and recommends a Service binding called via fetch() on the binding. It never mentions declaring the binding under `services` with `binding` and `service`, so one part of the second key fact is missing, though nothing contradicts the reference.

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
> For declaring Cron Triggers in `wrangler.jsonc`, if a Worker is managed with Wrangler, Cron Triggers should be exclusively managed through the Wrangler configuration file. The `crons` property sits under a `triggers` key, and `crons` is an array of `cron` expressions. For example:
>
> ```jsonc
> {
> 	"name": "worker",
> 	"triggers": {
> 		"crons": [
> 			"*/3 * * * *",
> 			"0 15 1 * *"
> 		]
> 	}
> }
> ```
>
> - When deploying a Worker with Wrangler any previous Cron Triggers are replaced with those specified in the `triggers` array.
> - To disable a Cron Trigger, set `crons = []`.
> - You need to put the `triggers` array under your chosen environment.

**Sources:**
1. Cron Triggers › Add a Cron Trigger › 2. Update configuration › Via the [Wrangler configuration file](/workers/wrangler/configuration/) - https://developers.cloudflare.com/workers/configuration/cron-triggers/#via-the-wrangler-configuration-fileworkerswranglerconfiguration
2. Configuration › Triggers - https://developers.cloudflare.com/workers/wrangler/configuration/#triggers
3. Cron Triggers › Remove a Cron Trigger › Via the dashboard › Via the [Wrangler configuration file](/workers/wrangler/configuration/) - https://developers.cloudflare.com/workers/configuration/cron-triggers/#via-the-wrangler-configuration-fileworkerswranglerconfiguration-1

**Judge:** Verdict: partial. Declined: no.

Reason: The candidate correctly explains declaring crons under `triggers.crons` as an array of cron expressions, but it says the docs don't cover the free-plan limit and never gives the 5 Cron Triggers per account figure, so one key fact is missing.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q18 rep 1

**Question:** How many Cron Triggers can I have on the free plan, and how do I declare them in wrangler.jsonc?

**Expected answer:** Workers Free allows 5 Cron Triggers per account (1,000 on Paid). Declare them as an array of cron expressions under `triggers.crons` in the Wrangler config.

**Key facts:**
- Free plan: 5 Cron Triggers per account (Paid: 1,000)
- Declare them in the `triggers.crons` array of cron expressions

**Candidate answer:**

> The Workers docs I searched don't cover that.
>
> The docs do explain how to declare Cron Triggers in your Wrangler configuration file. Add a `triggers` object with a `crons` array:
>
> ```jsonc
> {
> 	"$schema": "./node_modules/wrangler/config-schema.json",
> 	"name": "worker",
> 	// ...
> 	"triggers": {
> 		"crons": [
> 			"0 * * * *"
> 		]
> 	}
> }
> ```
>
> You also can set a different Cron Trigger for each environment in your Wrangler configuration file. To do that, you need to put the `triggers` array under your chosen environment.

**Sources:**
1. Setting Cron Triggers › Set Cron Triggers in Wrangler - https://developers.cloudflare.com/workers/examples/cron-trigger/#set-cron-triggers-in-wrangler
2. Cron Triggers › Add a Cron Trigger › 2. Update configuration › Via the [Wrangler configuration file](/workers/wrangler/configuration/) - https://developers.cloudflare.com/workers/configuration/cron-triggers/#via-the-wrangler-configuration-fileworkerswranglerconfiguration

**Judge:** Verdict: partial. Declined: no.

Reason: The candidate correctly shows declaring crons under `triggers.crons` in an array, but it says the docs don't cover the free plan limit and never gives the 5 per account figure (1,000 on Paid), so one key fact is missing. Nothing it says contradicts the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 0

## q19 rep 0

**Question:** How many environment variables and secrets can a Worker have on the free plan, and where do I put secrets for local development?

**Expected answer:** Workers Free allows 64 variables (secrets plus text) per Worker, 5 KB each (Paid: 128). For local development, put secrets in a `.dev.vars` or `.env` file in the same directory as the Wrangler config.

**Key facts:**
- Free plan: 64 variables per Worker (secrets + text), each up to 5 KB
- Local secrets go in `.dev.vars` or `.env` next to the Wrangler configuration file

**Candidate answer:**

> On the Workers Free plan, a Worker can have 64 variables per Worker (secrets + text). The Paid plan allows 128, and each variable can be up to 5 KB.
>
> For local development, put secrets for use in local development in either a `.dev.vars` file or a `.env` file, in the same directory as the Wrangler configuration file. These files should be formatted using the dotenv syntax. Add `.dev.vars*` and `.env*` to your project's `.gitignore` file.

**Sources:**
1. Limits › Environment variables - https://developers.cloudflare.com/workers/platform/limits/#environment-variables
2. Environment variables › Compare secrets and environment variables › Local development with secrets - https://developers.cloudflare.com/workers/configuration/environment-variables/#local-development-with-secrets
3. Environment variables › Compare secrets and environment variables › Local development with secrets - https://developers.cloudflare.com/workers/configuration/environment-variables/#local-development-with-secrets

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate gives 64 variables per Worker (secrets plus text) on Free, notes the 5 KB limit and the Paid limit of 128, and says local secrets go in `.dev.vars` or `.env` next to the Wrangler config. The dotenv syntax and `.gitignore` advice are extra detail that does not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q19 rep 1

**Question:** How many environment variables and secrets can a Worker have on the free plan, and where do I put secrets for local development?

**Expected answer:** Workers Free allows 64 variables (secrets plus text) per Worker, 5 KB each (Paid: 128). For local development, put secrets in a `.dev.vars` or `.env` file in the same directory as the Wrangler config.

**Key facts:**
- Free plan: 64 variables per Worker (secrets + text), each up to 5 KB
- Local secrets go in `.dev.vars` or `.env` next to the Wrangler configuration file

**Candidate answer:**

> On the Workers Free plan, a Worker can have 64 variables per Worker (secrets + text). The Paid plan allows 128.
>
> For local development, put secrets in a `.dev.vars` or `.env` file in the same directory as the Wrangler configuration file. Choose to use either `.dev.vars` or `.env` but not both. These files should be added to your project's `.gitignore` file, since they should not be committed to git.
>
> Use the same secret names in production: [Secrets](/workers/configuration/secrets/) can be uploaded with Wrangler or defined in the Cloudflare dashboard for production and `.dev.vars` for local development.

**Sources:**
1. Limits › Environment variables - https://developers.cloudflare.com/workers/platform/limits/#environment-variables
2. Environment variables › Compare secrets and environment variables › Local development with secrets - https://developers.cloudflare.com/workers/configuration/environment-variables/#local-development-with-secrets
3. Environment variables › Compare secrets and environment variables › Local development with secrets - https://developers.cloudflare.com/workers/configuration/environment-variables/#local-development-with-secrets
4. Migrate from Pages to Workers › Migration › Variables, secrets and bindings - https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/#variables-secrets-and-bindings

**Judge:** Verdict: partial. Declined: no.

Reason: The candidate correctly gives 64 variables per Worker on Free and the `.dev.vars`/`.env` location next to the Wrangler config, but it omits the 5 KB per-variable size limit, which is one of the key facts.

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

Reason: The candidate declines, saying the docs don't cover future pricing, and gives no invented answer. This matches the reference for a should-decline question.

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

Reason: The candidate says the docs don't cover future pricing and invents no answer, which matches the reference's decline for this should-decline question.

**Code checks:** retrieval_hit: n/a, cited_expected: n/a
