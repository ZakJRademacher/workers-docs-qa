const form = document.getElementById("form");
const input = document.getElementById("question");
const button = document.getElementById("ask");
const errorBox = document.getElementById("error");
const result = document.getElementById("result");
const answerEl = document.getElementById("answer");
const metaEl = document.getElementById("meta");
const sourcesEl = document.getElementById("sources");

function showError(message) {
  errorBox.textContent = message;
  errorBox.hidden = false;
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

function renderDone(answer) {
  answerEl.replaceChildren();
  for (const part of answer.parts) {
    answerEl.append(document.createTextNode(part.text));
    for (const n of part.sources) {
      const source = answer.sources[n - 1];
      if (!source) continue;
      const sup = document.createElement("sup");
      const a = document.createElement("a");
      a.href = source.url;
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = "[" + n + "]";
      sup.append(a);
      answerEl.append(sup);
    }
  }

  sourcesEl.replaceChildren();
  if (answer.sources.length === 0) {
    const p = document.createElement("p");
    p.textContent = "No sources cited.";
    sourcesEl.append(p);
  } else {
    const ol = document.createElement("ol");
    for (const s of answer.sources) {
      const li = document.createElement("li");
      li.className = "source";
      const a = document.createElement("a");
      a.href = s.url;
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = s.title;
      li.append(a);
      if (s.quotes && s.quotes.length > 0) {
        const q = document.createElement("blockquote");
        q.textContent = s.quotes[0];
        li.append(q);
      }
      ol.append(li);
    }
    sourcesEl.append(ol);
  }

  const u = answer.usage;
  metaEl.textContent =
    answer.model + " · " + u.input_tokens + " in / " + u.output_tokens + " out tokens · first token " +
    answer.firstTokenMs + " ms · total " + answer.totalMs + " ms";
}

async function ask(question) {
  errorBox.hidden = true;
  result.hidden = false;
  answerEl.textContent = "";
  sourcesEl.replaceChildren();
  metaEl.textContent = "";
  let streamed = "";
  let finished = false;

  const handle = (ev) => {
    if (ev.event === "delta") {
      streamed += ev.data.text;
      answerEl.textContent = streamed;
    } else if (ev.event === "done") {
      finished = true;
      renderDone(ev.data);
    } else if (ev.event === "error") {
      finished = true;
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
    result.hidden = true;
    showError("The answer stopped early. Please try again.");
  }
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const question = input.value.trim();
  if (!question) return;
  button.disabled = true;
  try {
    await ask(question);
  } catch {
    result.hidden = true;
    showError("Could not reach the server. Please try again.");
  } finally {
    button.disabled = false;
  }
});
