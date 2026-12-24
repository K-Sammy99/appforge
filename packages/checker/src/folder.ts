// The learner's files as a practice folder for the browser practice app.
// Kept apart from sandbox.ts so the page itself doesn't load the TypeScript
// tools: programs run in a Web Worker that loads sandbox.ts.
import type { PracticeFolder } from "./core";
import type { RunResult } from "./runner";

export type RunFile = (path: string, source: string) => Promise<RunResult>;

/** True when the program loads other files or packages, which only real Node.js can do. */
export function needsNode(source: string): boolean {
  return /^\s*import\s+(?!type\b)[^\n]*\sfrom\s|^\s*import\s+['"]|\brequire\s*\(\s*['"]/m.test(source);
}

/**
 * The learner's files as a practice folder the checker can read: the browser
 * practice app keeps them in memory. Folders exist when a file is inside them,
 * or when the learner made an empty one.
 */
export function sandboxFolder(files: Record<string, string>, folders: Iterable<string>, run: RunFile): PracticeFolder {
  const norm = (p: string) => p.replace(/\\/g, "/").replace(/^\.\//, "").replace(/\/+$/, "");
  const map = new Map(Object.entries(files).map(([k, v]) => [norm(k), v]));
  const dirs = new Set([...folders].map(norm));
  return {
    async readText(p) {
      return map.get(norm(p));
    },
    async kind(p) {
      const k = norm(p);
      if (map.has(k)) return "file";
      if (dirs.has(k)) return "folder";
      for (const f of map.keys()) if (f.startsWith(k + "/")) return "folder";
      for (const d of dirs) if (d.startsWith(k + "/")) return "folder";
      return undefined;
    },
    async runFile(p) {
      const source = map.get(norm(p));
      if (source === undefined) return { code: 1, stdout: "", stderr: `Cannot find ${p}`, timedOut: false };
      return run(norm(p), source);
    },
  };
}
