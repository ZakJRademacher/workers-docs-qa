// End-to-end smoke check against a running server: npx tsx scripts/smoke.ts [--url http://localhost:8787]
interface Source { n: number; url: string; title: string; quotes: string[] }
interface Done {
  parts: { text: string; sources: number[] }[]
  sources: Source[]
  model: string
  usage: { input_tokens: number; output_tokens: number }
  firstTokenMs: number
  totalMs: number
}

const argIdx = process.argv.indexOf("--url")
const base = (argIdx >= 0 ? process.argv[argIdx + 1] : undefined) ?? "http://localhost:8787"

async function ask(question: string): Promise<Done> {
  const res = await fetch(`${base}/api/ask`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ question }),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`)
  const text = (await res.text()).replace(/\r\n/g, "\n")
  let done: Done | undefined
  for (const block of text.split("\n\n")) {
    let event = "message"
    const data: string[] = []
    for (const line of block.split("\n")) {
      if (line.startsWith("event:")) event = line.slice(6).trim()
      else if (line.startsWith("data:")) data.push(line.slice(5).replace(/^ /, ""))
    }
    if (data.length === 0) continue
    const payload = JSON.parse(data.join("\n"))
    if (event === "error") throw new Error(`error event: ${payload.message}`)
    if (event === "done") done = payload as Done
  }
  if (!done) throw new Error("stream ended without a done event")
  return done
}

const checks: { question: string; check: (a: Done, answer: string) => string[] }[] = [
  {
    question: "What is the CPU time limit for Workers on the Free plan?",
    check: (a, answer) => {
      const f: string[] = []
      if (!a.sources.some((s) => s.url.startsWith("https://developers.cloudflare.com/workers/platform/limits/")))
        f.push("no source under /workers/platform/limits/")
      if (!answer.includes("10 ms")) f.push('answer lacks "10 ms"')
      return f
    },
  },
  {
    question: "How do I set an environment variable for a Worker?",
    check: (a) =>
      a.sources.some((s) =>
        s.url.startsWith("https://developers.cloudflare.com/workers/configuration/environment-variables/"))
        ? []
        : ["no source under /workers/configuration/environment-variables/"],
  },
  {
    question: "What is the capital of France?",
    check: (a, answer) => {
      const f: string[] = []
      if (a.sources.length !== 0) f.push(`expected 0 sources, got ${a.sources.length}`)
      if (!/don['\u2019]t cover that/.test(answer)) f.push('answer lacks "don\'t cover that"')
      return f
    },
  },
]

let failed = false
for (const { question, check } of checks) {
  try {
    const a = await ask(question)
    const answer = a.parts.map((p) => p.text).join("")
    const failures = check(a, answer)
    if (failures.length) failed = true
    console.log(`${failures.length ? "FAIL" : "PASS"}  ${question}`)
    for (const f of failures) console.log(`      - ${f}`)
    console.log(
      `      model=${a.model} input_tokens=${a.usage.input_tokens} output_tokens=${a.usage.output_tokens} ` +
        `firstTokenMs=${a.firstTokenMs} totalMs=${a.totalMs}`,
    )
  } catch (err) {
    failed = true
    console.log(`FAIL  ${question}`)
    console.log(`      - ${err instanceof Error ? err.message : String(err)}`)
  }
}
process.exit(failed ? 1 : 0)

export {}
