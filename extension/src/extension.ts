import * as vscode from "vscode";
import { explainError, runCheck, type CheckResult } from "@appforge/checker";
import { checkPaths } from "@appforge/lesson-schema";
import { loadLessons, ProgressStore, type BuiltLesson, type LessonProgress } from "./lessons";
import {
  copyStarter,
  createPracticeFolder,
  exists,
  findPracticeFolder,
  practiceFolderReader,
  unsavedPaths,
} from "./practice";
import { LessonView } from "./view";
import { findAppFolders, runMyApp, setupReport, type SetupItem } from "./tools";
import { planRestore, restore, SnapshotStore, takeSnapshot } from "./snapshots";

/** Holds everything the lesson panel shows, and reacts to the learner's buttons. */
export class Course {
  lessons: BuiltLesson[] = [];
  root: vscode.Uri | undefined;
  lastResult: CheckResult | undefined;
  checking = false;
  setup: SetupItem[] | undefined;
  setupRunning = false;
  appFolders: string[] = [];
  readonly snapshots: SnapshotStore;
  private highlight = vscode.window.createTextEditorDecorationType({
    isWholeLine: true,
    backgroundColor: "rgba(212, 175, 55, 0.15)",
    border: "1px solid rgba(212, 175, 55, 0.6)",
    overviewRulerColor: "rgba(212, 175, 55, 0.8)",
    overviewRulerLane: vscode.OverviewRulerLane.Full,
  });
  private status = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 50);
  view!: LessonView;

  constructor(readonly ctx: vscode.ExtensionContext, readonly progress: ProgressStore) {
    this.status.command = "appforge.lesson.focus";
    this.snapshots = new SnapshotStore(ctx.storageUri);
    const watcher = vscode.workspace.createFileSystemWatcher("**/package.json");
    const update = () => void this.updateAppFolders();
    watcher.onDidCreate(update);
    watcher.onDidChange(update);
    watcher.onDidDelete(update);
    ctx.subscriptions.push(this.highlight, this.status, watcher);
  }

  async updateAppFolders() {
    const before = this.appFolders.join("|");
    this.appFolders = this.root ? await findAppFolders(this.root) : [];
    if (this.appFolders.join("|") !== before) this.refresh();
  }

  async init() {
    this.lessons = await loadLessons(this.ctx);
    this.root = await findPracticeFolder();
    if (this.root && !this.progress.currentLesson() && this.lessons[0]) {
      await this.progress.setCurrentLesson(this.lessons[0].id);
    }
    if (this.root) await this.prepareCurrentLesson();
    await this.updateAppFolders();
    this.refresh();
  }

  current(): { lesson: BuiltLesson; p: LessonProgress } | undefined {
    const id = this.progress.currentLesson();
    const lesson = this.lessons.find((l) => l.id === id) ?? this.lessons[0];
    if (!lesson || !this.root) return undefined;
    return { lesson, p: this.progress.get(lesson.id) };
  }

  refresh() {
    this.view?.render();
    const c = this.current();
    if (c && c.p.step < c.lesson.steps.length) {
      this.status.text = `$(mortar-board) AppForge: step ${c.p.step + 1}/${c.lesson.steps.length}`;
      this.status.tooltip = `${c.lesson.title}: open the lesson panel`;
      this.status.show();
    } else if (c) {
      this.status.text = "$(mortar-board) AppForge";
      this.status.show();
    } else this.status.hide();
  }

  async start() {
    if (!this.root) {
      const choice = await vscode.window.showInformationMessage(
        "AppForge needs a practice folder: a safe place for the files you'll make in the lessons. Create one now?",
        { modal: true },
        "Create practice folder"
      );
      if (choice) await createPracticeFolder();
      return;
    }
    await vscode.commands.executeCommand("appforge.lesson.focus");
    await this.prepareCurrentLesson();
    this.refresh();
  }

  /** Copies starter files for the current lesson and focuses the current step's file. */
  async prepareCurrentLesson() {
    const c = this.current();
    if (!c || !this.root) return;
    const created = await copyStarter(this.root, c.lesson.starter);
    if (created.length) {
      void vscode.window.showInformationMessage(
        `AppForge added ${created.length === 1 ? "a file" : "some files"} to your practice folder: ${created.join(", ")}`
      );
    }
    await this.focusStep();
  }

  async focusStep() {
    const c = this.current();
    if (!c || !this.root) return;
    const step = c.lesson.steps[c.p.step];
    if (step && !c.p.passed.includes(step.id) && !(await this.snapshots.get(c.lesson.id, step.id))) {
      await this.snapshots.save(c.lesson.id, step.id, await takeSnapshot(this.root));
    }
    if (!step?.focus) return;
    const uri = vscode.Uri.joinPath(this.root, ...step.focus.path.split("/"));
    if (!(await exists(uri))) return; // creating it is part of the lesson
    const editor = await vscode.window.showTextDocument(uri, { preview: false, preserveFocus: true });
    if (step.focus.line) {
      const line = Math.min(step.focus.line, editor.document.lineCount) - 1;
      const range = editor.document.lineAt(line).range;
      editor.setDecorations(this.highlight, [range]);
      editor.revealRange(range, vscode.TextEditorRevealType.InCenterIfOutsideViewport);
    }
  }

  clearHighlight() {
    for (const e of vscode.window.visibleTextEditors) e.setDecorations(this.highlight, []);
  }

  async check() {
    const c = this.current();
    if (!c || !this.root || this.checking) return;
    const step = c.lesson.steps[c.p.step];
    if (!step) return;
    this.checking = true;
    this.refresh();
    try {
      let result = await runCheck(step.check, practiceFolderReader(this.root));
      if (!result.passed) {
        const dirty = unsavedPaths(this.root).filter((p) => checkPaths(step.check).includes(p));
        if (dirty.length) {
          result = {
            passed: false,
            path: dirty[0],
            message: `You have unsaved changes in ${dirty.join(", ")}. The checker only sees saved files: press Ctrl+S (Cmd+S on a Mac), then check again.`,
          };
        }
      }
      this.lastResult = result;
      if (result.passed && !c.p.passed.includes(step.id)) {
        c.p.passed.push(step.id);
        await this.progress.set(c.lesson.id, c.p);
      }
    } finally {
      this.checking = false;
      this.refresh();
    }
  }

  async next() {
    const c = this.current();
    if (!c) return;
    const step = c.lesson.steps[c.p.step];
    if (step && !c.p.passed.includes(step.id)) return;
    c.p.step = Math.min(c.p.step + 1, c.lesson.steps.length);
    await this.progress.set(c.lesson.id, c.p);
    this.lastResult = undefined;
    this.clearHighlight();
    this.refresh();
    await this.focusStep();
  }

  async back() {
    const c = this.current();
    if (!c || c.p.step === 0) return;
    c.p.step -= 1;
    await this.progress.set(c.lesson.id, c.p);
    this.lastResult = undefined;
    this.clearHighlight();
    this.refresh();
    await this.focusStep();
  }

  async hint() {
    const c = this.current();
    if (!c) return;
    const step = c.lesson.steps[c.p.step];
    if (!step) return;
    c.p.hints[step.id] = Math.min((c.p.hints[step.id] ?? 0) + 1, step.hints.length);
    await this.progress.set(c.lesson.id, c.p);
    await vscode.commands.executeCommand("appforge.lesson.focus");
    this.refresh();
  }

  async solution() {
    const c = this.current();
    if (!c) return;
    const step = c.lesson.steps[c.p.step];
    if (!step || (c.p.hints[step.id] ?? 0) < step.hints.length) return;
    if (!c.p.solutionsViewed.includes(step.id)) c.p.solutionsViewed.push(step.id);
    await this.progress.set(c.lesson.id, c.p);
    this.refresh();
  }

  /** Puts the practice folder back to how it was when this step started. */
  async restartStep() {
    const c = this.current();
    if (!c || !this.root) return;
    const step = c.lesson.steps[c.p.step];
    if (!step) return;
    const snap = await this.snapshots.get(c.lesson.id, step.id);
    if (!snap) {
      void vscode.window.showInformationMessage("There's nothing saved for this step yet, so there's nothing to undo.");
      return;
    }
    const plan = await planRestore(this.root, snap);
    const total = plan.changed.length + plan.recreated.length + plan.moved.length;
    if (!total) {
      void vscode.window.showInformationMessage("Your files already look the same as when this step started.");
      return;
    }
    const lines = [
      plan.changed.length ? `Put back: ${plan.changed.join(", ")}` : "",
      plan.recreated.length ? `Bring back: ${plan.recreated.join(", ")}` : "",
      plan.moved.length ? `Move to the .appforge-trash folder (not deleted): ${plan.moved.join(", ")}` : "",
    ].filter(Boolean);
    const ok = await vscode.window.showWarningMessage(
      "Start this step over? Your files go back to how they were when the step began.",
      { modal: true, detail: lines.join("\n") },
      "Start over"
    );
    if (!ok) return;
    await restore(this.root, snap, plan);
    c.p.passed = c.p.passed.filter((id) => id !== step.id);
    await this.progress.set(c.lesson.id, c.p);
    this.lastResult = undefined;
    this.refresh();
    await this.focusStep();
  }

  async checkSetup() {
    if (this.setupRunning) return;
    this.setupRunning = true;
    this.refresh();
    try {
      this.setup = await setupReport();
    } finally {
      this.setupRunning = false;
      this.refresh();
    }
    await vscode.commands.executeCommand("appforge.lesson.focus");
  }

  async runApp() {
    if (!this.root) return;
    await runMyApp(this.root);
  }

  /** Explains an error the learner selected in the editor or copied (for example from the terminal). */
  async explainAnError(fromTerminal = false) {
    // From the terminal's right-click menu: copy the terminal's selection first.
    if (fromTerminal) await vscode.commands.executeCommand("workbench.action.terminal.copySelection");
    const editor = vscode.window.activeTextEditor;
    const selected = !fromTerminal && editor && !editor.selection.isEmpty ? editor.document.getText(editor.selection) : "";
    let text = selected || (await vscode.env.clipboard.readText());
    if (!text.trim()) {
      text =
        (await vscode.window.showInputBox({
          title: "AppForge: Explain an error",
          prompt: "Paste the error message here (select it in the terminal, copy with Ctrl+C or Cmd+C, then paste).",
          ignoreFocusOut: true,
        })) ?? "";
    }
    if (!text.trim()) return;
    const ex = explainError(text);
    if (!ex) {
      void vscode.window.showInformationMessage(
        "AppForge doesn't recognise this error yet. Read the first line that says Error, and look at the file and line number it mentions. The lesson's \"Still stuck?\" links can help too.",
        { modal: true, detail: text.trim().slice(0, 400) }
      );
      return;
    }
    void vscode.window.showInformationMessage(`${ex.title}${ex.where ? ` (${ex.where})` : ""}`, {
      modal: true,
      detail: `${ex.help}\n\nThe error said:\n${ex.original}`,
    });
  }

  async quizDone() {
    const c = this.current();
    if (!c) return;
    c.p.quizDone = true;
    c.p.completedAt ??= new Date().toISOString();
    await this.progress.set(c.lesson.id, c.p);
    this.refresh();
  }

  async openLesson(id: string) {
    if (!this.lessons.some((l) => l.id === id)) return;
    await this.progress.setCurrentLesson(id);
    this.lastResult = undefined;
    this.clearHighlight();
    await this.prepareCurrentLesson();
    this.refresh();
  }

  async chooseLesson() {
    const pick = await vscode.window.showQuickPick(
      this.lessons.map((l) => {
        const p = this.progress.get(l.id);
        return {
          label: `${p.completedAt ? "$(pass-filled)" : "$(circle-large-outline)"} Level ${l.level} · ${l.title}`,
          description: `${l.minutes} min`,
          detail: l.summary,
          id: l.id,
        };
      }),
      { title: "AppForge: choose a lesson" }
    );
    if (pick) await this.openLesson(pick.id);
  }

  async openFile(rel: string) {
    if (!this.root) return;
    const uri = vscode.Uri.joinPath(this.root, ...rel.split("/"));
    if (await exists(uri)) await vscode.window.showTextDocument(uri, { preview: false });
  }

  async resetProgress() {
    const ok = await vscode.window.showWarningMessage(
      "Reset your AppForge progress? Your files stay as they are. Only the lesson checkmarks and hints are cleared.",
      { modal: true },
      "Reset progress"
    );
    if (!ok) return;
    await this.progress.reset();
    if (this.lessons[0]) await this.progress.setCurrentLesson(this.lessons[0].id);
    this.lastResult = undefined;
    this.clearHighlight();
    this.refresh();
  }
}

