// The AppForge practice app: edit the lesson's files, check each step with the
// same checks VS Code uses, run Level 1 programs, and preview apps with Snack.
// Everything is saved in this browser only (localStorage). Nothing is uploaded,
// except the app's code when the learner presses "Run my app" (it goes to Expo Snack).
import { EditorView, basicSetup } from "codemirror";
import { EditorState, type Extension } from "@codemirror/state";
import { javascript } from "@codemirror/lang-javascript";
import { json } from "@codemirror/lang-json";
import { markdown } from "@codemirror/lang-markdown";
import { sql } from "@codemirror/lang-sql";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { tags as t } from "@lezer/highlight";
import { runCheck, explainError, type RunResult } from "@appforge/checker/core";
import { needsNode, sandboxFolder } from "@appforge/checker/folder";
import type { Check } from "@appforge/lesson-schema";
import { snackApp } from "./snack";
import type { Preview } from "./preview";

type Files = Record<string, string>;
interface StepData {
  id: string;
  title: string;
  mode: "browser" | "terminal" | "node";
  check: Check;
  focus?: string;
  html: { task: string; hints: string[]; solution: string; success: string };
}
interface LessonData {
  id: string;
  level: number;
  title: string;
  lessonUrl: string;
  files: Files;
  apps: { dir: string; router: boolean }[];
  steps: StepData[];
  prev?: { id: string; title: string };
  next?: { id: string; title: string };
}
interface Saved {
  files: Files;
  folders: string[];
  step: number;
  hints: Record<string, number>;
  passed: string[];
  active?: string;
}

const STORE = "appforge-practice-v1:";
const PROGRESS = "appforge-progress-v1"; // shared with the lesson pages' step ticks
const RUN_LIMIT_MS = 10_000;

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T | null;
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function readJson<T>(key: string): T | undefined {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : undefined;
  } catch {
    return undefined;
  }
}
function writeJson(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function tickProgress(lesson: string, step: string) {
  const p = readJson<Record<string, Record<string, boolean>>>(PROGRESS) ?? {};
  p[lesson] = p[lesson] ?? {};
  p[lesson][step] = true;
  writeJson(PROGRESS, p);
}

// Code colours with enough contrast on white (at least 4.5 to 1).
const readableColours = syntaxHighlighting(
  HighlightStyle.define([
    { tag: [t.keyword, t.controlKeyword, t.moduleKeyword, t.operatorKeyword], color: "#7b1fa2" },
    { tag: [t.string, t.special(t.string), t.regexp], color: "#1b6e2a" },
    { tag: [t.number, t.bool, t.null, t.atom], color: "#0b5cad" },
    { tag: [t.comment, t.lineComment, t.blockComment], color: "#5b6470", fontStyle: "italic" },
    { tag: [t.function(t.variableName), t.function(t.propertyName)], color: "#8a4500" },
    { tag: [t.typeName, t.className, t.tagName], color: "#0b5cad" },
    { tag: [t.propertyName, t.attributeName], color: "#7a3e00" },
    { tag: [t.heading, t.strong], fontWeight: "bold" },
    { tag: t.emphasis, fontStyle: "italic" },
    { tag: t.link, color: "#1f5fd6", textDecoration: "underline" },
    { tag: t.invalid, color: "#b3261e" },
  ])
);

function languageFor(path: string): Extension {
  if (/\.(tsx?|jsx?|mjs|cjs)$/.test(path)) return javascript({ typescript: /\.tsx?$/.test(path), jsx: /x$/.test(path) });
  if (/\.json$/.test(path)) return json();
  if (/\.md$/.test(path)) return markdown();
  if (/\.sql$/.test(path)) return sql();
  return [];
}

// ---------- running programs in a worker, with a time limit ----------

let worker: Worker | undefined;
function newWorker() {
  worker?.terminate();
  worker = new Worker(new URL("./run-worker.ts", import.meta.url), { type: "module" });
  return worker;
}
function runProgram(path: string, source: string): Promise<RunResult> {
  const w = worker ?? newWorker();
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      newWorker(); // stop the runaway program
      resolve({ code: 1, stdout: "", stderr: "", timedOut: true });
    }, RUN_LIMIT_MS);
    w.onmessage = (e: MessageEvent<RunResult>) => {
      clearTimeout(timer);
      resolve(e.data);
    };
    w.onerror = (e) => {
      clearTimeout(timer);
      e.preventDefault();
      newWorker();
      resolve({ code: 1, stdout: "", stderr: String(e.message || "The program couldn't start."), timedOut: false });
    };
    w.postMessage({ path, source });
  });
}

