import * as vscode from "vscode";
import type { PracticeFolder } from "@appforge/checker";
import { toolVersion } from "./tools";
import { runNodeFile } from "@appforge/checker/runner";

/** Every practice folder has this small file, so AppForge can recognise it. */
export const MARKER = ".appforge.json";
export const DEFAULT_NAME = "appforge-practice";

/** The open workspace folder that is an AppForge practice folder, if any. */
export async function findPracticeFolder(): Promise<vscode.Uri | undefined> {
  for (const f of vscode.workspace.workspaceFolders ?? []) {
    if (await exists(vscode.Uri.joinPath(f.uri, MARKER))) return f.uri;
  }
  return undefined;
}

export async function exists(uri: vscode.Uri): Promise<boolean> {
  try {
    await vscode.workspace.fs.stat(uri);
    return true;
  } catch {
    return false;
  }
}

/**
 * Asks where to create the practice folder, creates it, and opens it.
 * Opening a folder reloads the VS Code window; the extension picks up again from there.
 */
export async function createPracticeFolder(): Promise<void> {
  const picked = await vscode.window.showOpenDialog({
    canSelectFolders: true,
    canSelectFiles: false,
    canSelectMany: false,
    openLabel: "Create my practice folder here",
    title: "AppForge: choose where to put your practice folder (Documents is a good place)",
  });
  if (!picked?.[0]) return;

  let target = vscode.Uri.joinPath(picked[0], DEFAULT_NAME);
  if (await exists(target)) {
    if (await exists(vscode.Uri.joinPath(target, MARKER))) {
      // Already a practice folder: just open it.
      await vscode.commands.executeCommand("vscode.openFolder", target, { forceNewWindow: false });
      return;
    }
    let n = 2;
    while (await exists(vscode.Uri.joinPath(picked[0], `${DEFAULT_NAME}-${n}`))) n++;
    target = vscode.Uri.joinPath(picked[0], `${DEFAULT_NAME}-${n}`);
  }

  await vscode.workspace.fs.createDirectory(target);
  const marker = { app: "AppForge", version: 1, created: new Date().toISOString() };
  await vscode.workspace.fs.writeFile(
    vscode.Uri.joinPath(target, MARKER),
    new TextEncoder().encode(JSON.stringify(marker, null, 2) + "\n")
  );
  await vscode.commands.executeCommand("vscode.openFolder", target, { forceNewWindow: false });
}

/** Copies a lesson's starter files into the practice folder. Never overwrites the learner's work. */
export async function copyStarter(root: vscode.Uri, files: Record<string, string>): Promise<string[]> {
  const created: string[] = [];
  for (const [rel, text] of Object.entries(files)) {
    const uri = vscode.Uri.joinPath(root, ...rel.split("/"));
    if (await exists(uri)) continue;
    await vscode.workspace.fs.createDirectory(vscode.Uri.joinPath(uri, ".."));
    await vscode.workspace.fs.writeFile(uri, new TextEncoder().encode(text));
    created.push(rel);
  }
  return created;
}

/** Lets the checker read the learner's saved files. */
export function practiceFolderReader(root: vscode.Uri): PracticeFolder {
  const at = (rel: string) => vscode.Uri.joinPath(root, ...rel.split("/").filter(Boolean));
  return {
    async readText(rel) {
      try {
        return new TextDecoder().decode(await vscode.workspace.fs.readFile(at(rel)));
      } catch {
        return undefined;
      }
    },
    async kind(rel) {
      try {
        const s = await vscode.workspace.fs.stat(at(rel));
        return s.type & vscode.FileType.Directory ? "folder" : "file";
      } catch {
        return undefined;
      }
    },
    toolVersion,
    runFile: (rel) => runNodeFile(root.fsPath, rel),
  };
}

/** Practice-folder paths of open files with unsaved changes. */
export function unsavedPaths(root: vscode.Uri): string[] {
  const prefix = root.path.endsWith("/") ? root.path : root.path + "/";
  return vscode.workspace.textDocuments
    .filter((d) => d.isDirty && d.uri.scheme === root.scheme && d.uri.path.startsWith(prefix))
    .map((d) => d.uri.path.slice(prefix.length));
}
