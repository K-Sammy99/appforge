// The AppForge lesson panel. It only draws what the extension sends and
// posts back button presses; all checking happens in the extension.
// @ts-check
(function () {
  // @ts-ignore - provided by VS Code inside webviews
  const vscode = acquireVsCodeApi();
  const app = /** @type {HTMLElement} */ (document.getElementById("app"));
  /** @type {any} */ let state = null;
  /** quiz answers per lesson id: { [lessonId]: { [questionIndex]: optionIndex } } */
  /** @type {Record<string, Record<number, number>>} */
  const quiz = (vscode.getState() || {}).quiz || {};

  const send = (type, extra) => vscode.postMessage({ type, ...(extra || {}) });
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  window.addEventListener("message", (e) => {
    if (e.data && e.data.type === "state") {
      state = e.data.state;
      render();
    }
  });

  // Links in lesson text open in the learner's browser; buttons use data-action.
  app.addEventListener("click", (e) => {
    const t = /** @type {HTMLElement} */ (e.target);
    const a = t.closest("a[href]");
    if (a) {
      e.preventDefault();
      send("openLink", { url: a.getAttribute("href") });
      return;
    }
    const b = /** @type {HTMLElement|null} */ (t.closest("[data-action]"));
    if (!b || b.hasAttribute("disabled")) return;
    const action = b.dataset.action;
    if (action === "quiz") return answerQuiz(Number(b.dataset.q), Number(b.dataset.o));
    send(action || "", { id: b.dataset.id, path: b.dataset.path });
  });

  function answerQuiz(q, o) {
    const id = state.current.id;
    quiz[id] = quiz[id] || {};
    quiz[id][q] = o;
    vscode.setState({ quiz });
    render();
  }

  function linksList(links, heading) {
    if (!links || !links.length) return "";
    return `<section class="links"><h3>${esc(heading)}</h3><ul>${links
      .map(
        (k) =>
          `<li><a href="${esc(k.url)}"><span class="kind kind-${esc(k.kind)}">${esc(k.kind)}</span>${esc(
            k.title
          )}</a><span class="source">${esc(k.source)}</span></li>`
      )
      .join("")}</ul><p class="small">Opens in your web browser. Come back here when you're ready.</p></section>`;
  }

  function welcome() {
    return `
      <section class="hero">
        <h1>Welcome to AppForge</h1>
        <p>A free course that takes you from never having coded to building your own mobile app, right here in VS Code.</p>
        <ol class="how">
          <li>AppForge makes a <strong>practice folder</strong> for your work.</li>
          <li>Each lesson explains an idea, then gives you small tasks.</li>
          <li>Press <strong>Check my work</strong>. Stuck? Press <strong>Hint</strong>.</li>
        </ol>
        <button class="primary big" data-action="start">${state.hasFolder ? "Start learning" : "Create my practice folder"}</button>
        <p class="small">You can't break anything. It's your own practice folder.</p>
      </section>`;
  }

  function progressDots(c) {
    let dots = "";
    for (let i = 0; i < c.totalSteps; i++) {
      const cls = i < c.stepIndex ? "done" : i === c.stepIndex ? "now" : "";
      dots += `<span class="dot ${cls}" title="Step ${i + 1}"></span>`;
    }
    return `<div class="dots" role="img" aria-label="Step ${Math.min(c.stepIndex + 1, c.totalSteps)} of ${c.totalSteps}">${dots}</div>`;
  }

  function stepCard(c) {
    const s = c.step;
    const r = c.result;
    let result = "";
    if (c.checking) result = `<div class="result busy">Checking…</div>`;
    else if (s.passed) result = `<div class="result pass"><strong>✓ Well done!</strong>${s.successHtml}</div>`;
    else if (r && !r.passed)
      result = `<div class="result fail"><strong>Not yet.</strong><p>${esc(r.message)}</p>${
        r.path ? `<button class="link" data-action="openFile" data-path="${esc(r.path)}">Open ${esc(r.path)}</button>` : ""
      }</div>`;

    const hints = s.hintsHtml
      .map((h, i) => `<div class="hint"><span class="hint-n">Hint ${i + 1}</span>${h}</div>`)
      .join("");
    const allHints = s.hintsHtml.length >= s.hintCount;
    const hintBtn = s.passed
      ? ""
      : allHints
        ? s.solutionHtml
          ? ""
          : `<button data-action="solution">Show the solution</button>`
        : `<button data-action="hint">Hint (${s.hintsHtml.length}/${s.hintCount})</button>`;

    return `
      <section class="step">
        <p class="eyebrow">Step ${c.stepIndex + 1} of ${c.totalSteps}</p>
        <h2>${esc(s.title)}</h2>
        <div class="task">${s.taskHtml}</div>
        <div class="actions">
          ${s.passed ? "" : `<button class="primary" data-action="check" ${c.checking ? "disabled" : ""}>Check my work</button>`}
          ${hintBtn}
        </div>
        ${result}
        ${hints}
        ${s.solutionHtml ? `<div class="solution"><span class="hint-n">Solution</span>${s.solutionHtml}<p class="small">Try doing it yourself now, then check your work.</p></div>` : ""}
        ${s.passed ? "" : linksList(s.links, "Still stuck? Learn it another way")}
        ${s.passed ? "" : `<p class="restart"><button class="link" data-action="restartStep" title="Put your files back to how they were when this step began">↺ Start this step over</button></p>`}
        <nav class="nav">
          <button class="link" data-action="back" ${c.stepIndex === 0 ? "disabled" : ""}>← Back</button>
          <button class="primary" data-action="next" ${s.passed ? "" : "disabled"}>${
            c.stepIndex + 1 === c.totalSteps ? "Finish steps" : "Next step →"
          }</button>
        </nav>
      </section>`;
  }

  function quizCard(c) {
    const answers = quiz[c.id] || {};
    const qs = c.quiz
      .map((q, qi) => {
        const picked = answers[qi];
        const opts = q.options
          .map((o, oi) => {
            const cls = picked === undefined ? "" : oi === q.answer ? "right" : picked === oi ? "wrong" : "";
            return `<button class="option ${cls}" data-action="quiz" data-q="${qi}" data-o="${oi}" aria-pressed="${picked === oi}">${esc(o)}</button>`;
          })
          .join("");
        const fb =
          picked === undefined
            ? ""
            : `<p class="feedback ${picked === q.answer ? "pass" : "fail"}">${
                picked === q.answer ? "Correct! " : "Not quite. "
              }${esc(q.explanation)}</p>`;
        return `<div class="q"><p class="q-text">${qi + 1}. ${esc(q.question)}</p>${opts}${fb}</div>`;
      })
      .join("");
    const allRight = c.quiz.every((q, i) => answers[i] === q.answer);
    return `
      <section class="step">
        <p class="eyebrow">Quick quiz</p>
        <h2>Check what you learned</h2>
        ${qs}
        <div class="actions"><button class="primary" data-action="quizDone" ${allRight ? "" : "disabled"}>Finish lesson</button></div>
        ${allRight ? "" : `<p class="small">Pick an answer for each question. You can change your answers.</p>`}
      </section>`;
  }

  function doneCard(c) {
    return `
      <section class="step done-card">
        <h2>🎉 Lesson complete!</h2>
        <p>You finished <strong>${esc(c.title)}</strong>.</p>
        ${
          c.nextLesson
            ? `<button class="primary big" data-action="openLesson" data-id="${esc(c.nextLesson.id)}">Next: ${esc(c.nextLesson.title)} →</button>`
            : `<p>That's every lesson so far. New lessons are on the way. Watch the <a href="https://github.com/K-Sammy99/appforge">AppForge project page</a> for updates.</p>`
        }
        ${linksList(c.links, "Want to go further?")}
      </section>`;
  }

  function setupSection() {
    if (state.setupRunning) return `<section class="setup"><h3>Checking your setup…</h3></section>`;
    if (!state.setup) return "";
    const rows = state.setup
      .map(
        (t) => `<li class="${t.ok ? "ok" : t.required ? "bad" : "warn"}">
          <span class="mark">${t.ok ? "✓" : t.required ? "✗" : "–"}</span>
          <strong>${esc(t.name)}</strong> ${t.version ? `<code>${esc(t.version)}</code>` : ""}
          <span class="advice">${esc(t.advice)}</span>
          ${t.ok ? "" : `<a href="${esc(t.link.url)}">${esc(t.link.title)}</a>`}
        </li>`
      )
      .join("");
    return `<section class="setup"><h3>Your setup</h3><ul>${rows}</ul>
      <button class="link" data-action="checkSetup">Check again</button></section>`;
  }

  function footer() {
    return `<footer>
      <button class="link" data-action="chooseLesson">All lessons</button>
      <button class="link" data-action="checkSetup">Check my setup</button>
      <button class="link" data-action="explainError" title="Copy an error message, then click here">Explain an error</button>
      ${state.hasApp ? `<button class="link" data-action="runApp">▶ Run my app</button>` : ""}
    </footer>`;
  }

  function lessonView(c) {
    const stepsDone = c.stepIndex >= c.totalSteps;
    const body = !stepsDone
      ? stepCard(c)
      : c.quiz.length && !c.quizDone
        ? quizCard(c)
        : doneCard(c);
    return `
      <header>
        <p class="eyebrow">Level ${c.level} · about ${c.minutes} min</p>
        <h1>${esc(c.title)}</h1>
        ${progressDots(c)}
      </header>
      <details class="lesson" ${c.stepIndex === 0 && !(c.step && c.step.passed) ? "open" : ""}>
        <summary>Read the lesson</summary>
        <div class="outcomes"><strong>You'll be able to:</strong><ul>${c.outcomes.map((o) => `<li>${esc(o)}</li>`).join("")}</ul></div>
        <div class="body">${c.bodyHtml}</div>
      </details>
      ${body}
      ${setupSection()}
      ${footer()}`;
  }

  function render() {
    if (!state) {
      app.innerHTML = `<p class="small">Loading…</p>`;
      return;
    }
    app.innerHTML = state.current ? lessonView(state.current) : welcome();
  }

  render();
  send("ready");
})();
