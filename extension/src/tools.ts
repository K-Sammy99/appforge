import * as vscode from "vscode";
import { exec } from "node:child_process";
import { TOOLS, versionAtLeast, type Tool } from "@appforge/lesson-schema";
import { exists } from "./practice";

/**
 * Asks the computer which version of a tool is installed. Only ever runs one
 * of three fixed commands ("node --version", "npm --version", "git --version"),
 * never anything that comes from a lesson.
 */
export function toolVersion(tool: Tool): Promise<string | undefined> {
  if (!TOOLS.includes(tool)) return Promise.resolve(undefined);
  return new Promise((resolve) => {
    // exec uses the system shell, so Windows finds npm.cmd and PATH matches the terminal.
    exec(`${tool} --version`, { timeout: 15_000, windowsHide: true }, (err, stdout) => {
      const out = stdout?.toString().trim();
      resolve(err || !out ? undefined : out.split(/\r?\n/)[0]);
    });
  });
}

export interface SetupItem {
  tool: Tool;
  name: string;
  version?: string;
  ok: boolean;
  required: boolean;
  advice: string;
  link: { title: string; url: string };
}

/** Node 22.18+ runs .ts files directly (Level 1) and meets the current Expo SDK requirement. */
export const NODE_MIN = "22.18.0";

export async function setupReport(): Promise<SetupItem[]> {
  const [node, npm, git] = await Promise.all([toolVersion("node"), toolVersion("npm"), toolVersion("git")]);
  const nodeOk = !!node && versionAtLeast(node, NODE_MIN);
  return [
    {
      tool: "node",
      name: "Node.js",
      version: node,
      ok: nodeOk,
      required: true,
      advice: !node
        ? "Not found. Level 0, Lesson 3 shows you how to install it. If you just installed it, close and reopen VS Code."
        : nodeOk
          ? "Ready."
          : `Too old for this course: you need ${NODE_MIN} or newer. Install the LTS version, then reopen VS Code.`,
      link: { title: "Download Node.js (choose LTS)", url: "https://nodejs.org/en/download" },
    },
    {
      tool: "npm",
      name: "npm",
      version: npm,
      ok: !!npm,
      required: true,
      advice: npm ? "Ready." : "npm comes with Node.js. Install Node.js and it appears too.",
      link: { title: "Download Node.js (includes npm)", url: "https://nodejs.org/en/download" },
    },
    {
      tool: "git",
      name: "Git",
      version: git,
      ok: !!git,
      required: false,
      advice: git ? "Ready." : "Needed from Level 4. Level 4, Lesson 1 shows you how to install it.",
      link: { title: "Installing Git", url: "https://git-scm.com/book/en/v2/Getting-Started-Installing-Git" },
    },
  ];
}

/** Folders that hold an Expo app: the practice folder itself, or a folder one level inside it. */
export async function findAppFolders(root: vscode.Uri): Promise<string[]> {
  const found: string[] = [];
  const candidates = [""];
  try {
    for (const [name, type] of await vscode.workspace.fs.readDirectory(root)) {
      if (type & vscode.FileType.Directory && !name.startsWith(".") && name !== "node_modules") candidates.push(name);
    }
  } catch {
    /* empty folder */
  }
  for (const c of candidates) {
    const pkg = vscode.Uri.joinPath(root, ...(c ? [c] : []), "package.json");
    if (!(await exists(pkg))) continue;
    try {
      const text = new TextDecoder().decode(await vscode.workspace.fs.readFile(pkg));
      if (/"expo"\s*:/.test(text)) found.push(c);
    } catch {
      /* unreadable */
    }
  }
  return found;
}

/** Starts the Expo development server for the learner's app in a VS Code terminal. */
export async function runMyApp(root: vscode.Uri): Promise<void> {
  const apps = await findAppFolders(root);
  if (!apps.length) {
    void vscode.window.showInformationMessage(
      "There's no app in your practice folder yet. You'll create one in Level 0, Lesson 4."
    );
    return;
  }
  let app = apps[0];
  if (apps.length > 1) {
    const pick = await vscode.window.showQuickPick(apps.map((a) => a || "(practice folder)"), {
      title: "Which app do you want to run?",
    });
    if (!pick) return;
    app = pick === "(practice folder)" ? "" : pick;
  }
  const cwd = vscode.Uri.joinPath(root, ...(app ? [app] : []));
  const name = `AppForge: run ${app || "app"}`;
  vscode.window.terminals.find((t) => t.name === name)?.dispose();
  const terminal = vscode.window.createTerminal({ name, cwd });
  terminal.show();
  terminal.sendText("npx expo start");
  void vscode.window.showInformationMessage(
    "Starting your app. When the QR code appears: press w to open it in your web browser, or scan it with Expo Go on your phone. Press Ctrl+C in the terminal to stop it."
  );
}
