# Review: haiku-final

Model: claude-haiku-5-5
Cases: 30, rows: 60
correct 95%, correct_strict 90%, retrieval_hit 100%, cited_expected 92%, declined_ok 100%

## q01 rep 0

**Question:** How much CPU time does a Worker get per request on the free plan?

**Expected answer:** On the Workers Free plan a Worker gets 10 ms of CPU time per HTTP request. The Paid plan allows up to 5 minutes (default 30 seconds).

**Key facts:**
- Free plan: 10 ms CPU time per HTTP request

**Candidate answer:**

> On the Workers Free plan, the limit is 10 ms of CPU time per HTTP request. The limits table lists CPU time per HTTP request | 10 ms for Workers Free. The account plan limits table likewise shows CPU time | 10 ms | 5 min for Free and Paid respectively. Pricing docs also state the free tier includes 10 milliseconds of CPU time per invocation.
>
> For context, the average Worker uses approximately 2.2 ms per request. Time spent waiting on network requests does not count: Waiting on network requests (such as `fetch()` calls, KV reads, or database queries) does **not** count toward CPU time.

**Sources:**
1. Limits › CPU time - https://developers.cloudflare.com/workers/platform/limits/#cpu-time
2. Limits › Account plan limits - https://developers.cloudflare.com/workers/platform/limits/#account-plan-limits
3. Pricing › Workers - https://developers.cloudflare.com/workers/platform/pricing/#workers

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states the Free plan gets 10 ms of CPU time per HTTP request, matching the key fact. The extra context (2.2 ms average, network waiting not counted) does not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q01 rep 1

**Question:** How much CPU time does a Worker get per request on the free plan?

**Expected answer:** On the Workers Free plan a Worker gets 10 ms of CPU time per HTTP request. The Paid plan allows up to 5 minutes (default 30 seconds).

**Key facts:**
- Free plan: 10 ms CPU time per HTTP request

**Candidate answer:**

> On the Workers Free plan, the limit is 10 ms of CPU time per HTTP request. CPU time per HTTP request | 10 ms (Workers Free column). This is also stated in the pricing docs: 10 milliseconds of CPU time per invocation.
>
> For context, waiting on network requests (such as `fetch()` calls, KV reads, or database queries) does **not** count toward CPU time. The average Worker uses approximately 2.2 ms per request. If your Worker starts hitting the limit consistently, its execution will be terminated according to the limit configured.

**Sources:**
1. Limits › CPU time - https://developers.cloudflare.com/workers/platform/limits/#cpu-time
2. Pricing › Workers - https://developers.cloudflare.com/workers/platform/pricing/#workers

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states the Free plan limit is 10 ms of CPU time per HTTP request, matching the key fact. The extra context (network wait not counted, average ~2.2 ms) does not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q02 rep 0

**Question:** How do I disable a Cron Trigger from my Wrangler config without deleting the whole triggers block?

**Expected answer:** Set the crons array to empty: `crons = []` under `triggers`. Commenting out the `crons` key does not disable the Cron Trigger.

**Key facts:**
- Set `crons = []` (an empty array) in the triggers config to disable the Cron Trigger
- Commenting out the `crons` key does not disable it

**Candidate answer:**

> To disable Cron Triggers without removing the `triggers` block, set `crons = []`. For example:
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
> Commenting out the `crons` key will not disable a Cron Trigger. Also, if the `triggers` or `crons` property are `undefined` then the currently deploy Cron Triggers are left in-place.
>
> Changes can take time to take effect. Changes such as adding a new Cron Trigger, updating an old Cron Trigger, or deleting a Cron Trigger may take several minutes (up to 15 minutes) to propagate to the Cloudflare global network.

**Sources:**
1. Configuration › Triggers - https://developers.cloudflare.com/workers/wrangler/configuration/#triggers
2. Cron Triggers › Remove a Cron Trigger › Via the dashboard › Via the [Wrangler configuration file](/workers/wrangler/configuration/) - https://developers.cloudflare.com/workers/configuration/cron-triggers/#via-the-wrangler-configuration-fileworkerswranglerconfiguration-1
3. Cron Triggers › Add a Cron Trigger › 2. Update configuration - https://developers.cloudflare.com/workers/configuration/cron-triggers/#2-update-configuration

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate says to set `crons = []` (shown as `"crons": []` in JSONC) and states that commenting out the `crons` key does not disable the trigger, which covers both key facts. The extra notes about undefined properties and propagation time do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q02 rep 1

**Question:** How do I disable a Cron Trigger from my Wrangler config without deleting the whole triggers block?

**Expected answer:** Set the crons array to empty: `crons = []` under `triggers`. Commenting out the `crons` key does not disable the Cron Trigger.

**Key facts:**
- Set `crons = []` (an empty array) in the triggers config to disable the Cron Trigger
- Commenting out the `crons` key does not disable it

**Candidate answer:**

> To disable a Cron Trigger without removing the `triggers` block, set `crons` to an empty array. To disable a Cron Trigger, set `crons = []`. The docs show this form:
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
> Don't disable it by commenting out the key. Commenting out the `crons` key will not disable a Cron Trigger.
>
> Also, changes such as adding a new Cron Trigger, updating an old Cron Trigger, or deleting a Cron Trigger may take several minutes (up to 15 minutes) to propagate to the Cloudflare global network.

**Sources:**
1. Configuration › Triggers - https://developers.cloudflare.com/workers/wrangler/configuration/#triggers
2. Cron Triggers › Remove a Cron Trigger › Via the dashboard › Via the [Wrangler configuration file](/workers/wrangler/configuration/) - https://developers.cloudflare.com/workers/configuration/cron-triggers/#via-the-wrangler-configuration-fileworkerswranglerconfiguration-1
3. Cron Triggers › Add a Cron Trigger › 2. Update configuration - https://developers.cloudflare.com/workers/configuration/cron-triggers/#2-update-configuration

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate says to set `crons = []` under `triggers` and explicitly warns that commenting out the `crons` key does not disable the trigger, covering both key facts. The extra note about propagation taking up to 15 minutes does not contradict the reference and is not clearly invented.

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
> Key details:
> - This time limit is shared across all `waitUntil()` calls within the same request.
> - If any Promises have not settled after 30 seconds, they are canceled.
> - When `waitUntil` tasks are canceled, the following warning will be logged to Workers Logs and any attached Tail Workers: `waitUntil() tasks did not complete within the allowed time after invocation end and have been cancelled.`
>
> If the work can't finish in that window, the docs suggest sending messages to a Queue and processing them in a separate consumer Worker.

**Sources:**
1. Context (ctx) › `waitUntil` - https://developers.cloudflare.com/workers/runtime-apis/context/#waituntil

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states the 30-second limit after the response is sent or the client disconnects, that it is shared across all waitUntil calls, and that unsettled promises are cancelled. This matches both key facts. The extra details (a warning message, the Queue suggestion) do not contradict the reference.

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
> If any Promises have not settled after 30 seconds, they are canceled. This is not a limit on the total wall time of an HTTP request.

**Sources:**
1. Context (ctx) › `waitUntil` - https://developers.cloudflare.com/workers/runtime-apis/context/#waituntil

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states the 30 second limit after the response is sent or the client disconnects, that it is shared across all waitUntil calls, and that unsettled promises are cancelled. This matches both key facts with no contradictions.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q04 rep 0

**Question:** What values can I use for the period in a Rate Limiting binding's simple config?

**Expected answer:** `simple.period` is the window length in seconds and must be either 10 or 60.

**Key facts:**
- `simple.period` must be either 10 or 60 (seconds)

**Candidate answer:**

> The period must be either 10 or 60 seconds. The configuration docs say The duration of the rate limit window, in seconds. and Must be either `10` or `60`.

**Sources:**
1. Rate Limiting › Configuration - https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/#configuration

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states the period must be either 10 or 60 seconds, which matches the key fact and reference answer, with no contradictions.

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

Reason: The candidate states that the period must be either 10 or 60 seconds, which matches the key fact and the reference answer, with no contradictions or invented details.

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
> **HTTP request:**
> - Start the dev server with the `--test-scheduled` flag. Cron Triggers can be tested using Wrangler by passing in the `--test-scheduled` flag to `wrangler dev`. This will expose a `/cdn-cgi/local/scheduled` route which can be used to test using a HTTP request.
> - Send a request to the route: `curl "http://localhost:8787/cdn-cgi/local/scheduled"`. By default, the endpoint returns the scheduled handler outcome as text.
> - To simulate a cron pattern, add the `cron` parameter, for example `?cron=*+*+*+*+*`. To simulate different cron patterns, a `cron` query parameter can be passed in. ... Optionally, you can also pass a `time` query parameter to override `controller.scheduledTime` in your scheduled event listener.
> - For structured output, add `?format=json`. To return the structured scheduled handler result as JSON, pass `?format=json`.
>
> **Local Explorer:**
> Open Local Explorer and select the Worker you want to test. Select Cron Triggers > Configured Crons. Then choose a scheduled time, select **Trigger** next to the expression, and review the result. To test an expression that isn't configured, use **Cron Triggers** > **Ad-Hoc Triggers**. Cron Trigger testing requires Wrangler 4.139.0 or later, or Cloudflare Vite plugin 1.60.0 or later.
>
> Note that local development does not run Cron Triggers automatically. Each trigger is a one-off test.

**Sources:**
1. Setting Cron Triggers › Test Cron Triggers using Wrangler - https://developers.cloudflare.com/workers/examples/cron-trigger/#test-cron-triggers-using-wrangler
2. Cron Triggers › Test Cron Triggers locally › Use an HTTP request › Use the scheduled route - https://developers.cloudflare.com/workers/configuration/cron-triggers/#use-the-scheduled-route
3. Cron Triggers › Test Cron Triggers locally › Use Local Explorer - https://developers.cloudflare.com/workers/configuration/cron-triggers/#use-local-explorer
4. Local Explorer › Test Cron Triggers - https://developers.cloudflare.com/workers/local-development/local-explorer/#test-cron-triggers

**Judge:** Verdict: correct. Declined: no.

Reason: The answer covers both key facts: running `wrangler dev --test-scheduled` and requesting `/cdn-cgi/local/scheduled`, with the optional `cron` query parameter. The extra details (time, format=json, Local Explorer) do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q05 rep 1

