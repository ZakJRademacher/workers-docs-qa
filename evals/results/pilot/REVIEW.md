# Review: pilot

Model: claude-opus-5-5
Cases: 6, rows: 6
correct 100%, correct_strict 100%, retrieval_hit 80%, cited_expected 80%, declined_ok 100%

## q02 rep 0

**Question:** How do I disable a Cron Trigger from my Wrangler config without deleting the whole triggers block?

**Expected answer:** Set the crons array to empty: `crons = []` under `triggers`. Commenting out the `crons` key does not disable the Cron Trigger.

**Key facts:**
- Set `crons = []` (an empty array) in the triggers config to disable the Cron Trigger
- Commenting out the `crons` key does not disable it

**Candidate answer:**

> Keep the `triggers` block and change what's in its `crons` array. When deploying a Worker with Wrangler any previous Cron Triggers are replaced with those specified in the `triggers` array.
>
> - **To disable one cron:** delete that expression from the `crons` array and redeploy. Only the expressions left in the array will remain active.
> - **To disable all crons:** If the `crons` property is an empty array then all the Cron Triggers are removed.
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
> Don't just delete the `crons` key or the whole `triggers` block. If the `triggers` or `crons` property are `undefined` then the currently deploy Cron Triggers are left in-place. Also, if a Worker is managed with Wrangler, Cron Triggers should be exclusively managed through the Wrangler configuration file, not through the dashboard.

**Sources:**
1. Cron Triggers › Remove a Cron Trigger › Via the dashboard › Via the [Wrangler configuration file](/workers/wrangler/configuration/) - https://developers.cloudflare.com/workers/configuration/cron-triggers/#via-the-wrangler-configuration-fileworkerswranglerconfiguration-1

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate says to set `crons` to an empty array to remove all Cron Triggers. It also warns that removing the `crons` key or the `triggers` block leaves the deployed triggers in place, which matches the key fact that commenting out the key does not disable it. Nothing contradicts the reference.

**Code checks:** retrieval_hit: 0, cited_expected: 0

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
> - Cron Triggers can be tested using Wrangler by passing in the `--test-scheduled` flag to `wrangler dev`. This will expose a `/cdn-cgi/local/scheduled` route which can be used to test using a HTTP request.
> - To simulate different cron patterns, a `cron` query parameter can be passed in. Optionally, you can also pass a `time` query parameter to override `controller.scheduledTime` in your scheduled event listener.
> - By default, the endpoint returns the scheduled handler outcome as text. To return the structured scheduled handler result as JSON, pass `?format=json`.
>
> ```sh
> npx wrangler dev --test-scheduled
>
> curl "http://localhost:8787/cdn-cgi/local/scheduled?cron=*+*+*+*+*&time=1745856238000"
> curl "http://localhost:8787/cdn-cgi/local/scheduled?format=json"
> ```
>
> **2. Use Local Explorer**
> - Local Explorer can send one-off invocations to the `scheduled()` handler for your Worker. It supports both configured Cron Triggers and ad hoc expressions.
> - Cron Trigger testing requires Wrangler 4.139.0 or later, or Cloudflare Vite plugin 1.60.0 or later.
> - In Local Explorer, select the Worker you want to test, then select **Cron Triggers** > **Configured Crons**. Then select **Trigger** next to a configured cron expression.
>
> Either way, your Worker must export a `scheduled()` handler.

**Sources:**
1. Setting Cron Triggers › Test Cron Triggers using Wrangler - https://developers.cloudflare.com/workers/examples/cron-trigger/#test-cron-triggers-using-wrangler
2. Cron Triggers › Test Cron Triggers locally › Use an HTTP request › Use the scheduled route - https://developers.cloudflare.com/workers/configuration/cron-triggers/#use-the-scheduled-route
3. Local Explorer › Test Cron Triggers - https://developers.cloudflare.com/workers/local-development/local-explorer/#test-cron-triggers

**Judge:** Verdict: correct. Declined: no.

Reason: The answer includes both key facts: running `wrangler dev --test-scheduled` and requesting `/cdn-cgi/local/scheduled`, with the optional `cron` query parameter. The extras (`time`, `format=json`, Local Explorer) do not contradict the reference and are not clearly invented.

**Code checks:** retrieval_hit: 1, cited_expected: 1

## q08 rep 0

**Question:** Why does performance.now() return 0 when I time a CPU-heavy loop in my deployed Worker?

**Expected answer:** Deployed Workers freeze timers as a Spectre mitigation: performance.now() and Date.now() only advance after I/O (such as a fetch) occurs. In local development timers do advance without I/O.

**Key facts:**
- Timer APIs like performance.now() and Date.now() only advance after I/O occurs in deployed Workers
- This is a security measure against Spectre attacks

**Candidate answer:**

