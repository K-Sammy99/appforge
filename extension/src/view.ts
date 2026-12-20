import * as vscode from "vscode";
import { randomBytes } from "node:crypto";
import type { Course } from "./extension";

/** The lesson panel in the AppForge side bar. The page itself is media/panel.js. */
export class LessonView implements vscode.WebviewViewProvider {
  private view: vscode.WebviewView | undefined;

  constructor(private readonly course: Course) {}

  resolveWebviewView(view: vscode.WebviewView) {
    this.view = view;
    const media = vscode.Uri.joinPath(this.course.ctx.extensionUri, "media");
    view.webview.options = { enableScripts: true, localResourceRoots: [media] };
    view.webview.html = this.shell(view.webview, media);
    view.webview.onDidReceiveMessage((m) => this.onMessage(m));
    view.onDidChangeVisibility(() => view.visible && this.render());
    this.render();
  }

  render() {
    void this.view?.webview.postMessage({ type: "state", state: this.state() });
  }

  private state() {
    const c = this.course;
    const lessons = c.lessons.map((l) => {
      const p = c.progress.get(l.id);
      return { id: l.id, title: l.title, level: l.level, minutes: l.minutes, done: !!p.completedAt };
    });
    const tools = { setup: c.setup ?? null, setupRunning: c.setupRunning, hasApp: c.appFolders.length > 0 };
    const cur = c.current();
    if (!c.root || !cur) return { hasFolder: !!c.root, lessons, current: null, ...tools };

    const { lesson, p } = cur;
    const idx = p.step;
    const step = lesson.steps[idx];
    const html = lesson.html.steps[idx];
    const nextLesson = c.lessons[c.lessons.indexOf(lesson) + 1];
    const hintsShown = step ? p.hints[step.id] ?? 0 : 0;
    return {
      hasFolder: true,
      lessons,
      ...tools,
      current: {
        id: lesson.id,
        title: lesson.title,
        level: lesson.level,
        minutes: lesson.minutes,
        outcomes: lesson.outcomes,
        bodyHtml: lesson.html.body,
        totalSteps: lesson.steps.length,
        stepIndex: idx,
        quiz: lesson.quiz,
        quizDone: p.quizDone,
        links: lesson.links,
        nextLesson: nextLesson ? { id: nextLesson.id, title: nextLesson.title } : null,
        step: step
          ? {
              id: step.id,
              title: step.title,
              taskHtml: html.task,
              hintsHtml: html.hints.slice(0, hintsShown),
              hintCount: step.hints.length,
              solutionHtml: p.solutionsViewed.includes(step.id) ? html.solution : null,
              successHtml: html.success,
              links: step.links,
              passed: p.passed.includes(step.id),
            }
          : null,
        result: c.lastResult ?? null,
        checking: c.checking,
      },
    };
  }

  private async onMessage(m: { type: string; [k: string]: unknown }) {
    const c = this.course;
    switch (m.type) {
      case "ready":
        return this.render();
      case "start":
        return c.start();
      case "check":
        return c.check();
      case "hint":
        return c.hint();
      case "solution":
        return c.solution();
      case "next":
        return c.next();
      case "back":
        return c.back();
      case "restartStep":
        return c.restartStep();
      case "checkSetup":
        return c.checkSetup();
      case "runApp":
        return c.runApp();
      case "explainError":
        return c.explainAnError();
      case "quizDone":
        return c.quizDone();
      case "chooseLesson":
        return c.chooseLesson();
      case "openLesson":
        return typeof m.id === "string" && c.openLesson(m.id);
      case "openFile":
        return typeof m.path === "string" && c.openFile(m.path);
      case "openLink": {
        // Only open normal web links, and always in the learner's browser.
        const url = typeof m.url === "string" ? m.url : "";
        if (/^https:\/\//.test(url)) await vscode.env.openExternal(vscode.Uri.parse(url));
        return;
      }
    }
  }

  private shell(webview: vscode.Webview, media: vscode.Uri): string {
    const nonce = randomBytes(16).toString("hex");
    const css = webview.asWebviewUri(vscode.Uri.joinPath(media, "panel.css"));
    const js = webview.asWebviewUri(vscode.Uri.joinPath(media, "panel.js"));
    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src ${webview.cspSource} https: data:; style-src ${webview.cspSource}; script-src 'nonce-${nonce}';">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<link href="${css}" rel="stylesheet">
<title>AppForge lesson</title>
</head>
<body>
<main id="app" aria-live="polite"></main>
<script nonce="${nonce}" src="${js}"></script>
</body>
</html>`;
  }
}
