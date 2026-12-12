import { renderMarkdown, titleNodes, toDom, withMarkers, clipQuote, cleanQuote, makeScrollable } from "/markdown.js";
import { mountEvalSections } from "/eval-section.js";

const form = document.getElementById("form");
const input = document.getElementById("question");
const button = document.getElementById("ask");
const exampleButtons = [...document.querySelectorAll("button[data-example]")];
const errorBox = document.getElementById("error");
const result = document.getElementById("result");
const answerEl = document.getElementById("answer");
const metaEl = document.getElementById("meta");
const sourcesEl = document.getElementById("sources");
const statusEl = document.getElementById("status");
const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let requestId = 0;

function scrollTo(el) {
  el.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "start" });
}

function showError(message) {
  errorBox.textContent = message;
  errorBox.hidden = false;
  result.removeAttribute("aria-busy");
  statusEl.textContent = message;
  scrollTo(errorBox);
}

function parseEvent(block) {
  let event = "message";
  const data = [];
  for (const line of block.split("\n")) {
    if (line.startsWith("event:")) event = line.slice(6).trim();
    else if (line.startsWith("data:")) data.push(line.slice(5).replace(/^ /, ""));
  }
  if (data.length === 0) return null;
  try {
    return { event, data: JSON.parse(data.join("\n")) };
  } catch {
    return null;
  }
}

function safeUrl(url) {
  try {
    const u = new URL(url);
    return u.protocol === "http:" || u.protocol === "https:" ? u.href : null;
  } catch {
    return null;
  }
}

function setAnswer(nodesFn, fallbackText) {
  try {
    answerEl.replaceChildren(toDom(nodesFn(), document));
    makeScrollable(answerEl);
  } catch {
    answerEl.textContent = fallbackText;
  }
}

function renderSources(sources) {
  sourcesEl.replaceChildren();
  sourcesEl.hidden = sources.length === 0;
  for (const s of sources) {
    const li = document.createElement("li");
    const href = safeUrl(s.url);
    const title = href ? document.createElement("a") : document.createElement("span");
    if (href) {
      title.href = href;
      title.target = "_blank";
      title.rel = "noopener noreferrer";
    }
    title.append(toDom(titleNodes(s.title), document));
    li.append(title);
    if (s.quotes && s.quotes.length > 0) {
      const clip = clipQuote(cleanQuote(String(s.quotes[0])));
      const q = document.createElement("div");
      q.className = "quote";
      try {
        q.append(toDom(renderMarkdown(clip.text), document));
      } catch {
        q.textContent = clip.text;
      }
      makeScrollable(q);
      li.append(q);
      if (clip.clipped && href) {
        const more = document.createElement("a");
        more.className = "full";
        more.href = href;
        more.target = "_blank";
        more.rel = "noopener noreferrer";
        more.textContent = "Read the full passage";
        li.append(more);
      }
    }
    sourcesEl.append(li);
  }
}

function seconds(ms) {
  return (ms / 1000).toFixed(1) + " s";
}

function renderDone(answer) {
  const plain = answer.parts.map((p) => p.text).join("");
  setAnswer(() => renderMarkdown(withMarkers(answer.parts), { sources: answer.sources }), plain);
  renderSources(answer.sources);
  metaEl.textContent =
    answer.model + " \u00b7 first words " + seconds(answer.firstTokenMs) + " \u00b7 done " + seconds(answer.totalMs);
}

async function ask(question) {
  const myId = ++requestId;
  let scrolled = false;
  const reveal = () => {
    if (!scrolled) {
      scrolled = true;
      scrollTo(result);
    }
  };
  errorBox.hidden = true;
  statusEl.textContent = "";
  result.hidden = false;
  result.setAttribute("aria-busy", "true");
  answerEl.textContent = "";
  sourcesEl.replaceChildren();
  metaEl.textContent = "";
  let streamed = "";
  let finished = false;
  let frame = 0;
  const paint = () => {
    frame = 0;
    if (myId !== requestId) return;
    setAnswer(() => renderMarkdown(streamed), streamed);
  };

  const handle = (ev) => {
    if (ev.event === "delta") {
      streamed += ev.data.text;
      reveal();
      if (!frame) frame = requestAnimationFrame(paint);
    } else if (ev.event === "done") {
      finished = true;
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      renderDone(ev.data);
      reveal();
      result.removeAttribute("aria-busy");
      const n = ev.data.sources.length;
      statusEl.textContent = "Answer ready, " + n + (n === 1 ? " source" : " sources");
    } else if (ev.event === "error") {
      finished = true;
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      result.hidden = true;
      showError(ev.data.message);
    }
  };

  const response = await fetch("/api/ask", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ question }),
  });
  if (!response.ok) {
    let message = "Something went wrong. Please try again.";
    try { message = (await response.json()).error || message; } catch { /* keep default */ }
    result.hidden = true;
    showError(message);
    return;
  }

  try {
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    for (;;) {
      const { done, value } = await reader.read();
      buffer += decoder.decode(value || new Uint8Array(), { stream: !done });
      buffer = buffer.replace(/\r\n/g, "\n");
      let i;
      while ((i = buffer.indexOf("\n\n")) !== -1) {
        const ev = parseEvent(buffer.slice(0, i));
        buffer = buffer.slice(i + 2);
        if (ev) handle(ev);
      }
      if (done) break;
    }
    if (!finished) {
      if (frame) cancelAnimationFrame(frame);
      result.hidden = true;
      showError("The answer stopped early. Please try again.");
    }
  } finally {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    result.removeAttribute("aria-busy");
  }
}

function setBusy(busy) {
  button.disabled = busy;
  for (const b of exampleButtons) b.disabled = busy;
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (button.disabled) return;
  const question = input.value.trim();
  if (!question) return;
  setBusy(true);
  try {
    await ask(question);
  } catch {
    result.hidden = true;
    showError("Could not reach the server. Please try again.");
  } finally {
    setBusy(false);
  }
});

for (const b of exampleButtons) {
  b.addEventListener("click", () => {
    input.value = b.textContent.trim();
    if (form.requestSubmit) form.requestSubmit();
    else form.dispatchEvent(new Event("submit", { cancelable: true }));
  });
}

mountEvalSections(document);
