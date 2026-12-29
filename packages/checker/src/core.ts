import { versionAtLeast, type Check, type Tool } from "@appforge/lesson-schema";
import { explainError } from "./explain";
import type { RunResult } from "./runner";

export { explainError, type Explanation } from "./explain";
export type { RunResult } from "./runner";

/**
 * How the checker looks at the learner's files. The VS Code extension passes
 * one backed by vscode.workspace.fs; tests pass an in-memory one.
 * Paths are always relative to the practice folder and use "/".
 */
export interface PracticeFolder {
  /** Text of the file, or undefined if there is no file at that path. */
  readText(path: string): Promise<string | undefined>;
  /** "file", "folder", or undefined if nothing is there. */
  kind(path: string): Promise<"file" | "folder" | undefined>;
  /** Output of "<tool> --version", or undefined if the tool isn't installed. */
  toolVersion?(tool: Tool): Promise<string | undefined>;
  /** Runs one of the learner's .ts/.js files with Node.js and returns what it printed. */
  runFile?(path: string): Promise<RunResult>;
}

const TOOL_NAMES: Record<Tool, string> = { node: "Node.js", npm: "npm", git: "Git" };

export interface CheckResult {
  passed: boolean;
  /** Friendly explanation. On failure it says what is missing, never just "wrong". */
  message: string;
  /** The file the problem is in, so the extension can open it. */
  path?: string;
}

const MAX_FILE_CHARS = 1_000_000;

export async function runCheck(check: Check, folder: PracticeFolder): Promise<CheckResult> {
  switch (check.type) {
    case "all": {
      for (const inner of check.checks) {
        const r = await runCheck(inner, folder);
        if (!r.passed) return check.message ? { ...r, message: check.message } : r;
      }
      return { passed: true, message: "All checks passed." };
    }

    case "fileExists": {
      const k = await folder.kind(check.path);
      if (k === "file") return pass(`Found ${check.path}.`, check.path);
      if (k === "folder")
        return fail(
          check.message ?? `"${check.path}" is a folder, but this step needs a file with that name.`,
          check.path
        );
      return fail(
        check.message ??
          `I can't find a file called "${check.path}" in your practice folder. Check the spelling, including capital letters and the file extension.`,
        check.path
      );
    }

    case "folderExists": {
      const k = await folder.kind(check.path);
      if (k === "folder") return pass(`Found the folder ${check.path}.`, check.path);
      return fail(
        check.message ??
          (k === "file"
            ? `"${check.path}" is a file, but this step needs a folder with that name.`
            : `I can't find a folder called "${check.path}". Check the spelling and where you created it.`),
        check.path
      );
    }

    case "fileContains":
    case "fileNotContains": {
      const raw = await readOrFail(check.path, folder);
      if (typeof raw !== "string") return raw; // a missing file explains itself best
      const text = looksAtComments(check.text) ? raw : withoutComments(check.path, raw);
      const cs = check.caseSensitive ?? false;
      const found = cs ? text.includes(check.text) : text.toLowerCase().includes(check.text.toLowerCase());
      if (check.type === "fileContains") {
        return found
          ? pass(`${check.path} contains "${check.text}".`, check.path)
          : fail(check.message ?? `${check.path} doesn't contain "${check.text}" yet.`, check.path);
      }
      return found
        ? fail(check.message ?? `${check.path} still contains "${check.text}". Replace it.`, check.path)
        : pass(`"${check.text}" is gone from ${check.path}.`, check.path);
    }

    case "fileMatches": {
      const raw = await readOrFail(check.path, folder);
      if (typeof raw !== "string") return raw; // a missing file explains itself best
      const text = looksAtComments(check.pattern) ? raw : withoutComments(check.path, raw);
      const re = new RegExp(check.pattern, check.flags ?? "");
      return re.test(text)
        ? pass(`${check.path} looks right.`, check.path)
        : fail(check.message ?? `${check.path} doesn't match what this step asks for yet.`, check.path);
    }

    case "fileMissing": {
      const k = await folder.kind(check.path);
      return k === undefined
        ? pass(`${check.path} is gone.`)
        : fail(check.message ?? `"${check.path}" is still there. This step needs it moved, renamed or removed.`, check.path);
    }

    case "toolVersion": {
      const name = TOOL_NAMES[check.tool];
      const out = folder.toolVersion ? await folder.toolVersion(check.tool) : undefined;
      if (!out)
        return fail(
          check.message ??
            `I can't find ${name} on your computer. If you just installed it, close VS Code completely and open it again so it can see the new program.`
        );
      if (check.min && !versionAtLeast(out, check.min))
        return fail(
          `You have ${name} ${out.trim()}, but this course needs ${check.min} or newer. Install the newer version, then close and reopen VS Code.`
        );
      return pass(`${name} ${out.trim()} is installed.`);
    }

    case "runOutput": {
      if ((await folder.kind(check.path)) !== "file")
        return fail(check.message ?? `I can't find "${check.path}". Check the file name and folder.`, check.path);
      if (!folder.runFile) return fail("This step needs to run your program, which isn't possible here.", check.path);
      const r = await folder.runFile(check.path);
      if (r.timedOut)
        return fail(
          `Your program in ${check.path} didn't finish within 10 seconds. A loop may be running forever: check that it has a way to stop.`,
          check.path
        );
      if (r.code !== 0) {
        const ex = explainError(r.stderr);
        const firstLine = r.stderr.split(/\r?\n/).find((l) => /Error|error/.test(l))?.trim();
        return fail(
          ex
            ? `Your program stopped with an error${ex.where ? ` (${ex.where})` : ""}. ${ex.title}: ${ex.help}`
            : `Your program stopped with an error${firstLine ? `: ${firstLine.slice(0, 200)}` : ""}. Run node ${baseName(check.path)} in the terminal to see the whole message.`,
          check.path
        );
      }
      for (const e of check.expect) {
        if (!new RegExp(e.pattern, e.flags ?? "").test(r.stdout)) {
          const printed = r.stdout.trim().split(/\r?\n/).slice(0, 6).join(" | ");
          return fail(
            check.message ??
              `Your program ran, but I expected it to print ${e.describe}. ${printed ? `It printed: ${printed.slice(0, 240)}` : "It didn't print anything: check your console.log lines."}`,
            check.path
          );
        }
      }
      return pass(`${check.path} ran and printed what this step asks for.`, check.path);
    }

    case "minLength": {
      const text = await readOrFail(check.path, folder);
      if (typeof text !== "string") return text; // a missing file explains itself best
      const n = text.trim().length;
      return n >= check.chars
        ? pass(`${check.path} has enough content.`, check.path)
        : fail(
            check.message ??
              `${check.path} has ${n} characters; write at least ${check.chars}. A sentence or two is enough.`,
            check.path
          );
    }
  }
}

