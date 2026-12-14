// "How well does it work?" and "Choices and trade-offs". Every number comes
// from /eval-data.json; nothing measured is typed here. Built as Node trees
// and mounted with toDom, never as HTML.
import { toDom } from "./markdown.js";

// Used only when the data cannot be loaded.
const FALLBACK_URL = "https://github.com/ZakJRademacher/workers-docs-qa/blob/main/evals/results/PHASE5A.md";

/** @typedef {import("./markdown.js").MdNode} Node */

/** @param {number} x */
export const pct = (x) => Math.round(x * 100) + "%";

/** Position on a 50-100% axis, 0-100, clamped. @param {number} x */
export const chartPos = (x) => Math.min(100, Math.max(0, (x - 0.5) * 200));

const range = (/** @type {{value:number,low:number,high:number}} */ i) =>
  `${pct(i.value)} (${Math.round(i.low * 100)}–${pct(i.high)})`;
const el = (/** @type {string} */ tag, /** @type {Node[]} */ children, /** @type {Record<string,string>} */ attrs) =>
  attrs ? { tag, attrs, children } : { tag, children };
/** Split text on backtick pairs into text and code nodes; unpaired backticks stay literal. @param {string} s @returns {Node[]} */
export function codeSpans(s) {
  /** @type {Node[]} */
  const out = [];
  let last = 0;
  for (const m of s.matchAll(/`([^`\n]+)`/g)) {
    if (m.index > last) out.push(s.slice(last, m.index));
    out.push(el("code", [m[1]]));
    last = m.index + m[0].length;
  }
  if (last < s.length) out.push(s.slice(last));
  return out;
}
const link = (/** @type {string} */ href, /** @type {string} */ label) =>
  el("a", [label], { href, target: "_blank", rel: "noopener noreferrer" });

/** @param {{label: string, strict: {value:number,low:number,high:number}}} g */
function chartRow(g) {
  const { label, strict } = g;
  return el(
    "div",
    [
      el("span", [label], { class: "chart-label" }),
      el("span", [el("span", [], { class: "chart-interval" }), el("span", [], { class: "chart-dot" })], {
        class: "chart-track",
      }),
      el("span", [range(strict)], { class: "chart-text" }),
      el(
        "span",
        [`${label}: ${pct(strict.value)}, likely between ${pct(strict.low)} and ${pct(strict.high)}`],
        { class: "visually-hidden" },
      ),
    ],
    {
      class: "chart-row",
      "data-lo": String(chartPos(strict.low)),
      "data-hi": String(chartPos(strict.high)),
      "data-v": String(chartPos(strict.value)),
    },
  );
}

/** @param {any} d PageData (see evals/page-data-lib.ts) */
export function buildEvalNodes(d) {
  const g2 = d.headline.graders[1] ?? d.headline.graders[0];
  const f = d.figures;
  const m = d.models;
  const cell = (/** @type {string | Node[]} */ t) => el("td", typeof t === "string" ? [t] : t);
  const how = [
    el("p", [
      `On ${d.questions} test questions, each asked ${d.repeats} times, ${pct(g2.strict.value)} of answers were fully correct. With ${d.questions * d.repeats} answers that figure is fuzzy, so here it is with its likely range under two different graders. Scored on the docs as of ${d.docsDate}.`,
    ]),
    el(
      "div",
      [
        ...d.headline.graders.map(chartRow),
        el("div", [el("span", ["50%"]), el("span", ["75%"]), el("span", ["100%"])], { class: "chart-axis" }),
      ],
      { class: "chart" },
    ),
    el(
      "ul",
      [
        el("li", [`${pct(f.supported)} of ${f.citedParts} citations say what the answer claims`]),
        el("li", [`$${f.answerCostUsd.toFixed(4)} and ${f.latencyP50S.toFixed(1)} s per answer`]),
        el("li", [
          f.declinedOk === 1 ? "Every off-topic question declined" : `${pct(f.declinedOk)} of off-topic questions declined`,
        ]),
      ],
      { class: "figures" },
    ),
    el("p", [
      `Haiku and Opus score level within noise: ${range(m.haiku.strict)} vs ${range(m.opus.strict)} fully correct on the same settings.`,
    ]),
    el("h3", ["What was changed"]),
    el(
      "div",
      [
        el("table", [
          el("thead", [el("tr", ["Change", "Why", "Measured", "Before", "After", "Kept"].map((h) => el("th", [h])))]),
          el(
            "tbody",
            d.changes.map((/** @type {any} */ c) =>
              el("tr", [
                cell(codeSpans(c.change)),
                cell(codeSpans(c.why)),
                cell(c.metricLabel),
                cell(c.before === null ? "–" : pct(c.before)),
                cell(pct(c.after)),
                cell(c.kept ? "Yes" : "No"),
              ]),
            ),
          ),
        ]),
      ],
      { class: "table-wrap" },
    ),
    el("h3", ["Still failing"]),
    el("ul", [
      ...d.failures.map((/** @type {any} */ x) => el("li", [`${x.id}: `, ...codeSpans(x.text)])),
      el("li", codeSpans(d.graderFlaw.text)),
    ]),
    el("p", [
      `Attack questions (prompt injection, made-up features, junk input): ${pct(d.attacks.before)} before the last prompt fix, ${pct(d.attacks.after)} after, on ${d.attacks.scoredCases} scored cases. A spot check, not proof of safety.`,
    ]),
    el("p", [
      "Full write-ups: ",
      link(d.links.phase3, "Phase 3"),
      ", ",
      link(d.links.phase5a, "Phase 5a"),
      ", ",
      link(d.links.results, "raw results"),
      ".",
    ]),
  ];
  const tradeoffs = [
    el("dl", d.tradeoffs.flatMap((/** @type {any} */ t) => [el("dt", codeSpans(t.title)), el("dd", codeSpans(t.text))])),
  ];
  return { how, tradeoffs };
}

/**
 * @param {Document} doc
 * @param {typeof fetch} [fetchImpl]
 */
export async function mountEvalSections(doc, fetchImpl = fetch) {
  const how = doc.getElementById("how");
  const tradeoffs = doc.getElementById("tradeoffs");
  try {
    const res = await fetchImpl("/eval-data.json");
    if (!res.ok) throw new Error("status " + res.status);
    const nodes = buildEvalNodes(await res.json());
    const howFrag = toDom(nodes.how, doc);
    const tradeFrag = toDom(nodes.tradeoffs, doc);
    // Positions are read back from the data-* attributes and set as CSS variables.
    for (const row of howFrag.querySelectorAll(".chart-row")) {
      const r = /** @type {HTMLElement} */ (row);
      r.style.setProperty("--lo", r.getAttribute("data-lo") + "%");
      r.style.setProperty("--hi", r.getAttribute("data-hi") + "%");
      r.style.setProperty("--v", r.getAttribute("data-v") + "%");
    }
    const wrap = howFrag.querySelector(".table-wrap");
    if (wrap) {
      wrap.setAttribute("tabindex", "0");
      wrap.setAttribute("role", "region");
      wrap.setAttribute("aria-label", "What was changed");
    }
    how?.appendChild(howFrag);
    tradeoffs?.appendChild(tradeFrag);
  } catch {
    // Remove anything mounted so far (keep the h2), then show the fallback.
    for (const c of Array.from(how?.children ?? [])) if (c.tagName !== "H2") c.remove();
    how?.appendChild(
      toDom(
        [el("p", ["The test results didn't load. They're in the repository's ", link(FALLBACK_URL, "write-up"), "."])],
        doc,
      ),
    );
  }
}