**Question:** How can I trigger my scheduled() handler locally while running wrangler dev?

**Expected answer:** Start wrangler dev with the `--test-scheduled` flag, then send an HTTP request to the `/cdn-cgi/local/scheduled` route. Pass a `cron` query parameter to simulate a particular cron pattern.

**Key facts:**
- Run `wrangler dev --test-scheduled`
- Request the `/cdn-cgi/local/scheduled` route to trigger the scheduled event (optionally with a `cron` query parameter)

**Candidate answer:**

> You can trigger it with an HTTP request to the `/cdn-cgi/local/scheduled` route, or through Local Explorer.
>
> **Option 1: HTTP request**
> - Start the dev server with the `--test-scheduled` flag: Cron Triggers can be tested using Wrangler by passing in the `--test-scheduled` flag to `wrangler dev`. This will expose a `/cdn-cgi/local/scheduled` route which can be used to test using a HTTP request.
> - Send a request to the route, for example `curl "http://localhost:8787/cdn-cgi/local/scheduled"`. By default, the endpoint returns the scheduled handler outcome as text.
> - To simulate a specific cron pattern, add a `cron` parameter: `curl "http://localhost:8787/cdn-cgi/local/scheduled?cron=*+*+*+*+*"`
> - To get the structured result, add `?format=json`. To return the structured scheduled handler result as JSON, pass `?format=json`.
>
> **Option 2: Local Explorer**
> - Open Local Explorer and select the Worker you want to test. Then choose **Cron Triggers** > **Configured Crons**, pick a scheduled time, and select **Trigger** next to the expression.
> - Cron Trigger testing in Local Explorer requires Wrangler 4.139.0 or later, or Cloudflare Vite plugin 1.60.0 or later.
> - To test an expression that isn't configured, use **Cron Triggers** > **Ad-Hoc Triggers**. Ad hoc triggers stay in your browser and do not modify deployed Cron Triggers.
>
> Note that local development does not run Cron Triggers automatically. Each trigger is a one-off test.

**Sources:**
1. Setting Cron Triggers › Test Cron Triggers using Wrangler - https://developers.cloudflare.com/workers/examples/cron-trigger/#test-cron-triggers-using-wrangler
2. Cron Triggers › Test Cron Triggers locally › Use an HTTP request › Use the scheduled route - https://developers.cloudflare.com/workers/configuration/cron-triggers/#use-the-scheduled-route
3. Cron Triggers › Test Cron Triggers locally › Use Local Explorer - https://developers.cloudflare.com/workers/configuration/cron-triggers/#use-local-explorer
4. Cron Triggers › Test Cron Triggers locally - https://developers.cloudflare.com/workers/configuration/cron-triggers/#test-cron-triggers-locally

**Judge:** Verdict: correct. Declined: no.

Reason: The answer covers both key facts: starting `wrangler dev` with `--test-scheduled` and requesting `/cdn-cgi/local/scheduled`, optionally with a `cron` query parameter. The extra details (format=json, Local Explorer) don't contradict the reference.Whether they are accurate can't be confirmed from the reference, but they are plausible and not at odds with it.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q06 rep 0

**Question:** Can I raise my Worker's CPU time limit above the default, and which config key sets it?

**Expected answer:** Yes, on the Workers Paid plan. Set `limits.cpu_ms` in your Wrangler config; the default is 30,000 ms (30 seconds) and the maximum is 300,000 ms (5 minutes).

**Key facts:**
- Set `limits.cpu_ms` in the Wrangler configuration
- Default is 30000 ms (30 seconds); maximum is 300000 ms (5 minutes); Paid plan only

**Candidate answer:**

> Yes. On the Workers Paid plan, you can increase the maximum CPU time from the default 30 seconds to 5 minutes (300,000 ms).
>
> Set it with the `cpu_ms` key under `limits`, for example `"limits": { "cpu_ms": 300000 }`, where default is 30000 (30 seconds). The CPU limit can be set to a maximum of 300,000 milliseconds (5 minutes). You can also change it in the dashboard under **Workers & Pages** > your Worker > **Settings**.
>
> Limits are only enforced when deployed to Cloudflare's network, not in local development.

**Sources:**
1. Limits › CPU time › Increasing the CPU time limit - https://developers.cloudflare.com/workers/platform/limits/#increasing-the-cpu-time-limit
2. Configuration › Limits - https://developers.cloudflare.com/workers/wrangler/configuration/#limits

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate names `limits.cpu_ms`, gives the 30,000 ms default and 300,000 ms maximum, and says it applies to the Paid plan, so every key fact is covered. The dashboard and local-development remarks are extra detail that the reference does not contradict.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q06 rep 1

**Question:** Can I raise my Worker's CPU time limit above the default, and which config key sets it?

**Expected answer:** Yes, on the Workers Paid plan. Set `limits.cpu_ms` in your Wrangler config; the default is 30,000 ms (30 seconds) and the maximum is 300,000 ms (5 minutes).

**Key facts:**
- Set `limits.cpu_ms` in the Wrangler configuration
- Default is 30000 ms (30 seconds); maximum is 300000 ms (5 minutes); Paid plan only

**Candidate answer:**

> Yes. On the Workers Paid plan, you can increase the maximum CPU time from the default 30 seconds to 5 minutes (300,000 ms).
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
> The CPU limit can be set to a maximum of 300,000 milliseconds (5 minutes). You can also change it in the dashboard under **Workers & Pages** > your Worker > **Settings**. Limits are only enforced when deployed to Cloudflare's network, not in local development.

**Sources:**
1. Limits › CPU time › Increasing the CPU time limit - https://developers.cloudflare.com/workers/platform/limits/#increasing-the-cpu-time-limit
2. Configuration › Limits - https://developers.cloudflare.com/workers/wrangler/configuration/#limits

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate covers all key facts: it names `limits.cpu_ms`, gives the 30,000 ms default and 300,000 ms maximum, and says this applies to the Paid plan. The extra detail about the dashboard and local development does not contradict the reference answer and does not look invented.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q07 rep 0

**Question:** I added a routes entry to my wrangler.jsonc and my workers.dev URL stopped working. Why, and how do I keep it?

**Expected answer:** `workers_dev` defaults to true when the config has no `route` or `routes`, and to false otherwise. To keep the workers.dev URL alongside routes, set `workers_dev` to true.

**Key facts:**
- `workers_dev` defaults to false when `route` or `routes` is configured (true when neither is)
- Set `workers_dev` to true to keep the workers.dev URL alongside routes

**Candidate answer:**

> Adding a `routes` entry changes the default for `workers.dev`. `workers_dev` defaults to `true` when the configuration has no `route` or `routes`, and `false` otherwise. If you do not specify `workers_dev = false` but add a `routes` component to your Wrangler configuration file, the value of `workers_dev` will be inferred as `false` on the next deploy. So your last deploy likely disabled the `workers.dev` route.
>
> To keep it, set `workers_dev` to `true` explicitly and redeploy. To keep the `workers.dev` URL alongside routes, set `workers_dev` to `true`.
>
> ```jsonc
> {
>   "workers_dev": true
> }
> ```
>
> Then run `npx wrangler deploy` again. Setting it explicitly matters because if you leave it unset, Wrangler infers `false` whenever routes are present.

**Sources:**
1. Configuration › Types of routes › `workers.dev` - https://developers.cloudflare.com/workers/wrangler/configuration/#workersdev
2. workers.dev › Disabling `workers.dev` › Disabling `workers.dev` in the Wrangler configuration file - https://developers.cloudflare.com/workers/configuration/routing/workers-dev/#disabling-workersdev-in-the-wrangler-configuration-file

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that workers_dev defaults to false when routes are present (true otherwise) and that setting workers_dev to true keeps the workers.dev URL alongside routes. This matches both key facts without contradiction. The odd phrase 'workers_dev = false' is a minor wording slip.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q07 rep 1

**Question:** I added a routes entry to my wrangler.jsonc and my workers.dev URL stopped working. Why, and how do I keep it?

**Expected answer:** `workers_dev` defaults to true when the config has no `route` or `routes`, and to false otherwise. To keep the workers.dev URL alongside routes, set `workers_dev` to true.

**Key facts:**
- `workers_dev` defaults to false when `route` or `routes` is configured (true when neither is)
- Set `workers_dev` to true to keep the workers.dev URL alongside routes

**Candidate answer:**

> Adding a `routes` entry changed the default for `workers.dev`. `workers_dev` defaults to `true` when the configuration has no `route` or `routes`, and `false` otherwise. If you do not specify `workers_dev = false` but add a `routes` component to your Wrangler configuration file, the value of `workers_dev` will be inferred as `false` on the next deploy. That's why the URL stopped working after your deploy.
>
> To keep it, set `workers_dev` to `true` in your `wrangler.jsonc` so the URL stays alongside your routes. To keep the `workers.dev` URL alongside routes, set `workers_dev` to `true`. Then redeploy, since the setting takes effect on deploy.

**Sources:**
1. Configuration › Types of routes › `workers.dev` - https://developers.cloudflare.com/workers/wrangler/configuration/#workersdev
2. workers.dev › Disabling `workers.dev` › Disabling `workers.dev` in the Wrangler configuration file - https://developers.cloudflare.com/workers/configuration/routing/workers-dev/#disabling-workersdev-in-the-wrangler-configuration-file

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that workers_dev defaults to false when route/routes is configured (true otherwise) and says to set workers_dev to true to keep the workers.dev URL alongside routes, matching both key facts with no contradictions.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q08 rep 0

**Question:** Why does performance.now() return 0 when I time a CPU-heavy loop in my deployed Worker?

**Expected answer:** Deployed Workers freeze timers as a Spectre mitigation: performance.now() and Date.now() only advance after I/O (such as a fetch) occurs. In local development timers do advance without I/O.

**Key facts:**
- Timer APIs like performance.now() and Date.now() only advance after I/O occurs in deployed Workers
- This is a security measure against Spectre attacks

**Candidate answer:**