export async function activate(ctx: vscode.ExtensionContext) {
  const course = new Course(ctx, new ProgressStore(ctx.globalState));
  course.view = new LessonView(course);

  ctx.subscriptions.push(
    vscode.window.registerWebviewViewProvider("appforge.lesson", course.view, {
      webviewOptions: { retainContextWhenHidden: true },
    }),
    vscode.commands.registerCommand("appforge.start", () => course.start()),
    vscode.commands.registerCommand("appforge.check", () => course.check()),
    vscode.commands.registerCommand("appforge.hint", () => course.hint()),
    vscode.commands.registerCommand("appforge.chooseLesson", () => course.chooseLesson()),
    vscode.commands.registerCommand("appforge.resetProgress", () => course.resetProgress()),
    vscode.commands.registerCommand("appforge.checkSetup", () => course.checkSetup()),
    vscode.commands.registerCommand("appforge.runApp", () => course.runApp()),
    vscode.commands.registerCommand("appforge.restartStep", () => course.restartStep()),
    vscode.commands.registerCommand("appforge.explainError", () => course.explainAnError()),
    vscode.commands.registerCommand("appforge.explainTerminalError", () => course.explainAnError(true)),
    vscode.workspace.onDidChangeWorkspaceFolders(async () => {
      course.root = await findPracticeFolder();
      await course.updateAppFolders();
      course.refresh();
    })
  );

  await course.init();

  // First run ever: show the welcome walkthrough once.
  if (!ctx.globalState.get("appforge.welcomed") && !course.root) {
    await ctx.globalState.update("appforge.welcomed", true);
    void vscode.commands.executeCommand(
      "workbench.action.openWalkthrough",
      `${ctx.extension.id}#appforge.welcome`,
      false
    );
  } else if (course.root) {
    void vscode.commands.executeCommand("appforge.lesson.focus");
  }
}

export function deactivate() {}
