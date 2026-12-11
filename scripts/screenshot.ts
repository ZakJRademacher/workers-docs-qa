// Takes a full-page screenshot of the app after it answers one question (costs about $0.001 per run).
//   npx tsx scripts/screenshot.ts --url http://localhost:8787 --question "<text>" --out docs/images/screenshot.png [--width 1280]
// Launches headless Edge (EDGE_PATH overrides the default location) with a throwaway profile, drives it over the
// DevTools protocol with Node's built-in WebSocket, and closes it afterwards.
import { spawn } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : undefined;
}

const url = arg("url");
const question = arg("question");
const out = arg("out");
const width = Number(arg("width") ?? "1280");
if (!url || !question || !out || !Number.isInteger(width) || width < 200) {
  console.error('usage: npx tsx scripts/screenshot.ts --url <url> --question "<text>" --out <file.png> [--width 1280]');
  process.exit(2);
}
if (typeof WebSocket === "undefined") {
  console.error("This script needs Node 22 or newer (built-in WebSocket).");
  process.exit(2);
}
const edge = process.env.EDGE_PATH ?? "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
if (!existsSync(edge)) {
  console.error(`Edge not found at ${edge}. Set EDGE_PATH.`);
  process.exit(2);
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const profile = mkdtempSync(join(tmpdir(), "shot-edge-"));
const child = spawn(
  edge,
  ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "--disable-gpu", "about:blank"],
  { stdio: "ignore" },
);

let ws: WebSocket | undefined;
let code = 0;
try {
  // Edge writes the chosen port to DevToolsActivePort in the profile folder.
  const portFile = join(profile, "DevToolsActivePort");
  let port = "";
  for (let i = 0; i < 100 && !port; i++) {
    await sleep(100);
    if (existsSync(portFile)) port = readFileSync(portFile, "utf8").split("\n")[0].trim();
  }
  if (!port) throw new Error("Edge did not report a debugging port in 10 s");

  const targets = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()) as { type: string; webSocketDebuggerUrl: string }[];
  const page = targets.find((t) => t.type === "page");
  if (!page) throw new Error("no page target found");

  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise<void>((res, rej) => {
    ws!.onopen = () => res();
    ws!.onerror = () => rej(new Error("could not connect to Edge DevTools"));
  });
  let id = 0;
  const pending = new Map<number, { res: (v: any) => void; rej: (e: Error) => void }>();
  ws.onmessage = (ev) => {
    const msg = JSON.parse(String(ev.data));
    const p = msg.id !== undefined ? pending.get(msg.id) : undefined;
    if (!p) return;
    pending.delete(msg.id);
    if (msg.error) p.rej(new Error(`${msg.error.message}`));
    else p.res(msg.result);
  };
  const send = (method: string, params: object = {}) =>
    new Promise<any>((res, rej) => {
      const n = ++id;
      pending.set(n, { res, rej });
      ws!.send(JSON.stringify({ id: n, method, params }));
    });
  const evaluate = async (expression: string) => {
    const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(`page script failed: ${r.exceptionDetails.text}`);
    return r.result.value;
  };
  const waitFor = async (expression: string, label: string, ms: number) => {
    const end = Date.now() + ms;
    while (Date.now() < end) {
      if (await evaluate(expression)) return;
      await sleep(250);
    }
    throw new Error(`timed out after ${ms / 1000} s waiting for ${label}`);
  };

  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", { width, height: 900, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url });
  await waitFor(`document.readyState === "complete" && !!document.querySelector("#question")`, "the page to load", 15000);

  await evaluate(`(() => {
    const q = document.querySelector("#question");
    q.focus();
    q.value = ${JSON.stringify(question)};
    q.dispatchEvent(new Event("input", { bubbles: true }));
    document.querySelector("#ask").click();
  })()`);
  await waitFor(`document.querySelector("#sources")?.children.length > 0`, "sources", 60000);
  await waitFor(`document.querySelector("#tradeoffs")?.children.length > 0`, "the eval section", 15000);
  await waitFor(`!document.querySelector("#ask")?.disabled`, "the answer to finish", 60000);
  await evaluate(`document.fonts.ready.then(() => true)`);
  await sleep(500);

  const metrics = await send("Page.getLayoutMetrics");
  const height = Math.ceil(metrics.cssContentSize?.height ?? metrics.contentSize.height);
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });
  await sleep(300);
  const shot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true });
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, Buffer.from(shot.data, "base64"));
  console.log(`wrote ${out} (${width} x ${height})`);
} catch (err) {
  console.error(`screenshot failed: ${err instanceof Error ? err.message : String(err)}`);
  code = 1;
} finally {
  ws?.close();
  child.kill();
  await sleep(1000);
  try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch { /* temp folder, harmless */ }
}
process.exit(code);