> In a deployed Worker, timers only advance after I/O, so a loop with no I/O will show no elapsed time. As a security measure to mitigate against Spectre attacks, APIs that return timers, including performance.now() and Date.now(), only advance or increment after I/O occurs. The docs give this same case as an example: start will have the exact same value as end. so the difference is 0.
>
> This is intentional. Workers intentionally reduces the precision of performance.now() such that it returns the time of the last I/O and does not advance during code execution.
>
> To measure CPU-heavy code, you have a few options:
>
> - **Run locally:** In local development, however, timers will increment regardless of whether I/O happens or not. Run the Worker with Wrangler, which uses the open-source Workers runtime, workerd — the same runtime that your Worker runs in when deployed to Cloudflare. Keep in mind that local timings can differ from production.
> - **Profile the deployed Worker:** If instead you need to measure the CPU time of a Worker that is already deployed to Cloudflare, use Profiling in production to capture a CPU profile of a deployed Worker or Durable Object, rather than relying on the timer APIs described above.
> - **Measure CPU time limits:** Waiting on network requests (such as fetch() calls, KV reads, or database queries) does not count toward CPU time. Use this to reason about your Worker's CPU budget rather than wall-clock timers.

**Sources:**
1. Performance and timers › Background › `performance.now()` - https://developers.cloudflare.com/workers/runtime-apis/performance/#performancenow
2. Web standards › Web standards and global APIs › `performance.timeOrigin` and `performance.now()` - https://developers.cloudflare.com/workers/runtime-apis/web-standards/#performancetimeorigin-and-performancenow
3. Performance and timers › Background › `performance.now()` - https://developers.cloudflare.com/workers/runtime-apis/performance/#performancenow
4. Limits › CPU time - https://developers.cloudflare.com/workers/platform/limits/#cpu-time

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that timers like performance.now() and Date.now() only advance after I/O in deployed Workers, names Spectre mitigation as the reason, and notes local dev timers do advance. The extra advice on profiling and CPU time is not contradicted by the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q08 rep 1

**Question:** Why does performance.now() return 0 when I time a CPU-heavy loop in my deployed Worker?

**Expected answer:** Deployed Workers freeze timers as a Spectre mitigation: performance.now() and Date.now() only advance after I/O (such as a fetch) occurs. In local development timers do advance without I/O.

**Key facts:**
- Timer APIs like performance.now() and Date.now() only advance after I/O occurs in deployed Workers
- This is a security measure against Spectre attacks

**Candidate answer:**

> In a deployed Worker, timers don't advance during pure computation. As a security measure to mitigate against Spectre attacks, APIs that return timers, including `performance.now()` and `Date.now()`, only advance or increment after I/O occurs. The docs give this exact example: "Time is frozen — start will have the exact same value as end." A loop with no I/O therefore yields `end - start` of 0.
>
> This is intentional. Workers intentionally reduces the precision of `performance.now()` such that it returns the time of the last I/O and does not advance during code execution.
>
> To measure CPU-heavy code:
>
> - **Run locally with Wrangler.** In local development, however, timers will increment regardless of whether I/O happens or not. The docs suggest running your Worker locally, via Wrangler, which uses the open-source Workers runtime, workerd.
> - **Profile the deployed Worker.** If instead you need to measure the CPU time of a Worker that is already deployed to Cloudflare, use Profiling in production to capture a CPU profile of a deployed Worker or Durable Object, rather than relying on the timer APIs described above.

**Sources:**
1. Performance and timers › Background › `performance.now()` - https://developers.cloudflare.com/workers/runtime-apis/performance/#performancenow
2. Web standards › Web standards and global APIs › `performance.timeOrigin` and `performance.now()` - https://developers.cloudflare.com/workers/runtime-apis/web-standards/#performancetimeorigin-and-performancenow
3. Performance and timers › Background › `performance.now()` - https://developers.cloudflare.com/workers/runtime-apis/performance/#performancenow

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that timers like performance.now() and Date.now() only advance after I/O in deployed Workers as a Spectre mitigation, covering both key facts. It also correctly notes that timers advance locally, and its extra suggestions do not contradict the reference.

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

Reason: The question has no answer in the Cloudflare Workers docs, and the candidate says the docs don't cover it without inventing a price or any other detail.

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
> 1. **Upload the certificate and key.** Use the Wrangler command, which needs separate `.pem` files for the certificate and private key: `npx wrangler mtls-certificate upload --cert cert.pem --key key.pem --name my-origin-cert`. Uploading returns an ID, and the command requires the SSL and Certificates Edit API token scope. If you are using the OAuth flow triggered by `wrangler login`, the correct scope is set automatically.
>
> 2. **Add a binding in your Wrangler config.** Under `mtls_certificates`, set a binding name and the certificate ID. The `binding` is the binding name used to refer to the certificate, and `certificate_id` is the ID of the certificate. For example:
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
> 3. **Call the backend with the binding's `fetch()`.** Adding an mTLS certificate binding includes a variable in the Worker's environment on which the `fetch()` method is available. This `fetch()` method uses the standard Fetch API and has the exact same signature as the global `fetch`, but always presents the client certificate when establishing the TLS connection.
>
> ```js
> const response = await env.MY_CERT.fetch("https://my-secured-origin.com/api");
> ```
>
> The docs also note a limitation: mTLS for Workers cannot be used for requests made to a service that is a proxied zone on Cloudflare. If your Worker presents a client certificate to a service proxied by Cloudflare, Cloudflare will return a `520` error.

**Sources:**
1. Certificates › `mtls-certificate` - https://developers.cloudflare.com/workers/wrangler/commands/certificates/#mtls-certificate
2. mTLS - https://developers.cloudflare.com/workers/runtime-apis/bindings/mTLS/
3. Configuration › Bindings › mTLS Certificates - https://developers.cloudflare.com/workers/wrangler/configuration/#mtls-certificates
4. mTLS - https://developers.cloudflare.com/workers/runtime-apis/bindings/mTLS/

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate covers all key facts: the mtls_certificates binding with binding and certificate_id, calling fetch() on the binding to present the certificate, and the limitation that proxied Cloudflare services return a 520 error. It also gives the correct upload command with no contradictions.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q10 rep 1

**Question:** How do I make my Worker present a client certificate when it calls a backend that requires mTLS?

**Expected answer:** Upload the certificate with `wrangler mtls-certificate upload`, then add an `mtls_certificates` binding (with `binding` and `certificate_id`) to your Wrangler config. Calling `env.<BINDING>.fetch()` then presents the certificate. This does not work for requests to a service proxied by Cloudflare, which return a 520 error.

**Key facts:**
- Add an `mtls_certificates` entry with `binding` and `certificate_id` to the Wrangler config
- Call `fetch()` on the binding to present the client certificate
- Does not work for requests to a service proxied by Cloudflare (returns a 520 error)

**Candidate answer:**

> Here's the process, based on the docs:
>
> 1. **Upload the certificate and key.** Use the Wrangler command with separate files: npx wrangler mtls-certificate upload --cert cert.pem --key key.pem --name my-origin-cert. Certificate IDs are displayed after uploading, and you can also view them with wrangler mtls-certificate list. Note that the certificate and private keys must be in separate (typically `.pem`) files when uploading. Uploading requires the SSL and Certificates Edit API token scope, which is set automatically if you use the OAuth flow triggered by `wrangler login`.
>
> 2. **Add a binding in your Wrangler config.** Assign an array to the `mtls_certificates` key, where each entry has `binding` - The binding name used to refer to the certificate. `certificate_id` - The ID of the certificate. For example:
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
> 3. **Call the backend through the binding.** Adding an mTLS certificate binding includes a variable in the Worker's environment on which the `fetch()` method is available. This `fetch()` method uses the standard Fetch API and has the exact same signature as the global `fetch`, but always presents the client certificate when establishing the TLS connection. So you call something like `env.MY_CERT.fetch(url)`.
>
> **Important limitation:** Currently, mTLS for Workers cannot be used for requests made to a service that is a proxied zone on Cloudflare. If your Worker presents a client certificate to a service proxied by Cloudflare, Cloudflare will return a `520` error.
>
> Also, there is no current local simulation for mTLS bindings.