// ---------- the app ----------

export function start() {
  const dataEl = $("pa-data");
  if (!dataEl) return;
  const lesson = JSON.parse(dataEl.textContent ?? "{}") as LessonData;
  const key = STORE + lesson.id;
  const fresh = (): Saved => ({ files: { ...lesson.files }, folders: [], step: firstOpenStep(), hints: {}, passed: [] });
  function firstOpenStep() {
    return 0;
  }
  let state: Saved = readJson<Saved>(key) ?? fresh();
  state.files = state.files ?? { ...lesson.files };
  state.folders = state.folders ?? [];
  state.hints = state.hints ?? {};
  state.passed = state.passed ?? [];
  state.step = Math.min(Math.max(0, state.step ?? 0), lesson.steps.length - 1);

  let saveTimer: number | undefined;
  const savedEl = $("pa-saved");
  function save(now = false) {
    window.clearTimeout(saveTimer);
    const doSave = () => {
      const ok = writeJson(key, state);
      if (savedEl) savedEl.textContent = ok ? "Saved in this browser" : "Couldn't save (private browsing?)";
    };
    if (now) doSave();
    else saveTimer = window.setTimeout(doSave, 400);
  }

  // ----- files and editor -----
  const tree = $("pa-tree")!;
  const editorHost = $("pa-editor")!;
  const fileNameEl = $("pa-filename")!;
  const runBtn = $<HTMLButtonElement>("pa-run")!;
  let active: string | undefined;
  const view = new EditorView({ parent: editorHost, state: EditorState.create({ doc: "" }) });

  function editorState(path: string, doc: string) {
    return EditorState.create({
      doc,
      extensions: [
        basicSetup,
        readableColours,
        languageFor(path),
        EditorView.lineWrapping,
        EditorView.contentAttributes.of({ "aria-label": `Editor for ${path}` }),
        EditorView.updateListener.of((u) => {
          if (u.docChanged && active === path) {
            state.files[path] = u.state.doc.toString();
            if (savedEl) savedEl.textContent = "Saving…";
            save();
          }
        }),
      ],
    });
  }

  function allFolders(): string[] {
    const set = new Set(state.folders);
    for (const p of Object.keys(state.files)) {
      const parts = p.split("/");
      for (let i = 1; i < parts.length; i++) set.add(parts.slice(0, i).join("/"));
    }
    return [...set].sort();
  }

  function renderTree() {
    const entries = [...allFolders().map((p) => ({ p, dir: true })), ...Object.keys(state.files).map((p) => ({ p, dir: false }))];
    entries.sort((a, b) => {
      const ap = a.p.split("/");
      const bp = b.p.split("/");
      for (let i = 0; i < Math.min(ap.length, bp.length); i++) {
        if (ap[i] !== bp[i]) {
          const aDir = a.dir || i < ap.length - 1;
          const bDir = b.dir || i < bp.length - 1;
          if (aDir !== bDir) return aDir ? -1 : 1;
          return ap[i].localeCompare(bp[i]);
        }
      }
      return ap.length - bp.length;
    });
    tree.innerHTML = "";
    if (!entries.length) {
      const li = document.createElement("li");
      li.className = "pa-tree-empty";
      li.textContent = "No files yet. Press + File to make one.";
      tree.append(li);
    }
    for (const e of entries) {
      const li = document.createElement("li");
      const depth = e.p.split("/").length - 1;
      const name = e.p.split("/").pop()!;
      if (e.dir) {
        li.className = "pa-tree-dir";
        li.style.paddingLeft = `${0.5 + depth * 0.9}rem`;
        li.textContent = `▸ ${name}`;
      } else {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "pa-tree-file" + (e.p === active ? " pa-active" : "");
        b.style.paddingLeft = `${0.5 + depth * 0.9}rem`;
        b.textContent = name;
        b.title = e.p;
        if (e.p === active) b.setAttribute("aria-current", "true");
        b.addEventListener("click", () => openFile(e.p));
        li.append(b);
      }
      tree.append(li);
    }
  }

  function openFile(path: string | undefined) {
    active = path && path in state.files ? path : undefined;
    state.active = active;
    if (active) {
      view.setState(editorState(active, state.files[active]));
      fileNameEl.textContent = active;
      runBtn.hidden = !(/\.(ts|js)$/.test(active) && !/\.test\.(ts|js)$/.test(active) && !needsNode(state.files[active]) && lesson.level !== 0 && !lesson.apps.some((a) => active!.startsWith(a.dir + "/")));
    } else {
      view.setState(EditorState.create({ doc: "" }));
      fileNameEl.textContent = "No file open";
      runBtn.hidden = true;
    }
    renderTree();
    save();
  }

  const normalise = (p: string) =>
    p
      .trim()
      .replace(/\\/g, "/")
      .replace(/^\.?\/+/, "")
      .replace(/\/+$/, "")
      .replace(/\/{2,}/g, "/");
  const badPath = (p: string) => !p || p.split("/").some((part) => part === ".." || part === ".") || /[<>:"|?*\u0000-\u001f]/.test(p);
  const activeDir = () => (active && active.includes("/") ? active.slice(0, active.lastIndexOf("/") + 1) : "");

  $("pa-new-file")?.addEventListener("click", () => {
    const answer = window.prompt("Name of the new file (use / for folders, for example notes/why.md):", activeDir());
    if (answer === null) return;
    const p = normalise(answer);
    if (badPath(p)) return void window.alert("That name can't be used. Try something like notes/why.md");
    if (p in state.files) return openFile(p);
    if (allFolders().includes(p)) return void window.alert(`"${p}" is already a folder.`);
    state.files[p] = "";
    openFile(p);
  });
  $("pa-new-folder")?.addEventListener("click", () => {
    const answer = window.prompt("Name of the new folder:", activeDir());
    if (answer === null) return;
    const p = normalise(answer);
    if (badPath(p)) return void window.alert("That name can't be used. Try something like notes");
    if (p in state.files) return void window.alert(`"${p}" is already a file.`);
    state.folders = [...new Set([...state.folders, p])];
    renderTree();
    save();
  });
  $("pa-rename")?.addEventListener("click", () => {
    if (!active) return void window.alert("Open the file you want to rename first.");
    const answer = window.prompt(`New name for ${active}:`, active);
    if (answer === null) return;
    const p = normalise(answer);
    if (badPath(p) || p === active) return;
    if (p in state.files) return void window.alert(`There's already a file called "${p}".`);
    state.files[p] = state.files[active];
    delete state.files[active];
    openFile(p);
  });
  $("pa-delete")?.addEventListener("click", () => {
    if (!active) return void window.alert("Open the file you want to delete first.");
    if (!window.confirm(`Delete ${active}? You can get the lesson's files back with Start over.`)) return;
    const gone = active;
    delete state.files[gone];
    // Keep its folder, the way deleting the last file in a folder does on a computer.
    const parent = gone.includes("/") ? gone.slice(0, gone.lastIndexOf("/")) : "";
    if (parent) state.folders = [...new Set([...state.folders, parent])];
    openFile(Object.keys(state.files)[0]);
  });
  $("pa-reset")?.addEventListener("click", () => {
    if (!window.confirm("Start this lesson over? Your changes to these files will be replaced with the lesson's starting files.")) return;
    state = fresh();
    save(true);
    openFile(defaultFile());
    renderSteps();
    showStep();
  });

  // Offer to bring along the learner's own files from the lesson before, when the
  // same app continues and they practised that lesson here too.
  const carry = $("pa-carry");
  if (carry && lesson.prev && !readJson(key)) {
    const prevSaved = readJson<Saved>(STORE + lesson.prev.id);
    const sharedTop = (f: Files) => new Set(Object.keys(f).map((p) => p.split("/")[0]));
    const mine = sharedTop(lesson.files);
    if (prevSaved && [...sharedTop(prevSaved.files)].some((t) => mine.has(t))) {
      carry.hidden = false;
      carry.innerHTML = `<p>You practised <strong>${esc(lesson.prev.title)}</strong> here. Continue with your own files from it?</p><button type="button" class="pa-secondary">Use my files</button>`;
      carry.querySelector("button")!.addEventListener("click", () => {
        for (const [p, text] of Object.entries(prevSaved.files)) if (mine.has(p.split("/")[0])) state.files[p] = text;
        carry.hidden = true;
        save(true);
        openFile(active ?? defaultFile());
      });
    }
  }

  // ----- running Level 1 programs -----
  const consoleEl = $("pa-console")!;
  const outputEl = $("pa-output")!;
  $("pa-console-close")?.addEventListener("click", () => (consoleEl.hidden = true));
  runBtn.addEventListener("click", async () => {
    if (!active) return;
    const name = active.split("/").pop()!;
    consoleEl.hidden = false;
    outputEl.innerHTML = `<span class="pa-muted">$ node ${esc(name)}</span>\n`;
    runBtn.disabled = true;
    const r = await runProgram(active, state.files[active]);
    runBtn.disabled = false;
    if (r.stdout) outputEl.innerHTML += esc(r.stdout);
    if (r.stderr) outputEl.innerHTML += `<span class="pa-err">${esc(r.stderr)}</span>`;
    if (r.timedOut) outputEl.innerHTML += `<span class="pa-err">Stopped after 10 seconds. A loop may be running forever.</span>\n`;
    if (r.code !== 0 && r.stderr) {
      const ex = explainError(r.stderr);
      if (ex) outputEl.innerHTML += `\n<span class="pa-explain"><strong>${esc(ex.title)}.</strong> ${esc(ex.help)}</span>\n`;
    }
    if (!r.stdout && !r.stderr && !r.timedOut) outputEl.innerHTML += `<span class="pa-muted">(It ran, but printed nothing. Add a console.log line.)</span>\n`;
  });

  // ----- steps -----
  const list = $("pa-steplist")!;
  const stepEl = $("pa-step")!;

  function renderSteps() {
    list.innerHTML = "";
    lesson.steps.forEach((s, i) => {
      const li = document.createElement("li");
      const b = document.createElement("button");
      b.type = "button";
      const done = state.passed.includes(s.id);
      b.className = "pa-stepbtn" + (i === state.step ? " pa-active" : "") + (done ? " pa-done" : "");
      b.innerHTML = `<span class="pa-num" aria-hidden="true">${done ? "✓" : i + 1}</span><span>${esc(s.title)}</span>${s.mode !== "browser" ? '<span class="pa-badge">VS Code</span>' : ""}`;
      b.setAttribute("aria-label", `Step ${i + 1}: ${s.title}${done ? ", done" : ""}${s.mode !== "browser" ? ", done in VS Code" : ""}`);
      if (i === state.step) b.setAttribute("aria-current", "step");
      b.addEventListener("click", () => {
        state.step = i;
        save();
        renderSteps();
        showStep(true);
      });
      li.append(b);
      list.append(li);
    });
  }

  function showStep(focusFile = false) {
    const s = lesson.steps[state.step];
    const shown = state.hints[s.id] ?? 0;
    const done = state.passed.includes(s.id);
    const last = state.step === lesson.steps.length - 1;
    const where =
      s.mode === "terminal"
        ? `<div class="pa-notice"><strong>Do this step in VS Code.</strong> It runs commands on your own computer (like installing a tool, creating a project or using Git), which a web page can't do. Follow it with the AppForge extension, then come back here.</div>`
        : s.mode === "node"
          ? `<div class="pa-notice"><strong>Check this step in VS Code.</strong> You can write the code here, but checking it runs Node.js's test runner, which needs your own computer.</div>`
          : "";
    stepEl.innerHTML = `
      <h2><span class="pa-kicker">Step ${state.step + 1} of ${lesson.steps.length}</span>${esc(s.title)}</h2>
      ${where}
      <div class="pa-task">${s.html.task}</div>
      <div class="pa-actions">
        ${s.mode === "browser" ? `<button type="button" class="pa-primary" id="pa-check">Check my work</button>` : `<button type="button" class="pa-secondary" id="pa-mark">I did this in VS Code</button>`}
        ${shown < s.html.hints.length ? `<button type="button" class="pa-secondary" id="pa-hint">${shown ? "Another hint" : "Show a hint"}</button>` : ""}
      </div>
      <div class="pa-result" id="pa-result" role="status"></div>
      ${shown ? `<div class="pa-hints"><h3>Hints</h3><ol>${s.html.hints.slice(0, shown).map((h) => `<li>${h}</li>`).join("")}</ol></div>` : ""}
      ${shown >= s.html.hints.length ? `<details class="pa-solution"><summary>Show the solution</summary>${s.html.solution}</details>` : ""}
      <div class="pa-stepnav">
        ${state.step > 0 ? `<button type="button" class="pa-link" id="pa-prev">← Previous step</button>` : "<span></span>"}
        ${last ? (lesson.next ? `<a class="pa-link" href="/practice/${lesson.next.id}/">Next lesson: ${esc(lesson.next.title)} →</a>` : "") : `<button type="button" class="pa-link" id="pa-next">Next step →</button>`}
      </div>`;
    // Long code examples scroll sideways: make them reachable with the keyboard.
    for (const pre of stepEl.querySelectorAll("pre")) pre.tabIndex = 0;
    if (done) showResult(true, s.html.success);
    $("pa-check")?.addEventListener("click", checkStep);
    $("pa-mark")?.addEventListener("click", () => {
      passStep(s);
      showResult(true, `<p>Marked as done. Nice work.</p>`);
    });
    $("pa-hint")?.addEventListener("click", () => {
      state.hints[s.id] = Math.min(shown + 1, s.html.hints.length);
      save();
      showStep();
      stepEl.querySelector(".pa-hints li:last-child")?.scrollIntoView({ block: "nearest" });
    });
    $("pa-prev")?.addEventListener("click", () => go(state.step - 1));
    $("pa-next")?.addEventListener("click", () => go(state.step + 1));
    if (focusFile && s.focus && s.focus in state.files) openFile(s.focus);
  }

  function go(i: number) {
    state.step = i;
    save();
    renderSteps();
    showStep(true);
    stepEl.querySelector("h2")?.focus?.();
  }

  function showResult(passed: boolean, html: string) {
    const r = $("pa-result");
    if (!r) return;
    r.className = "pa-result " + (passed ? "pa-pass" : "pa-fail");
    r.innerHTML = (passed ? `<strong>✓ Done!</strong> ` : `<strong>Not yet.</strong> `) + html;
  }

  function passStep(s: StepData) {
    if (!state.passed.includes(s.id)) state.passed.push(s.id);
    tickProgress(lesson.id, s.id);
    save(true);
    renderSteps();
  }

  async function checkStep() {
    const s = lesson.steps[state.step];
    const btn = $<HTMLButtonElement>("pa-check");
    if (btn) {
      btn.disabled = true;
      btn.textContent = "Checking…";
    }
    const folder = sandboxFolder(state.files, state.folders, runProgram);
    const r = await runCheck(s.check, folder).catch((e: Error) => ({ passed: false, message: `Something went wrong while checking: ${e.message}`, path: undefined }));
    if (btn) {
      btn.disabled = false;
      btn.textContent = "Check my work";
    }
    if (r.passed) {
      passStep(s);
      showResult(true, s.html.success);
    } else {
      const open = r.path && r.path in state.files && r.path !== active ? ` <button type="button" class="pa-link" id="pa-open-problem">Open ${esc(r.path)}</button>` : "";
      showResult(false, `${esc(r.message)}${open}`);
      $("pa-open-problem")?.addEventListener("click", () => openFile(r.path));
    }
  }

  // ----- preview -----
  const phone = $("pa-phone");
  const runApp = $<HTMLButtonElement>("pa-preview-run");
  const phoneBox = $("pa-on-phone");
  const envNote = $("pa-preview-env");
  let preview: Preview | undefined;
  runApp?.addEventListener("click", async () => {
    if (!phone || !lesson.apps.length) return;
    const app = snackApp(state.files, lesson.apps[0].dir);
    if (envNote)
      envNote.textContent = app.missingEnv.length
        ? ` Your app uses ${app.missingEnv.join(" and ")}, which ${app.missingEnv.length > 1 ? "aren't" : "isn't"} set yet: add ${app.missingEnv.length > 1 ? "them" : "it"} to .env.local in your files so the preview can connect.`
        : "";
    runApp.disabled = true;
    try {
      if (preview) preview.update(app);
      else {
        const { startPreview } = await import("./preview");
        preview = startPreview(phone, phoneBox, app, `AppForge: ${lesson.title}`);
        // On big screens the running app gets its own row below: bring it into view.
        if (window.matchMedia("(min-width: 1101px)").matches) {
          requestAnimationFrame(() => phone.closest("section, .pa-preview")?.scrollIntoView({ behavior: "smooth", block: "start" }));
        }
      }
      runApp.textContent = "Update my app";
    } catch (e) {
      phone.innerHTML = `<p class="pa-preview-empty">The preview couldn't start: ${esc(String((e as Error).message ?? e))}. Check your internet connection and try again.</p>`;
    } finally {
      runApp.disabled = false;
    }
  });
  window.addEventListener("pagehide", () => preview?.stop());

  // ----- panels on small screens -----
  const tabs = [...document.querySelectorAll<HTMLButtonElement>(".pa-tabs [role=tab]")];
  function showPanel(name: string) {
    document.body.dataset.panel = name;
    for (const t of tabs) t.setAttribute("aria-selected", String(t.dataset.panel === name));
  }
  for (const t of tabs) t.addEventListener("click", () => showPanel(t.dataset.panel!));
  showPanel("steps");

  // ----- start -----
  function defaultFile(): string | undefined {
    const focus = lesson.steps[state.step]?.focus;
    if (focus && focus in state.files) return focus;
    const names = Object.keys(state.files);
    return names.find((p) => /App\.tsx$|index\.tsx$|\.ts$/.test(p)) ?? names[0];
  }
  renderSteps();
  showStep();
  openFile(state.active && state.active in state.files ? state.active : defaultFile());
  if (savedEl) savedEl.textContent = readJson(key) ? "Saved in this browser" : "";
}
