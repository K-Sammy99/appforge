import * as vscode from "vscode";

/**
 * "Start this step over": when a step begins, AppForge saves a copy of the
 * practice folder's small text files. Going back to that copy restores changed
 * and deleted files. Files made during the step are never deleted: they're moved
 * into .appforge-trash/ so nothing is lost.
 */

const SKIP_DIRS = new Set(["node_modules", ".git", ".expo", ".appforge-trash", "dist", "build", "ios", "android"]);
const MAX_FILE_BYTES = 256 * 1024;
const MAX_FILES = 400;

export interface Snapshot {
  takenAt: string;
  files: Record<string, string>;
  complete: boolean;
}

async function walk(root: vscode.Uri, rel = ""): Promise<string[]> {
  const out: string[] = [];
  let entries: [string, vscode.FileType][];
  try {
    entries = await vscode.workspace.fs.readDirectory(rel ? vscode.Uri.joinPath(root, ...rel.split("/")) : root);
  } catch {
    return out;
  }
  for (const [name, type] of entries) {
    const path = rel ? `${rel}/${name}` : name;
    if (type & vscode.FileType.Directory) {
      if (!SKIP_DIRS.has(name)) out.push(...(await walk(root, path)));
    } else if (type & vscode.FileType.File && name !== ".appforge.json") {
      out.push(path);
    }
    if (out.length > MAX_FILES) break;
  }
  return out;
}

const uriOf = (root: vscode.Uri, rel: string) => vscode.Uri.joinPath(root, ...rel.split("/"));

export async function takeSnapshot(root: vscode.Uri): Promise<Snapshot> {
  const files: Record<string, string> = {};
  const paths = await walk(root);
  let complete = paths.length <= MAX_FILES;
  for (const p of paths.slice(0, MAX_FILES)) {
    try {
      const bytes = await vscode.workspace.fs.readFile(uriOf(root, p));
      if (bytes.byteLength > MAX_FILE_BYTES || bytes.includes(0)) {
        complete = false; // big or binary files (images) are left as they are
        continue;
      }
      files[p] = new TextDecoder().decode(bytes);
    } catch {
      complete = false;
    }
  }
  return { takenAt: new Date().toISOString(), files, complete };
}

export interface RestorePlan {
  changed: string[];
  recreated: string[];
  moved: string[];
}

export async function planRestore(root: vscode.Uri, snap: Snapshot): Promise<RestorePlan> {
  const now = await walk(root);
  const plan: RestorePlan = { changed: [], recreated: [], moved: [] };
  for (const [p, text] of Object.entries(snap.files)) {
    try {
      const current = new TextDecoder().decode(await vscode.workspace.fs.readFile(uriOf(root, p)));
      if (current !== text) plan.changed.push(p);
    } catch {
      plan.recreated.push(p);
    }
  }
  for (const p of now) {
    if (!(p in snap.files)) {
      // Only move small text files that are new; leave big/binary files alone.
      try {
        const bytes = await vscode.workspace.fs.readFile(uriOf(root, p));
        if (bytes.byteLength <= MAX_FILE_BYTES && !bytes.includes(0)) plan.moved.push(p);
      } catch {
        /* ignore */
      }
    }
  }
  return plan;
}

export async function restore(root: vscode.Uri, snap: Snapshot, plan: RestorePlan): Promise<void> {
  // Save open files first, so VS Code doesn't show a "file changed on disk" conflict.
  for (const p of [...plan.changed, ...plan.moved]) {
    const doc = vscode.workspace.textDocuments.find((d) => d.uri.toString() === uriOf(root, p).toString());
    if (doc?.isDirty) await doc.save();
  }
  const enc = new TextEncoder();
  for (const p of [...plan.changed, ...plan.recreated]) {
    const target = uriOf(root, p);
    await vscode.workspace.fs.createDirectory(vscode.Uri.joinPath(target, ".."));
    await vscode.workspace.fs.writeFile(target, enc.encode(snap.files[p]));
  }
  if (plan.moved.length) {
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    for (const p of plan.moved) {
      const dest = uriOf(root, `.appforge-trash/${stamp}/${p}`);
      await vscode.workspace.fs.createDirectory(vscode.Uri.joinPath(dest, ".."));
      await vscode.workspace.fs.rename(uriOf(root, p), dest, { overwrite: true });
    }
  }
}

/** Snapshots are kept in VS Code's storage for this workspace, one per lesson step. */
export class SnapshotStore {
  constructor(private readonly dir: vscode.Uri | undefined) {}

  private file(lessonId: string, stepId: string) {
    return this.dir ? vscode.Uri.joinPath(this.dir, "snapshots", `${lessonId}--${stepId}.json`) : undefined;
  }
  async get(lessonId: string, stepId: string): Promise<Snapshot | undefined> {
    const f = this.file(lessonId, stepId);
    if (!f) return undefined;
    try {
      return JSON.parse(new TextDecoder().decode(await vscode.workspace.fs.readFile(f))) as Snapshot;
    } catch {
      return undefined;
    }
  }
  async save(lessonId: string, stepId: string, snap: Snapshot): Promise<void> {
    const f = this.file(lessonId, stepId);
    if (!f) return;
    await vscode.workspace.fs.createDirectory(vscode.Uri.joinPath(f, ".."));
    await vscode.workspace.fs.writeFile(f, new TextEncoder().encode(JSON.stringify(snap)));
  }
}