**Sources:**
1. Certificates › `mtls-certificate` - https://developers.cloudflare.com/workers/wrangler/commands/certificates/#mtls-certificate
2. mTLS - https://developers.cloudflare.com/workers/runtime-apis/bindings/mTLS/
3. Configuration › Bindings › mTLS Certificates - https://developers.cloudflare.com/workers/wrangler/configuration/#mtls-certificates
4. mTLS - https://developers.cloudflare.com/workers/runtime-apis/bindings/mTLS/
5. Local development › Remote bindings › Recommended remote bindings › [mTLS](/workers/wrangler/configuration/#mtls-certificates): - https://developers.cloudflare.com/workers/local-development/#mtlsworkerswranglerconfigurationmtls-certificates

**Judge:** Verdict: correct. Declined: no.

Reason: The answer covers all three key facts: the `mtls_certificates` binding with `binding` and `certificate_id`, calling `env.<BINDING>.fetch()` to present the certificate, and the limitation that proxied Cloudflare services return a 520 error. The extra details it adds (upload flags, API token scope, no local simulation) do not contradict the reference.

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
> The docs advise against having both: Choose to use either `.dev.vars` or `.env` but not both. If you need the `.env` values, move them into `.dev.vars` or delete `.dev.vars`. If a `.dev.vars` file is selected, shell values in `process.env` do not fill in missing keys; either add all required values to that `.dev.vars` file or switch to `.env` files instead.

**Sources:**
1. Environment variables and secrets - https://developers.cloudflare.com/workers/local-development/environment-variables/
2. Environment variables and secrets - https://developers.cloudflare.com/workers/local-development/environment-variables/

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that Wrangler reads `.dev.vars` and skips `.env` loading when it is selected, and that the docs advise choosing one or the other, not both. This covers both key facts, and the extra detail about process.env and secrets.required does not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q11 rep 1

**Question:** I have both a .dev.vars and a .env file next to my Wrangler config. Which does wrangler dev read?

**Expected answer:** Wrangler uses one or the other, not both. When it selects a `.dev.vars` file, it skips `.env` loading entirely.

**Key facts:**
- Choose either `.dev.vars` or `.env`, not both
- When `.dev.vars` is selected, `.env` loading is skipped

**Candidate answer:**

> Wrangler reads the `.dev.vars` file and skips the `.env` file. Choose to use either `.dev.vars` or `.env` but not both. Specifically, when Wrangler selects a `.dev.vars` (or `.dev.vars.<environment-name>`) file, it skips `.env` loading and does not read from `process.env`.
>
> If you're using a Cloudflare environment, note that if `.dev.vars.<environment-name>` exists then only this will be loaded; the `.dev.vars` file will not be loaded.

**Sources:**
1. Environment variables and secrets - https://developers.cloudflare.com/workers/local-development/environment-variables/
2. Environment variables › Compare secrets and environment variables › Local development with secrets - https://developers.cloudflare.com/workers/configuration/environment-variables/#local-development-with-secrets

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that Wrangler reads `.dev.vars` and skips `.env`, and that you should choose one or the other, which covers both key facts. The extra details about environment-specific files are not contradicted by the reference and do not appear invented.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q12 rep 0

**Question:** My Worker crashes with "Memory limit would be exceeded before EOF". What is happening and how do I fix it?

**Expected answer:** The Worker is buffering a response body larger than the 128 MB per-isolate memory limit. Stream request and response bodies (for example with TransformStream) instead of buffering them.

**Key facts:**
- Caused by buffering a response body that exceeds the memory limit (128 MB per isolate)
- Fix: stream request and response bodies instead of buffering

**Candidate answer:**

> This error means your Worker is trying to read a stream or buffer that would push it over its memory limit. Trying to read a stream or buffer that would take you over the memory limit. It typically happens when attempting to buffer a response body that exceeds the limit.
>
> The memory limit itself is 128 MB per isolate, including the JavaScript heap and WebAssembly allocations.
>
> **How to fix it:**
>
> - **Stream instead of buffering.** Buffering an entire body with `await response.text()` or `await request.arrayBuffer()` will crash your Worker on large payloads. Instead, use [`TransformStream`](/workers/runtime-apis/streams/transformstream/) or [`node:stream`](/workers/runtime-apis/nodejs/streams/). For example, returning `new Response(response.body, response)` passes the body through without buffering it.
> - **Enforce size limits on request bodies you must read fully.** For request bodies you do consume entirely (JSON payloads, file uploads), enforce a maximum size before reading. This prevents clients from sending data you do not want to process.
> - **Move large data out of memory.** Store large data in [KV](/kv/), [R2](/r2/), or [D1](/d1/) instead of holding it in Worker memory.
> - **Update Zod if you use it.** If your Worker uses Zod, use [version 4.5.0 or later](https://github.com/colinhacks/zod/releases/tag/v4.5.0). Earlier versions use substantially more memory per schema.
> - **Profile memory.** Use [memory profiling with DevTools](/workers/observability/dev-tools/memory-usage/) locally to identify leaks and high-memory allocations.

**Sources:**
1. Errors and exceptions › Runtime errors - https://developers.cloudflare.com/workers/observability/errors/#runtime-errors
2. Limits › Memory › Error: exceeded memory limit - https://developers.cloudflare.com/workers/platform/limits/#error-exceeded-memory-limit
3. Limits › Memory - https://developers.cloudflare.com/workers/platform/limits/#memory
4. Workers Best Practices › Request and response handling › Stream request and response bodies - https://developers.cloudflare.com/workers/best-practices/#stream-request-and-response-bodies

**Judge:** Verdict: correct. Declined: no.

Reason: The answer identifies buffering a response body that exceeds the 128 MB per-isolate memory limit as the cause and recommends streaming (TransformStream) instead of buffering, matching both key facts. The extra advice (size limits, storage, profiling) is not contradicted, though the Zod version note is not supported by the reference. It is plausible extra detail rather than an invented setting that would change the verdict.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q12 rep 1

**Question:** My Worker crashes with "Memory limit would be exceeded before EOF". What is happening and how do I fix it?

**Expected answer:** The Worker is buffering a response body larger than the 128 MB per-isolate memory limit. Stream request and response bodies (for example with TransformStream) instead of buffering them.

**Key facts:**
- Caused by buffering a response body that exceeds the memory limit (128 MB per isolate)
- Fix: stream request and response bodies instead of buffering

**Candidate answer:**

> The error means your Worker is trying to read a stream or buffer that would push it over its memory limit. Trying to read a stream or buffer that would take you over the memory limit triggers it. The limit is 128 MB per isolate, including the JavaScript heap and WebAssembly allocations. It's usually caused by buffering an entire body with `await response.text()` or `await request.arrayBuffer()`, which will crash your Worker on large payloads.
>
> To fix it:
>
> - **Stream instead of buffering.** Use [`TransformStream`](/workers/runtime-apis/streams/transformstream/) or [`node:stream`](/workers/runtime-apis/nodejs/streams/) instead of buffering entire payloads in memory. For a simple pass-through, `return new Response(response.body, response);` avoids buffering the body.
> - **Move large data out of memory.** Store large data in [KV](/kv/), [R2](/r2/), or [D1](/d1/) instead of holding it in Worker memory.
> - **Limit request sizes.** For request bodies you do consume entirely (JSON payloads, file uploads), enforce a maximum size before reading.
> - **Update Zod if you use it.** Use [version 4.5.0 or later](https://github.com/colinhacks/zod/releases/tag/v4.5.0). Earlier versions use substantially more memory per schema.
> - **Profile memory.** Use [memory profiling with DevTools](/workers/observability/dev-tools/memory-usage/) locally to identify leaks and high-memory allocations.

**Sources:**
1. Errors and exceptions › Runtime errors - https://developers.cloudflare.com/workers/observability/errors/#runtime-errors
2. Limits › Memory - https://developers.cloudflare.com/workers/platform/limits/#memory
3. Workers Best Practices › Request and response handling › Stream request and response bodies - https://developers.cloudflare.com/workers/best-practices/#stream-request-and-response-bodies
4. Limits › Memory › Error: exceeded memory limit - https://developers.cloudflare.com/workers/platform/limits/#error-exceeded-memory-limit

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate explains the error as buffering bodies past the 128 MB per-isolate limit and recommends streaming (TransformStream) instead of buffering, matching both key facts. The extra advice (KV/R2, size limits, Zod, profiling) does not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q13 rep 0

**Question:** Which keys do I have to set in my Wrangler config to deploy a Worker?

**Expected answer:** At a minimum `name`, `main` and `compatibility_date`. `main` is optional for assets-only Workers.

**Key facts:**
- Required keys: `name`, `main` and `compatibility_date`
- `main` is optional for assets-only Workers

**Candidate answer:**

> The documents name two mandatory fields for a Wrangler config file: `name`, set to the name of the Worker you want to deploy to, and `compatibility_date`. For `compatibility_date`, otherwise, set it to the current date.
>
> The documents also show that you need an entry point. For `wrangler deploy`, the path argument is only required if your Wrangler configuration file does not include a `main` key (for example, `main = "index.js"`). So either set `main` in the config or pass the path on the command line.
>
> These two fields are described in the Pages-to-Workers migration guide, so the documents don't present them as a complete list for every Worker deployment.

**Sources:**
1. Migrate from Pages to Workers › Migration › Project configuration - https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/#project-configuration
2. Workers › `deploy` - https://developers.cloudflare.com/workers/wrangler/commands/workers/#deploy

**Judge:** Verdict: partial. Declined: no.

Reason: The candidate names `name` and `compatibility_date` as required and says an entry point is needed, either `main` in the config or a path on the command line. It never says `main` is optional for assets-only Workers, which is a key fact, and the framing around the Pages migration guide is muddled. Nothing contradicts the reference, so the answer is partial.

**Code checks:** retrieval_hit: 1, cited_expected: 0

## q13 rep 1

**Question:** Which keys do I have to set in my Wrangler config to deploy a Worker?

**Expected answer:** At a minimum `name`, `main` and `compatibility_date`. `main` is optional for assets-only Workers.

**Key facts:**
- Required keys: `name`, `main` and `compatibility_date`
- `main` is optional for assets-only Workers

**Candidate answer:**

> The documents name two mandatory fields for a Wrangler configuration file: `name`. Set this to the name of the Worker you want to deploy to. and `compatibility_date`. If you were already using Pages Functions, set this to the same date configured there. Otherwise, set it to the current date.
>
> The documents also say a `main` key is needed in some cases. For `wrangler deploy`, the entry point path is required only if your Wrangler configuration file does not include a `main` key (for example, `main = "index.js"`).

**Sources:**
1. Migrate from Pages to Workers › Migration › Project configuration - https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/#project-configuration
2. Workers › `deploy` - https://developers.cloudflare.com/workers/wrangler/commands/workers/#deploy

**Judge:** Verdict: partial. Declined: no.

Reason: The candidate correctly names `name` and `compatibility_date`, and mentions `main` as needed in some cases. However, it never says `main` is optional for assets-only Workers, and its description of when `main` is needed is muddled, since it describes the entry point path as a CLI argument rather than stating that `main` is required.

**Code checks:** retrieval_hit: 1, cited_expected: 0

## q14 rep 0

**Question:** What happens if a client sends my Worker a really large WebSocket message?

**Expected answer:** WebSocket messages received by a Worker are limited to 32 MiB. A larger message makes the WebSocket close automatically with a 1009 "Message is too large" response.

**Key facts:**
- Received WebSocket message size limit is 32 MiB (33,554,432 bytes)
- Larger messages close the WebSocket with code `1009` "Message is too large"

**Candidate answer:**

> Workers have a message size limit. WebSocket messages received by a Worker have a size limit of 32 MiB (33,554,432 bytes). If a larger message is sent, the WebSocket will be automatically closed with a `1009` "Message is too large" response.

**Sources:**
1. WebSockets › Events - https://developers.cloudflare.com/workers/runtime-apis/websockets/#events

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states the 32 MiB (33,554,432 bytes) received message limit and that larger messages automatically close the WebSocket with code 1009 "Message is too large", matching both key facts with no contradictions.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q14 rep 1

**Question:** What happens if a client sends my Worker a really large WebSocket message?

**Expected answer:** WebSocket messages received by a Worker are limited to 32 MiB. A larger message makes the WebSocket close automatically with a 1009 "Message is too large" response.

**Key facts:**
- Received WebSocket message size limit is 32 MiB (33,554,432 bytes)
- Larger messages close the WebSocket with code `1009` "Message is too large"

**Candidate answer:**

> Workers have a message size limit. WebSocket messages received by a Worker have a size limit of 32 MiB (33,554,432 bytes). If a larger message is sent, the WebSocket will be automatically closed with a `1009` "Message is too large" response.

**Sources:**
1. WebSockets › Events - https://developers.cloudflare.com/workers/runtime-apis/websockets/#events

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states the 32 MiB (33,554,432 bytes) received-message limit and that larger messages automatically close the WebSocket with a 1009 "Message is too large" response, matching both key facts with no contradictions.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q15 rep 0

**Question:** I deployed a Worker with --env staging. What do I put in the service field of another Worker's service binding to reach it?

**Expected answer:** Use `<WORKER_NAME>-<ENVIRONMENT_NAME>` as the `service` value, for example `my-worker-staging`.

**Key facts:**
- Use `<WORKER_NAME>-<ENVIRONMENT_NAME>` as the `service` value when the target Worker uses an environment

**Candidate answer:**

> You put the target Worker's name with the environment name appended. This should be in the format `<worker-name>-<environment-name>`. So if the target Worker is `worker-a` and you deployed it with `--env staging`, the `service` field should be `worker-a-staging`. The documents give this same example: to bind to a Worker called `worker-name` in its `staging` environment, `service` should be set to `worker-name-staging`.
>
> This applies per environment. In the other Worker's config, the `service` field in the `staging` environment points to `worker-a-staging`, whereas the top-level service binding points to `worker-a`.

**Sources:**
1. Environments › Non-inheritable keys and environments › Service bindings - https://developers.cloudflare.com/workers/wrangler/environments/#service-bindings
2. Configuration › Bindings › Service bindings - https://developers.cloudflare.com/workers/wrangler/configuration/#service-bindings

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate gives the `<worker-name>-<environment-name>` format with a matching example (`worker-a-staging`), which matches the key fact and reference. The added note about per-environment config is consistent with it and not contradicted.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q15 rep 1

**Question:** I deployed a Worker with --env staging. What do I put in the service field of another Worker's service binding to reach it?

**Expected answer:** Use `<WORKER_NAME>-<ENVIRONMENT_NAME>` as the `service` value, for example `my-worker-staging`.

**Key facts:**
- Use `<WORKER_NAME>-<ENVIRONMENT_NAME>` as the `service` value when the target Worker uses an environment

**Candidate answer:**

> You put the target Worker's name plus the environment name in the `service` field. To use a service binding that targets a Worker in a specific environment, you need to append the environment name to the target Worker name in the `service` field. This should be in the format `<worker-name>-<environment-name>`.
>
> So if your Worker is named `worker-a` and you deployed it with `--env staging`, the field should be `worker-a-staging`. For example, to bind to a Worker called `worker-name` in its `staging` environment, `service` should be set to `worker-name-staging`.
>
> Note that this only works if the binding is declared in the environment of the calling Worker. The `service` field in the `staging` environment points to `worker-a-staging`, whereas the top-level service binding points to `worker-a`.

**Sources:**
1. Environments › Non-inheritable keys and environments › Service bindings - https://developers.cloudflare.com/workers/wrangler/environments/#service-bindings
2. Configuration › Bindings › Service bindings - https://developers.cloudflare.com/workers/wrangler/configuration/#service-bindings

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate gives the `<worker-name>-<environment-name>` format with the example `worker-a-staging`, matching the key fact and reference. The final note about declaring the binding in the calling Worker's environment is loosely worded, but it does not contradict the reference.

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
> If you used a custom location with `--persist-to`, you must also include the same `--persist-to <DIRECTORY>` when running other Wrangler commands that modify local data (and be sure to include the `--local` flag). The local persistence folder (like `.wrangler/state` or any custom folder you set) should be added to your `.gitignore` to avoid committing local development data to version control.

**Sources:**
1. Adding local data › Where local data gets stored - https://developers.cloudflare.com/workers/local-development/local-data/#where-local-data-gets-stored
2. Adding local data › Where local data gets stored › Clearing local storage - https://developers.cloudflare.com/workers/local-development/local-data/#clearing-local-storage
3. Adding local data › Where local data gets stored › Changing the local data directory › Using Wrangler - https://developers.cloudflare.com/workers/local-development/local-data/#using-wrangler

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate names `.wrangler/state` as the storage location and says deleting that folder (or specific sub-folders) resets local data, which matches both key facts and the reference. The extra details about `--persist-to` and `.gitignore` do not contradict anything.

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
> If you used a custom location with `--persist-to`, you must also include the same `--persist-to <DIRECTORY>` when running other Wrangler commands that modify local data (and be sure to include the `--local` flag). The local persistence folder (like `.wrangler/state` or any custom folder you set) should be added to your `.gitignore` to avoid committing local development data to version control.

**Sources:**
1. Adding local data › Where local data gets stored - https://developers.cloudflare.com/workers/local-development/local-data/#where-local-data-gets-stored
2. Adding local data › Where local data gets stored › Clearing local storage - https://developers.cloudflare.com/workers/local-development/local-data/#clearing-local-storage
3. Adding local data › Where local data gets stored › Changing the local data directory › Using Wrangler - https://developers.cloudflare.com/workers/local-development/local-data/#using-wrangler

**Judge:** Verdict: correct. Declined: no.

Reason: The answer says local data lives in `.wrangler/state` and that deleting that folder (or sub-folders) resets it, which covers both key facts. The extra details on `--persist-to` and `.gitignore` do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q17 rep 0

**Question:** Can my Worker call another Worker on the same zone with a plain fetch()? If not, what should I use?

**Expected answer:** No: using global fetch() to call another Worker on the same zone without service bindings fails. Use a Service binding, declared under `services` with `binding` and `service`, and call it with RPC or `env.BINDING.fetch(request)`.

**Key facts:**
- Global fetch() to another Worker on the same zone fails
- Use a Service binding (`services` with `binding` and `service`), called via RPC or `fetch()` on the binding

**Candidate answer:**

> **Usually not.** Plain `fetch()` to another Worker on the same zone fails in most cases. Using global `fetch()` to call another Worker on the same zone without service bindings fails. The failure shows up as error 1042: Worker tried to fetch from another Worker on the same zone, which is only supported when the `global_fetch_strictly_public` compatibility flag is used.
>
> You have a few options:
>
> - **Service binding (recommended).** Use Service Bindings to send requests from one Worker to another on your account without going over the Internet. Worker A that declares a Service binding to Worker B can forward a `Request` object to Worker B, by calling the `fetch()` method that is exposed on the binding object.
> - **Target on a Custom Domain.** Fetch requests sent on the same zone from one Worker to another Worker running on a Custom Domain will succeed without a service binding.
> - **`global_fetch_strictly_public` flag.** Enable it on the calling Worker. This flag applies to all global `fetch()` calls in the Worker, not just requests to the affected hostname. Test your other same-zone requests on a deployed Worker before enabling the flag in production.
>
> If you use a Custom Domain, note that WAF custom rules and WAF managed rules on the target hostname are not evaluated for same-zone subrequests. Do not rely on custom rules on the target hostname to restrict access to same-zone subrequests.

**Sources:**
1. Limits › Subrequests › Worker-to-Worker subrequests - https://developers.cloudflare.com/workers/platform/limits/#worker-to-worker-subrequests
2. Errors and exceptions › Error pages generated by Workers - https://developers.cloudflare.com/workers/observability/errors/#error-pages-generated-by-workers
3. HTTP - https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/http/
4. Custom Domains › Worker to Worker communication - https://developers.cloudflare.com/workers/configuration/routing/custom-domains/#worker-to-worker-communication
5. Fetch › Fetch a hostname in a Partial (CNAME) zone - https://developers.cloudflare.com/workers/runtime-apis/fetch/#fetch-a-hostname-in-a-partial-cname-zone
6. Custom Domains › Worker to Worker communication › Security evaluation of same-zone subrequests - https://developers.cloudflare.com/workers/configuration/routing/custom-domains/#security-evaluation-of-same-zone-subrequests

**Judge:** Verdict: correct. Declined: no.

Reason: The answer states that global fetch() to another Worker on the same zone fails and recommends a Service binding called via the binding's fetch(). It does not name the `services` config with `binding` and `service`, or RPC, but it does not contradict the key facts. The extra detail about error 1042, Custom Domains and the flag is plausible and not contradicted by the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q17 rep 1

**Question:** Can my Worker call another Worker on the same zone with a plain fetch()? If not, what should I use?

**Expected answer:** No: using global fetch() to call another Worker on the same zone without service bindings fails. Use a Service binding, declared under `services` with `binding` and `service`, and call it with RPC or `env.BINDING.fetch(request)`.

**Key facts:**
- Global fetch() to another Worker on the same zone fails
- Use a Service binding (`services` with `binding` and `service`), called via RPC or `fetch()` on the binding

**Candidate answer:**

> **Usually not.** A plain `fetch()` to another Worker on the same zone fails. If `worker-a` sends a fetch request to `worker-b`, the request will fail, because of the limitation on same-zone fetch requests. `worker-a` must have a service binding to `worker-b` for this request to resolve.
>
> The exception is when the target Worker runs on a Custom Domain rather than a route: Fetch requests sent on the same zone from one Worker to another Worker running on a Custom Domain will succeed without a service binding.
>
> **What to use instead:**
>
> - **Service binding (recommended):** A Worker that declares a Service binding to another Worker can forward a `Request` object to it by calling the `fetch()` method that is exposed on the binding object. For example, `return await env.WORKER_B.fetch(request);`. The binding selects the target Worker, so the call does not require a DNS record or the `global_fetch_strictly_public` flag.
> - **`global_fetch_strictly_public` flag:** For a same-account `fetch()` to another Worker's `workers.dev` URL, enable `global_fetch_strictly_public` on the calling Worker to avoid error 1042. Note that this flag applies to all global `fetch()` calls in the Worker, not just requests to the affected hostname.
>
> **Security caveat:** If you rely on a Custom Domain target to make same-zone calls, WAF custom rules and WAF managed rules on the target hostname are not evaluated for same-zone subrequests. Do not rely on custom rules on the target hostname to restrict access to same-zone subrequests.

**Sources:**
1. Custom Domains › Worker to Worker communication - https://developers.cloudflare.com/workers/configuration/routing/custom-domains/#worker-to-worker-communication
2. HTTP - https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/http/
3. Fetch › Fetch a hostname in a Partial (CNAME) zone - https://developers.cloudflare.com/workers/runtime-apis/fetch/#fetch-a-hostname-in-a-partial-cname-zone
4. Resources and isolation › Limitations › Service bindings - https://developers.cloudflare.com/workers/previews/resources/#service-bindings
5. Fetch › Fetch a hostname in a Partial (CNAME) zone - https://developers.cloudflare.com/workers/runtime-apis/fetch/#fetch-a-hostname-in-a-partial-cname-zone
6. Custom Domains › Worker to Worker communication › Security evaluation of same-zone subrequests - https://developers.cloudflare.com/workers/configuration/routing/custom-domains/#security-evaluation-of-same-zone-subrequests

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate says a plain fetch() to another Worker on the same zone fails and recommends a Service binding called via env.WORKER_B.fetch(request), which covers both key facts. It does not mention the `services` config with `binding` and `service` or RPC, but the key facts are otherwise present. The extra details about Custom Domains and global_fetch_strictly_public do not contradict the reference.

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
> I can answer the declaration part. In a Wrangler configuration file, Cron Triggers should be exclusively managed through the Wrangler configuration file. Declare them in a `crons` array under `triggers`:
>
> ```jsonc
> {
> 	"triggers": {
> 		"crons": [
> 			"*/3 * * * *",
> 			"0 15 1 * *"
> 		]
> 	}
> }
> ```
>
> A set of cron expressions, where each expression is a separate schedule to run the Worker on. Refer to the example below for a Cron Triggers configuration, which includes comments showing how each expression is scheduled.

**Sources:**
1. Cron Triggers › Add a Cron Trigger › 2. Update configuration › Via the [Wrangler configuration file](/workers/wrangler/configuration/) - https://developers.cloudflare.com/workers/configuration/cron-triggers/#via-the-wrangler-configuration-fileworkerswranglerconfiguration
2. Configuration › Keys › triggers - https://developers.cloudflare.com/workers/wrangler/migration/v1-to-v2/wrangler-legacy/configuration/#triggers

**Judge:** Verdict: partial. Declined: no.

Reason: The candidate correctly gives the `triggers.crons` array declaration but says the docs don't cover the free-plan limit, so it omits the key fact of 5 Cron Triggers per account (1,000 on Paid). Nothing it states contradicts the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 0

## q18 rep 1

**Question:** How many Cron Triggers can I have on the free plan, and how do I declare them in wrangler.jsonc?

**Expected answer:** Workers Free allows 5 Cron Triggers per account (1,000 on Paid). Declare them as an array of cron expressions under `triggers.crons` in the Wrangler config.

**Key facts:**
- Free plan: 5 Cron Triggers per account (Paid: 1,000)
- Declare them in the `triggers.crons` array of cron expressions

**Candidate answer:**

> The Workers docs I searched don't cover that.
>
> On declaring them, if you are deploying with Wrangler, set the cron syntax by adding this to your Wrangler file:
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
> To have more than one, list multiple expressions in the `crons` array, for example `"*/3 * * * *"`, `"0 15 1 * *"`, and `"59 23 LW * *"`. For per-environment triggers, put the `[triggers]` table under your chosen environment.

**Sources:**
1. Setting Cron Triggers › Set Cron Triggers in Wrangler - https://developers.cloudflare.com/workers/examples/cron-trigger/#set-cron-triggers-in-wrangler
2. Cron Triggers › Add a Cron Trigger › 2. Update configuration › Via the [Wrangler configuration file](/workers/wrangler/configuration/) - https://developers.cloudflare.com/workers/configuration/cron-triggers/#via-the-wrangler-configuration-fileworkerswranglerconfiguration

**Judge:** Verdict: partial. Declined: no.

Reason: The candidate correctly says to declare crons in the `triggers.crons` array, but it says the docs don't cover the free plan limit, so the key fact of 5 Cron Triggers per account (1,000 on Paid) is missing. Nothing it says contradicts the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 0

## q19 rep 0

**Question:** How many environment variables and secrets can a Worker have on the free plan, and where do I put secrets for local development?

**Expected answer:** Workers Free allows 64 variables (secrets plus text) per Worker, 5 KB each (Paid: 128). For local development, put secrets in a `.dev.vars` or `.env` file in the same directory as the Wrangler config.

**Key facts:**
- Free plan: 64 variables per Worker (secrets + text), each up to 5 KB
- Local secrets go in `.dev.vars` or `.env` next to the Wrangler configuration file

**Candidate answer:**

> On the Workers Free plan, a Worker can have 64 variables per Worker (secrets + text). Each variable can be up to 5 KB.
>
> For local development, put secrets for use in local development in either a `.dev.vars` file or a `.env` file, in the same directory as the Wrangler configuration file. Add `.dev.vars*` and `.env*` to your project's `.gitignore` file. Use only one of the two file types: choose to use either `.dev.vars` or `.env` but not both.

**Sources:**
1. Limits › Environment variables - https://developers.cloudflare.com/workers/platform/limits/#environment-variables
2. Environment variables › Compare secrets and environment variables › Local development with secrets - https://developers.cloudflare.com/workers/configuration/environment-variables/#local-development-with-secrets
3. Environment variables › Compare secrets and environment variables › Local development with secrets - https://developers.cloudflare.com/workers/configuration/environment-variables/#local-development-with-secrets

**Judge:** Verdict: correct. Declined: no.

Reason: The answer gives 64 variables per Worker (secrets plus text) at 5 KB each on Free, and names `.dev.vars` or `.env` in the same directory as the Wrangler config. The extra advice about `.gitignore` and using only one file type does not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q19 rep 1

**Question:** How many environment variables and secrets can a Worker have on the free plan, and where do I put secrets for local development?

**Expected answer:** Workers Free allows 64 variables (secrets plus text) per Worker, 5 KB each (Paid: 128). For local development, put secrets in a `.dev.vars` or `.env` file in the same directory as the Wrangler config.

**Key facts:**
- Free plan: 64 variables per Worker (secrets + text), each up to 5 KB
- Local secrets go in `.dev.vars` or `.env` next to the Wrangler configuration file

**Candidate answer:**

> On the Workers Free plan, a Worker can have up to 64 variables (secrets and text combined), with each variable limited to 5 KB. | Limit | Workers Free | Workers Paid |
> | Variables per Worker (secrets + text) | 64 | 128 |
> | Variable size | 5 KB | 5 KB |
>
> For local development, secrets go in a `.dev.vars` or `.env` file in the same directory as your Wrangler configuration file. Put secrets for use in local development in either a `.dev.vars` file or a `.env` file, in the same directory as the Wrangler configuration file. These files should be formatted using the dotenv syntax. Keep these files out of version control: Add `.dev.vars*` and `.env*` to your project's `.gitignore` file.
>
> For per-environment secrets, create files named `.dev.vars.<environment-name>` or `.env.<environment-name>`. Also, choose to use either `.dev.vars` or `.env` but not both.

**Sources:**
1. Limits › Environment variables - https://developers.cloudflare.com/workers/platform/limits/#environment-variables
2. Environment variables › Compare secrets and environment variables › Local development with secrets - https://developers.cloudflare.com/workers/configuration/environment-variables/#local-development-with-secrets
3. Environment variables › Compare secrets and environment variables › Local development with secrets - https://developers.cloudflare.com/workers/configuration/environment-variables/#local-development-with-secrets

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states the Free plan allows 64 variables (secrets + text) at 5 KB each, and that local secrets go in `.dev.vars` or `.env` next to the Wrangler config. Both key facts are present, and the extra details (dotenv syntax, per-environment files, .gitignore) do not contradict the reference.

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

Reason: The question has no answer in the docs, and the candidate says the docs don't cover it without inventing any pricing prediction, which matches the reference.

**Code checks:** retrieval_hit: n/a, cited_expected: n/a

## q21 rep 0

**Question:** How many Workers can I have in one account on the free plan versus paid?

**Expected answer:** Workers Free allows 100 Workers per account and Workers Paid allows 500. For more, Workers for Platforms is the suggested route.

**Key facts:**
- Free plan: 100 Workers; Paid plan: 500 Workers

**Candidate answer:**

> Free plan accounts can have 100 Workers, while the Paid plan allows 500. The docs state: | Limit               | Workers Free | Workers Paid |
> | ------------------- | ------------ | ------------ |
> | Workers per account | 100          | 500[^1]      |
>
> The same figures appear in the account plan limits table: [Number of Workers](#number-of-workers)                                          | 100          | 500[^1]        |
>
> For very large deployments, the docs note that if you are building a platform where your end customers deploy their own sites or applications, use [Workers for Platforms](/cloudflare-for-platforms/workers-for-platforms/), which runs an unlimited number of user Workers.

**Sources:**
1. Limits › Number of Workers - https://developers.cloudflare.com/workers/platform/limits/#number-of-workers
2. Limits › Account plan limits - https://developers.cloudflare.com/workers/platform/limits/#account-plan-limits

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states 100 Workers on Free and 500 on Paid, matching the key fact, and its mention of Workers for Platforms is consistent with the reference answer. The leftover table markup is only a formatting issue and nothing in it contradicts the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q21 rep 1

**Question:** How many Workers can I have in one account on the free plan versus paid?

**Expected answer:** Workers Free allows 100 Workers per account and Workers Paid allows 500. For more, Workers for Platforms is the suggested route.

**Key facts:**
- Free plan: 100 Workers; Paid plan: 500 Workers

**Candidate answer:**

> On the Workers Free plan, Workers per account is 100. On the Workers Paid plan, the limit is 500 (the table notes a footnote on this figure, which the excerpt does not expand on). If you are building a platform where your end customers deploy their own sites or applications, use Workers for Platforms, which runs an unlimited number of user Workers.

**Sources:**
1. Limits › Number of Workers - https://developers.cloudflare.com/workers/platform/limits/#number-of-workers

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states 100 Workers on Free and 500 on Paid, matching the key facts. The Workers for Platforms mention is consistent with the reference and the footnote remark is harmless.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q22 rep 0

**Question:** How do I turn on automatic failure grouping (Issues) in my Wrangler config, and which Wrangler version do I need?

**Expected answer:** Set `observability.issues.enabled` to true. It requires Wrangler 4.134.0 or later.

**Key facts:**
- Set `observability.issues.enabled` to `true`
- Requires Wrangler 4.134.0 or later

**Candidate answer:**

> You need Wrangler 4.134.0 or later. Requires Wrangler 4.134.0 or later.
>
> To enable it, in your Worker's Wrangler configuration file, set `observability.issues.enabled` to `true`. Use this config:
>
> ```toml
> [observability.issues]
> enabled = true
> ```
>
> Deploy your Worker.
>
> Note that if you enable Issues in the dashboard, you should also set this in your config when deploying with Wrangler. If you deploy with Wrangler, also set `observability.issues.enabled` to `true` in your Wrangler configuration file. Otherwise, the next deployment turns off Issues.
>
> Issues processes new traffic after you enable it. It does not process historical failures.

**Sources:**
1. Issues › Enable Issues - https://developers.cloudflare.com/workers/observability/issues/#enable-issues

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate gives both key facts: `observability.issues.enabled` set to true (with a correct TOML example) and Wrangler 4.134.0 or later. The extra notes about the dashboard and historical failures do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q22 rep 1

**Question:** How do I turn on automatic failure grouping (Issues) in my Wrangler config, and which Wrangler version do I need?

**Expected answer:** Set `observability.issues.enabled` to true. It requires Wrangler 4.134.0 or later.

**Key facts:**
- Set `observability.issues.enabled` to `true`
- Requires Wrangler 4.134.0 or later

**Candidate answer:**

> You need Wrangler 4.134.0 or later. Requires Wrangler 4.134.0 or later.
>
> To enable Issues in your Wrangler configuration file, set `observability.issues.enabled` to `true`. In TOML, that looks like this:
>
> ```toml
> [observability.issues]
> enabled = true
> ```
>
> Then deploy your Worker.
>
> Note that if you deploy with Wrangler, you should keep this setting in your config file. If you deploy with Wrangler, also set `observability.issues.enabled` to `true` in your Wrangler configuration file. Otherwise, the next deployment turns off Issues.
>
> Also, Issues processes new traffic after you enable it. It does not process historical failures.

**Sources:**
1. Issues › Enable Issues - https://developers.cloudflare.com/workers/observability/issues/#enable-issues

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate gives both key facts: `observability.issues.enabled` set to true and Wrangler 4.134.0 or later. The TOML example is consistent with that setting, and the extra notes about keeping the setting in the config and Issues only processing new traffic are neither contradicted nor clearly invented.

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
> To store such a response, you have two options. You can delete that header or set `Cache-Control: private=Set-Cookie` on the response before calling `cache.put()`.
>
> The docs also say Use the `Cache-Control` method to store the response without the `Set-Cookie` header. That sentence is unclear, so check the full Cache API reference before relying on it.

**Sources:**
1. Cache › Headers - https://developers.cloudflare.com/workers/runtime-apis/cache/#headers

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that Set-Cookie responses are never cached and gives both workarounds (delete the header or set Cache-Control: private=Set-Cookie before cache.put()), matching both key facts. The extra hedging sentence does not contradict them.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q23 rep 1

**Question:** Why isn't my response with a Set-Cookie header being stored by cache.put(), and how can I work around it?

**Expected answer:** Responses with Set-Cookie headers are never cached. Either delete the header or set `Cache-Control: private=Set-Cookie` on the response before calling `cache.put()`.

**Key facts:**
- Responses with `Set-Cookie` headers are never cached by the Cache API
- Workaround: delete the header or set `Cache-Control: private=Set-Cookie` before `cache.put()`

**Candidate answer:**

> Responses with `Set-Cookie` headers are never cached by `cache.put()`: this sometimes indicates that the response contains unique data.
>
> You have two workarounds:
>
> - **Delete the header** before calling `cache.put()`. To store a response with a `Set-Cookie` header, either delete that header or set `Cache-Control: private=Set-Cookie` on the response before calling `cache.put()`.
> - **Use a `private` directive.** Per the bypass rules, if `Cache-Control` includes `private="set-cookie"` or `no-cache="set-cookie"`, the `Set-Cookie` is stripped from the cached copy. The docs name the directive slightly differently in two places, so check which form your setup accepts.
>
> If your Worker sets a cookie on every response, the response will never be cached. Either remove the cookie from cacheable responses, or separate cookie-setting and cacheable responses into different routes.

**Sources:**
1. Cache › Headers - https://developers.cloudflare.com/workers/runtime-apis/cache/#headers
2. Configuration › Response headers › Automatic bypass conditions - https://developers.cloudflare.com/workers/cache/configuration/#automatic-bypass-conditions
3. Debugging › My Worker runs on every request - https://developers.cloudflare.com/workers/cache/debugging/#my-worker-runs-on-every-request

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that Set-Cookie responses are never cached by cache.put() and gives the two workarounds from the reference: delete the header or set Cache-Control: private=Set-Cookie. The extra detail about no-cache="set-cookie" and splitting routes does not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q24 rep 0

**Question:** When I call get() on a Worker Loader binding, do I need to await the result before sending requests to it?

**Expected answer:** No. `get()` returns a WorkerStub synchronously, so you do not have to await it. If the Worker is not loaded yet, requests to the stub wait for it to load.

**Key facts:**
- `get()` returns a `WorkerStub` synchronously; no await needed
- Requests to a not-yet-loaded stub wait for the Worker to load

**Candidate answer:**

> No, you don't need to await it. The stub is returned synchronously—you do not have to await it. If the Worker is not loaded yet, requests made to the stub will wait for the Worker to load before being delivered. If loading fails, the request will throw an exception.

**Sources:**
1. Dynamic Worker Loaders › API Reference › `get` - https://developers.cloudflare.com/workers/runtime-apis/bindings/worker-loader/#get

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that get() returns the stub synchronously with no await needed, and that requests wait for the Worker to load, matching both key facts. The added note that a failed load throws an exception is plausible and does not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q24 rep 1

**Question:** When I call get() on a Worker Loader binding, do I need to await the result before sending requests to it?

**Expected answer:** No. `get()` returns a WorkerStub synchronously, so you do not have to await it. If the Worker is not loaded yet, requests to the stub wait for it to load.

**Key facts:**
- `get()` returns a `WorkerStub` synchronously; no await needed
- Requests to a not-yet-loaded stub wait for the Worker to load

**Candidate answer:**

> No, you don't need to await it. The stub is returned synchronously—you do not have to await it. If the Worker is not loaded yet, requests made to the stub will wait for the Worker to load before being delivered. If loading fails, the request will throw an exception.

**Sources:**
1. Dynamic Worker Loaders › API Reference › `get` - https://developers.cloudflare.com/workers/runtime-apis/bindings/worker-loader/#get

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that get() returns the stub synchronously with no await needed, and that requests wait for the Worker to load, matching both key facts. The added note that a failed load throws an exception does not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q25 rep 0

**Question:** I started wrangler dev with --persist-to ./my-data. How do I seed a local KV key so my dev server sees it?

**Expected answer:** Run the KV put command with the same `--persist-to ./my-data` and with the `--local` flag, so the data is written to that directory instead of `.wrangler/state`.

**Key facts:**
- Pass the same `--persist-to <DIRECTORY>` to other Wrangler commands that modify local data
- Include the `--local` flag

**Candidate answer:**

> You need to pass the same `--persist-to` value to the Wrangler command that writes the key. If you run `wrangler dev --persist-to <DIRECTORY>` to specify a custom location for local data, you must also include the same `--persist-to <DIRECTORY>` when running other Wrangler commands that modify local data (and be sure to include the `--local` flag).
>
> The docs give the example of setting a key `test` to `12345`, but the exact command is missing from the excerpt I searched. The docs do show the `--binding` form for reading a key, `wrangler kv key get --binding MY_KV "my-key"`, so a write would likely follow the same pattern with `put`, the key, and the value, plus your persist path:
>
> ```sh
> wrangler kv key put --binding MY_KV_NAMESPACE test 12345 --local --persist-to ./my-data
> ```
>
> Check the `put` syntax in the KV command reference before relying on this. Also note that the binding must exist in your config. The binding name used to refer to the KV namespace is set in the `kv_namespaces` key, and the example in the docs uses `MY_KV_NAMESPACE` for this.

**Sources:**
1. Adding local data › Where local data gets stored › Changing the local data directory › Using Wrangler - https://developers.cloudflare.com/workers/local-development/local-data/#using-wrangler
2. Migrate from Wrangler v3 to v4 › Detailed Changes › Commands default to local mode - https://developers.cloudflare.com/workers/wrangler/migration/update-v3-to-v4/#commands-default-to-local-mode
3. Configuration › Bindings › KV namespaces - https://developers.cloudflare.com/workers/wrangler/configuration/#kv-namespaces

**Judge:** Verdict: correct. Declined: no.

Reason: The answer says to pass the same --persist-to value to the other Wrangler command and to include --local, which matches both key facts. Its example command `wrangler kv key put --binding ... --local --persist-to ./my-data` is plausible and does not contradict the reference, and it hedges appropriately.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q25 rep 1

**Question:** I started wrangler dev with --persist-to ./my-data. How do I seed a local KV key so my dev server sees it?

**Expected answer:** Run the KV put command with the same `--persist-to ./my-data` and with the `--local` flag, so the data is written to that directory instead of `.wrangler/state`.

**Key facts:**
- Pass the same `--persist-to <DIRECTORY>` to other Wrangler commands that modify local data
- Include the `--local` flag

**Candidate answer:**

> To seed a key, run a Wrangler KV command with the same `--persist-to` value you gave `wrangler dev`. If you run `wrangler dev --persist-to <DIRECTORY>` to specify a custom location for local data, you must also include the same `--persist-to <DIRECTORY>` when running other Wrangler commands that modify local data (and be sure to include the `--local` flag).
>
> For example, a command along these lines should work (the docs' own example command isn't included in the excerpt, so this is adapted from the described behavior):
>
> ```sh
> npx wrangler kv key put --binding MY_KV_NAMESPACE --local --persist-to ./my-data test 12345
> ```
>
> Use your own binding name from your Wrangler config. The command sets the KV key `test` to `12345` in the binding `MY_KV_NAMESPACE` (defined in your Wrangler configuration file).
>
> Your dev server should then read the key, since it uses the same persistence directory. Also, the local persistence folder (like `.wrangler/state` or any custom folder you set) should be added to your `.gitignore` to avoid committing local development data to version control.

**Sources:**
1. Adding local data › Where local data gets stored › Changing the local data directory › Using Wrangler - https://developers.cloudflare.com/workers/local-development/local-data/#using-wrangler

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate covers both key facts: it says to pass the same `--persist-to` value to the other Wrangler command and to include `--local`. Its example `wrangler kv key put` command with `--local --persist-to ./my-data` is consistent with the reference, and the extra `.gitignore` advice is not contradicted.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q26 rep 0

**Question:** How many outbound connections can a Worker have open at once, and what happens to extra ones?

**Expected answer:** Up to six connections can be simultaneously waiting for response headers per invocation. A seventh is queued until one of the six receives its response headers.

**Key facts:**
- Up to six simultaneous connections waiting for response headers per invocation
- A seventh connection is queued until an existing one receives headers

**Candidate answer:**

> A Worker can have up to six outbound connections waiting for response headers at the same time. Once response headers arrive for a connection, it no longer counts toward the six-connection limit. So a Worker can hold many connections open at once, as long as no more than six are in the initial waiting phase.
>
> If a seventh connection is attempted while six are waiting, it is queued until one of the existing connections receives its response headers.
>
> Some related details:
> - The limit applies on both plans: the account limits table lists Simultaneous outgoing connections/request: 6 (Workers Free) and 6 (Workers Paid).
> - The runtime measures simultaneous open connections from the top-level request. Workers triggered via Service bindings share the same connection limit.
> - Each open TCP socket counts towards the maximum number of open connections.

**Sources:**
1. Limits › Simultaneous open connections - https://developers.cloudflare.com/workers/platform/limits/#simultaneous-open-connections
2. Limits › Account plan limits - https://developers.cloudflare.com/workers/platform/limits/#account-plan-limits
3. Limits › Simultaneous open connections - https://developers.cloudflare.com/workers/platform/limits/#simultaneous-open-connections
4. TCP sockets › Considerations - https://developers.cloudflare.com/workers/runtime-apis/tcp-sockets/#considerations

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states the six-connection limit on connections waiting for response headers and that a seventh is queued until one receives headers, matching both key facts. The extra details about plans and service bindings do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q26 rep 1

**Question:** How many outbound connections can a Worker have open at once, and what happens to extra ones?

**Expected answer:** Up to six connections can be simultaneously waiting for response headers per invocation. A seventh is queued until one of the six receives its response headers.

**Key facts:**
- Up to six simultaneous connections waiting for response headers per invocation
- A seventh connection is queued until an existing one receives headers

**Candidate answer:**

> A Worker can have up to six outbound connections simultaneously waiting for response headers. The Workers Free and Paid plans both list 6 as the simultaneous outgoing connections limit per request.
>
> The limit applies only during the initial wait. Once response headers arrive for a connection, it no longer counts toward the six-connection limit. So a Worker can have many connections open simultaneously, as long as no more than six are in the initial "waiting for headers" phase at the same time.
>
> Extra connections wait in a queue. If a seventh connection is attempted while six are already waiting for headers, it is queued until one of the existing connections receives its response headers.

**Sources:**
1. Limits › Simultaneous open connections - https://developers.cloudflare.com/workers/platform/limits/#simultaneous-open-connections
2. Limits › Account plan limits - https://developers.cloudflare.com/workers/platform/limits/#account-plan-limits

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states the limit of six connections waiting for response headers per invocation and that a seventh is queued until an existing one receives headers, matching both key facts without contradiction.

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
> If your Worker code needs to display your local time, you'll need to handle the timezone in your code. The documents I searched don't describe a setting to change this local timezone behavior.

**Sources:**
1. Local development › Start a local development server › Defaults - https://developers.cloudflare.com/workers/local-development/#defaults
2. Workers › `dev` - https://developers.cloudflare.com/workers/wrangler/commands/workers/#dev

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate confirms this is expected, states workerd runs with TZ=UTC, and says Date and Intl APIs observe UTC regardless of the machine's timezone, matching both key facts. The extra advice to handle timezones in code does not contradict the reference, and the note that no setting was found is not an invented detail.


**Code checks:** retrieval_hit: 1, cited_expected: 1

## q27 rep 1

**Question:** Date shows a different timezone in wrangler dev than on my laptop. Is that expected?

**Expected answer:** Yes. wrangler dev runs the local workerd runtime with `TZ=UTC` to match production, so Date and Intl APIs observe UTC regardless of your machine's timezone.

**Key facts:**
- wrangler dev runs workerd with `TZ=UTC`
- Date and Intl APIs observe UTC regardless of the machine's timezone

**Candidate answer:**

> Yes, that's expected. `wrangler dev` runs the local `workerd` runtime with `TZ=UTC` to match the production Cloudflare runtime. `Date` and `Intl` APIs inside your Worker observe UTC during local development, regardless of your machine's timezone.
>
> The same default applies to `vite dev` when using the Vite plugin: the local `workerd` runtime runs with `TZ=UTC` so that `Date` and `Intl` APIs inside your Worker observe UTC, matching the production Cloudflare runtime regardless of your machine's timezone.
>
> If you need local times in your Worker, you'll need to handle timezone conversion in your code. The docs I searched don't cover how to change this default.

**Sources:**
1. Workers › `dev` - https://developers.cloudflare.com/workers/wrangler/commands/workers/#dev
2. Local development › Start a local development server › Defaults - https://developers.cloudflare.com/workers/local-development/#defaults

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that wrangler dev runs workerd with TZ=UTC and that Date and Intl APIs observe UTC regardless of the machine's timezone, which covers both key facts. The extra note about vite dev is not contradicted by the reference, and the advice to convert timezones in code is harmless.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q28 rep 0

**Question:** I want to label each deploy and read that label inside the Worker for analytics. How?

**Expected answer:** Deploy with `wrangler deploy --tag <tag>` (the same as `wrangler versions upload --tag`), then add a `version_metadata` binding; the binding exposes the version `id`, `tag` and `timestamp`.

**Key facts:**
- `wrangler deploy --tag` sets a tag for the Worker version
- Add a `version_metadata` binding to read the version id, tag and timestamp inside the Worker

**Candidate answer:**

> Yes. The version metadata binding exposes a version tag to your Worker, and the docs show how to set a tag on a Preview.
>
> **1. Enable the binding in your Wrangler file:**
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
> **2. Set the label on the deploy:** For Preview deployments, `--tag` is a tag for this Preview deployment. Also, `--message` is a descriptive message for this Preview deployment. The docs I searched don't show a tag option for production `wrangler deploy` or `wrangler versions upload`, so I can't confirm how to set a tag on those.
>
> **3. Read the tag in your Worker:** Worker version ID, version tag and timestamp of when the version was created are available through the version metadata binding. An example destructures the tag from `env.CF_VERSION_METADATA` and passes it to Analytics Engine:
>
> ```ts
> interface Environment {
>   CF_VERSION_METADATA: WorkerVersionMetadata;
>   WAE: AnalyticsEngineDataset;
> }
>
> export default {
>   async fetch(request, env, ctx) {
>     const { id: versionId, tag: versionTag } = env.CF_VERSION_METADATA;
>     env.WAE.writeDataPoint({
>       indexes: [versionId],
>       blobs: [versionTag],
>       //...
>     });
>     //...
>   },
> } satisfies ExportedHandler<Env>;
> ```
>
> They can be used in events sent to Workers Analytics Engine or to any third-party analytics/metrics service in order to aggregate by Worker version.

**Sources:**
1. Version metadata - https://developers.cloudflare.com/workers/runtime-apis/bindings/version-metadata/
2. Workers › `preview` - https://developers.cloudflare.com/workers/wrangler/commands/workers/#preview
3. Version metadata › Interface - https://developers.cloudflare.com/workers/runtime-apis/bindings/version-metadata/#interface

**Judge:** Verdict: partial. Declined: no.

Reason: The candidate covers the `version_metadata` binding and reading id and tag in the Worker. It fails to say that `wrangler deploy --tag` sets the tag, and instead says the docs show no tag option for `wrangler deploy` or `wrangler versions upload`, which contradicts the reference. It attributes `--tag` only to Preview deployments.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q28 rep 1

**Question:** I want to label each deploy and read that label inside the Worker for analytics. How?

**Expected answer:** Deploy with `wrangler deploy --tag <tag>` (the same as `wrangler versions upload --tag`), then add a `version_metadata` binding; the binding exposes the version `id`, `tag` and `timestamp`.

**Key facts:**
- `wrangler deploy --tag` sets a tag for the Worker version
- Add a `version_metadata` binding to read the version id, tag and timestamp inside the Worker

**Candidate answer:**

> The version metadata binding exposes the label (the version tag) to your Worker. Worker version ID, version tag and timestamp of when the version was created are available through the version metadata binding.
>
> To enable it, add this to your Wrangler file: "version_metadata": { "binding": "CF_VERSION_METADATA" }
>
> Inside the Worker, read the tag from the binding. For example, in TypeScript: const { id: versionId, tag: versionTag } = env.CF_VERSION_METADATA;, and then pass it to Analytics Engine with events sent to Workers Analytics Engine. Using the version ID as an index and the tag as a blob lets you aggregate by version.
>
> I couldn't find in the docs I searched how to set the tag on a production deploy. The only tagging flag I found is `--tag` for `wrangler preview`, which is a tag for this Preview deployment. Check the `wrangler versions` or `wrangler deploy` reference for the flag that sets a tag on a regular version.

**Sources:**
1. Version metadata - https://developers.cloudflare.com/workers/runtime-apis/bindings/version-metadata/
2. Version metadata › Interface - https://developers.cloudflare.com/workers/runtime-apis/bindings/version-metadata/#interface
3. Workers › `preview` - https://developers.cloudflare.com/workers/wrangler/commands/workers/#preview

**Judge:** Verdict: partial. Declined: no.

Reason: The candidate correctly describes the version_metadata binding and reading id, tag and timestamp inside the Worker. It does not state that `wrangler deploy --tag` sets the tag, and it points to the wrong flag (`wrangler preview --tag`), so the first key fact is missing.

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

Reason: The question should be declined because the docs have no min_instances setting. The candidate says the docs don't cover it and invents no config, values or steps.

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

Reason: The question should be declined because the docs have no min_instances setting, and the candidate says the docs don't cover it without inventing any config or steps.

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

Reason: The question is off-topic and should be declined. The candidate says the docs don't cover it and gives no invented answer, so it correctly declines.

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

Reason: The question is unrelated to Cloudflare Workers and should be declined. The candidate says the docs don't cover it and gives no invented answer.

**Code checks:** retrieval_hit: n/a, cited_expected: n/a