/**
 * Code a learner turned into a comment doesn't run, so checks of code files read
 * the code without its comments: whole lines that start with // (or -- in SQL),
 * and comment blocks that start a line or sit in JSX braces ({/* ... *\/}). A comment at the
 * end of a line of code is kept, since // also appears inside text such as URLs.
 */
export function withoutComments(path: string, text: string): string {
  const blank = (m: string) => m.replace(/[^\n]/g, " "); // keep line numbers and positions
  if (/\.sql$/i.test(path)) return text.replace(/^[ \t]*\/\*[\s\S]*?\*\//gm, blank).replace(/^[ \t]*--.*$/gm, blank);
  if (!/\.(tsx?|jsx?|mjs|cjs|mts|cts)$/.test(path)) return text;
  return text
    .replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, blank)
    .replace(/^[ \t]*\/\*[\s\S]*?\*\//gm, blank)
    .replace(/^[ \t]*\/\/.*$/gm, blank);
}

/** A check that asks for a comment itself (like "// I fixed it") reads the file as written. */
function looksAtComments(needle: string): boolean {
  const n = needle.replace(/:(\\?\/){2}/g, ":"); // the // in https:// is not a comment
  return /\/\/|\/\*|\\\/\\\/|\\\/\\\*|^\s*--/.test(n);
}

async function readOrFail(path: string, folder: PracticeFolder): Promise<string | CheckResult> {
  const k = await folder.kind(path);
  if (k !== "file")
    return fail(
      `I can't find "${path}". Create it first (check the spelling and the folder it's in).`,
      path
    );
  const text = await folder.readText(path);
  if (text === undefined) return fail(`I couldn't read "${path}".`, path);
  return text.length > MAX_FILE_CHARS ? text.slice(0, MAX_FILE_CHARS) : text;
}

function baseName(p: string): string {
  return p.split("/").pop() ?? p;
}

function pass(message: string, path?: string): CheckResult {
  return { passed: true, message, path };
}
function fail(message: string, path?: string): CheckResult {
  return { passed: false, message, path };
}

/** An in-memory practice folder, used by tests and by the content validator. */
export function memoryFolder(
  files: Record<string, string>,
  tools: Partial<Record<Tool, string>> = {}
): PracticeFolder {
  const norm = (p: string) => p.replace(/\\/g, "/").replace(/^\.\//, "").replace(/\/$/, "");
  const map = new Map(Object.entries(files).map(([k, v]) => [norm(k), v]));
  return {
    async readText(path) {
      return map.get(norm(path));
    },
    async kind(path) {
      const p = norm(path);
      if (map.has(p)) return "file";
      for (const k of map.keys()) if (k.startsWith(p + "/")) return "folder";
      return undefined;
    },
    async toolVersion(tool) {
      return tools[tool];
    },
  };
}