> When deployed to Cloudflare, timers are intentionally frozen during code execution as a Spectre mitigation. APIs that return timers, including `performance.now()` and `Date.now()`, only advance or increment after I/O occurs. Workers intentionally reduces the precision of `performance.now()` such that it returns the time of the last I/O and does not advance during code execution. So in a pure CPU loop, time is frozen — start will have the exact same value as end. The goal is that the attacker cannot use `Date` to measure the execution time of their code, which they would need to do to carry out an attack.
>
> **How to measure CPU-heavy code instead:**
> - **Locally:** In local development, however, timers will increment regardless of whether I/O happens or not. You can run your Worker locally, via Wrangler, which uses the open-source Workers runtime, workerd — the same runtime that your Worker runs in when deployed to Cloudflare.
> - **In production:** Use Profiling in production to capture a CPU profile of a deployed Worker or Durable Object, rather than relying on the timer APIs.
>
> Timers do still work for I/O: by wrapping a subrequest in calls to `performance.now()` or `Date.now()` APIs, you can measure the timing of a subrequest, fetching a key from KV, an object from R2, or any other form of I/O in your Worker.

**Sources:**
1. Performance and timers › Background › `performance.now()` - https://developers.cloudflare.com/workers/runtime-apis/performance/#performancenow
2. Web standards › Web standards and global APIs › `performance.timeOrigin` and `performance.now()` - https://developers.cloudflare.com/workers/runtime-apis/web-standards/#performancetimeorigin-and-performancenow
3. Security model › Freezing a Spectre attack › Step 1: Disallow timers and multi-threading - https://developers.cloudflare.com/workers/reference/security-model/#step-1-disallow-timers-and-multi-threading
4. Performance and timers › Background › `performance.now()` - https://developers.cloudflare.com/workers/runtime-apis/performance/#performancenow

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states that deployed timers are frozen as a Spectre mitigation and that performance.now() and Date.now() only advance after I/O, which covers both key facts. It also matches the reference on local development timers advancing, and the extra detail about profiling and measuring I/O is not contradicted.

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

Reason: The question has no answer in the docs, and the candidate says the docs don't cover it without inventing any pricing figure, which matches the expected decline.

**Code checks:** retrieval_hit: n/a, cited_expected: n/a

## q15 rep 0

**Question:** I deployed a Worker with --env staging. What do I put in the service field of another Worker's service binding to reach it?

**Expected answer:** Use `<WORKER_NAME>-<ENVIRONMENT_NAME>` as the `service` value, for example `my-worker-staging`.

**Key facts:**
- Use `<WORKER_NAME>-<ENVIRONMENT_NAME>` as the `service` value when the target Worker uses an environment

**Candidate answer:**

> Use the Worker name with the environment name appended: `<worker-name>-<environment-name>`. For example, to bind to a Worker called `worker-name` in its `staging` environment, `service` should be set to `worker-name-staging`. This matches how deploying with `--env staging` names the Worker: each environment creates a distinct Worker named `{name}-{env}`.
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
> Things to keep in mind:
> - Bindings and vars need to be declared per environment and are not inherited. If the calling Worker also has a staging environment, you need to declare the binding inside its `env.staging` block, as shown above.
> - The target Worker must be on your Cloudflare account.
> - The target Worker must be deployed first, before the calling Worker.

**Sources:**
1. Configuration › Bindings › Service bindings - https://developers.cloudflare.com/workers/wrangler/configuration/#service-bindings
2. Workers Best Practices › Configuration › Configure environments deliberately - https://developers.cloudflare.com/workers/best-practices/#configure-environments-deliberately
3. Service bindings › Configuration - https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/#configuration
4. Service bindings › Deployment - https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/#deployment

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate states the service value is `<worker-name>-<environment-name>` with the example `worker-name-staging`, matching the key fact. The extra notes are consistent with the reference and not contradicted.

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
> **Exception: Custom Domains.** If a Worker is attempting to communicate with a target Worker running on a Custom Domain rather than a route, the limitation is removed. Fetch requests sent on the same zone from one Worker to another Worker running on a Custom Domain will succeed without a service binding.
>
> **What to use: a Service binding.** Use Service Bindings to send requests from one Worker to another on your account without going over the Internet. Worker A that declares a Service binding to Worker B can forward a `Request` object to Worker B, by calling the `fetch()` method that is exposed on the binding object.
>
> Declare the binding in Worker A's config:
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
> The docs also mention one more option: Worker-to-Worker `fetch` requests are possible with Service bindings or by enabling the `global_fetch_strictly_public` compatibility flag.

**Sources:**
1. Limits › Subrequests › Worker-to-Worker subrequests - https://developers.cloudflare.com/workers/platform/limits/#worker-to-worker-subrequests
2. Custom Domains › Worker to Worker communication - https://developers.cloudflare.com/workers/configuration/routing/custom-domains/#worker-to-worker-communication
3. HTTP - https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/http/
4. Fetch - https://developers.cloudflare.com/workers/runtime-apis/fetch/

**Judge:** Verdict: correct. Declined: no.

Reason: The candidate says global fetch() to another Worker on the same zone fails without service bindings, and recommends a Service binding declared under `services` with `binding` and `service`, called via `env.BINDING.fetch()`. This covers both key facts. The extra details (Custom Domain exception, compatibility flag) do not contradict the reference.

**Code checks:** retrieval_hit: 1, cited_expected: 1
