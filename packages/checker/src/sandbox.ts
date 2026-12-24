// Runs a learner's small TypeScript or JavaScript program without Node.js, for the
// browser practice app. It aims to print exactly what "node file.ts" prints for the
// kind of code the course teaches: console.log of text, numbers, lists and objects.
// Programs that load other files or packages (import, require) need real Node.js,
// so the practice app sends those steps to VS Code instead.
import { transform } from "sucrase";
import type { RunResult } from "./runner";
import { needsNode, type RunFile } from "./folder";
export { needsNode, sandboxFolder, type RunFile } from "./folder";

export type Compiled = { ok: true; code: string } | { ok: false; stderr: string };

/** Strips the TypeScript types, the way Node.js does before running a .ts file. */
export function compileProgram(source: string, fileName: string): Compiled {
  try {
    // A file with import or export is an ES module to Node.js, which runs it in
    // strict mode; the "imports" transform gives the same ("use strict" on top).
    const esm = /^\s*(import|export)\b/m.test(source);
    const transforms: ("typescript" | "imports")[] = [];
    if (/\.ts$/.test(fileName)) transforms.push("typescript");
    if (esm) transforms.push("imports");
    const out = transform(source, { transforms, filePath: fileName, disableESTransforms: true });
    return { ok: true, code: out.code };
  } catch (e) {
    const err = e as Error & { loc?: { line: number; column: number } };
    const where = err.loc ? ` (${fileName}, line ${err.loc.line})` : "";
    const message = String(err.message).replace(/\s*\(\d+:\d+\)$/, "");
    return { ok: false, stderr: `${fileName}${err.loc ? `:${err.loc.line}` : ""}\nSyntaxError: ${message}${where}` };
  }
}

/** Text Node.js would print for these console.log arguments. */
export function formatLog(args: unknown[]): string {
  if (typeof args[0] === "string" && /%[sdifjoOc%]/.test(args[0])) {
    let i = 1;
    const first = args[0].replace(/%([sdifjoOc%])/g, (m, f: string) => {
      if (f === "%") return "%";
      if (i >= args.length) return m;
      const v = args[i++];
      switch (f) {
        case "s":
          return typeof v === "string" ? v : typeof v === "bigint" ? `${v}n` : inspect(v, 0, new Set(), true);
        case "d":
        case "i": {
          const n = typeof v === "bigint" ? v : Number(v);
          return typeof n === "bigint" ? `${n}n` : f === "i" ? String(Math.trunc(n)) : fmtNumber(n);
        }
        case "f":
          return String(parseFloat(String(v)));
        case "j":
          try {
            return JSON.stringify(v);
          } catch {
            return "[Circular]";
          }
        case "c":
          return "";
        default:
          return inspect(v, 0, new Set());
      }
    });
    return [first, ...args.slice(i).map(top)].join(" ");
  }
  return args.map(top).join(" ");
}

function top(v: unknown): string {
  return typeof v === "string" ? v : inspect(v, 0, new Set());
}

const IDENT = /^[A-Za-z_$][A-Za-z0-9_$]*$/;
const BREAK = 80;

function quote(s: string): string {
  const q = !s.includes("'") ? "'" : !s.includes('"') ? '"' : !s.includes("`") ? "`" : "'";
  const body = s
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/\t/g, "\\t")
    .replace(new RegExp(q, "g"), `\\${q}`);
  return q + body + q;
}

function fmtNumber(n: number): string {
  return Object.is(n, -0) ? "-0" : String(n);
}

function inspect(v: unknown, depth: number, seen: Set<unknown>, _short = false): string {
  switch (typeof v) {
    case "string":
      return quote(v);
    case "number":
      return fmtNumber(v);
    case "bigint":
      return `${v}n`;
    case "boolean":
      return String(v);
    case "undefined":
      return "undefined";
    case "symbol":
      return v.toString();
    case "function": {
      const src = Function.prototype.toString.call(v);
      if (/^class\b/.test(src)) return `[class ${v.name || "(anonymous)"}]`;
      return v.name ? `[Function: ${v.name}]` : "[Function (anonymous)]";
    }
  }
  if (v === null) return "null";
  if (seen.has(v)) return "[Circular *1]";
  if (v instanceof Date) return isNaN(v.getTime()) ? "Invalid Date" : v.toISOString();
  if (v instanceof RegExp) return String(v);
  if (v instanceof Error) return v.stack ?? `${v.name}: ${v.message}`;
  if (depth > 2) return Array.isArray(v) ? "[Array]" : "[Object]";
  seen.add(v);
  try {
    if (Array.isArray(v)) {
      if (v.length === 0) return "[]";
      const items: string[] = [];
      let holes = 0;
      for (let i = 0; i < v.length; i++) {
        if (!(i in v)) {
          holes++;
          continue;
        }
        if (holes) items.push(`<${holes} empty item${holes > 1 ? "s" : ""}>`), (holes = 0);
        if (items.length >= 100) {
          items.push(`... ${v.length - i} more item${v.length - i > 1 ? "s" : ""}`);
          break;
        }
        items.push(inspect(v[i], depth + 1, seen));
      }
      if (holes) items.push(`<${holes} empty item${holes > 1 ? "s" : ""}>`);
      return wrap(groupArray(items, depth), "[", "]", depth, items.length > 6);
    }
    if (v instanceof Map) {
      const items = [...v].map(([k, val]) => `${inspect(k, depth + 1, seen)} => ${inspect(val, depth + 1, seen)}`);
      return items.length ? wrap(items, `Map(${v.size}) {`, "}", depth) : `Map(0) {}`;
    }
    if (v instanceof Set) {
      const items = [...v].map((x) => inspect(x, depth + 1, seen));
      return items.length ? wrap(items, `Set(${v.size}) {`, "}", depth) : `Set(0) {}`;
    }
    const obj = v as Record<string, unknown>;
    const keys = Object.keys(obj);
    const proto = Object.getPrototypeOf(obj);
    const name = proto && proto !== Object.prototype && proto.constructor?.name ? `${proto.constructor.name} ` : proto === null ? "[Object: null prototype] " : "";
    if (keys.length === 0) return `${name}{}`;
    const items = keys.map((k) => `${IDENT.test(k) ? k : quote(k)}: ${inspect(obj[k], depth + 1, seen)}`);
    return name + wrap(items, "{", "}", depth);
  } finally {
    seen.delete(v);
  }
}

// Node prints short lists on one line and puts longer ones on several lines,
// indented by two spaces for each level.
function wrap(items: string[], open: string, close: string, depth: number, grouped = false): string {
  const oneLine = `${open} ${items.join(", ")} ${close}`;
  const total = items.reduce((n, s) => n + s.length, 0) + items.length;
  if (!grouped && !items.some((s) => s.includes("\n")) && total + open.length + depth * 2 <= BREAK - 8 && items.length <= 24) {
    if (oneLine.length + depth * 2 <= BREAK) return oneLine;
  }
  const pad = "  ".repeat(depth + 1);
  return `${open}\n${items.map((s) => pad + s.replace(/\n/g, `\n${pad}`)).join(",\n")}\n${"  ".repeat(depth)}${close}`;
}

// Node's "groupArrayElements": more than 6 short items are laid out in columns.
function groupArray(items: string[], depth: number): string[] {
  if (items.length <= 6) return items;
  const totalLength = items.reduce((n, s) => n + s.length + 2, 0);
  const maxLength = Math.max(...items.map((s) => s.length)) + 2;
  if (maxLength * 3 + depth * 2 >= BREAK || !(totalLength / maxLength > 5 || maxLength <= 6)) return items;
  const actualMax = maxLength;
  const approxCharHeights = 2.5;
  const averageBias = Math.sqrt(actualMax - totalLength / items.length);
  const biasedMax = Math.max(actualMax - 3 - averageBias, 1);
  const columns = Math.min(
    Math.round(Math.sqrt(approxCharHeights * biasedMax * items.length) / biasedMax),
    Math.floor((BREAK - depth * 2) / actualMax),
    4 * approxCharHeights,
    15
  );
  if (columns <= 1) return items;
  const widths: number[] = [];
  for (let i = 0; i < columns; i++) {
    let w = 0;
    for (let j = i; j < items.length; j += columns) w = Math.max(w, items[j].length + 2);
    widths.push(w);
  }
  const numeric = items.every((s) => /^-?[\d.]+n?$/.test(s));
  const rows: string[] = [];
  for (let i = 0; i < items.length; i += columns) {
    const max = Math.min(i + columns, items.length);
    let line = "";
    let j = i;
    for (; j < max - 1; j++) {
      const cell = `${items[j]}, `;
      line += numeric ? cell.padStart(widths[j - i]) : cell.padEnd(widths[j - i]);
    }
    line += numeric ? items[j].padStart(widths[j - i] - 2) : items[j];
    rows.push(line);
  }
  return rows;
}

export interface SandboxHooks {
  /** Called once per console line, with the stream it went to. */
  write(stream: "stdout" | "stderr", text: string): void;
}

/**
 * Runs compiled code with a console that formats like Node's. Returns after the
 * program's own code has run, plus any timers it set that fire within waitMs.
 * The browser runs this inside a Web Worker it can stop after 10 seconds.
 */
export async function runCompiled(code: string, fileName: string, hooks: SandboxHooks, waitMs = 50): Promise<Omit<RunResult, "timedOut">> {
  let stdout = "";
  let stderr = "";
  let exitCode = 0;
  const out = (s: string) => {
    stdout += s;
    hooks.write("stdout", s);
  };
  const err = (s: string) => {
    stderr += s;
    hooks.write("stderr", s);
  };
  const consoleShim = {
    log: (...a: unknown[]) => out(formatLog(a) + "\n"),
    info: (...a: unknown[]) => out(formatLog(a) + "\n"),
    debug: (...a: unknown[]) => out(formatLog(a) + "\n"),
    error: (...a: unknown[]) => err(formatLog(a) + "\n"),
    warn: (...a: unknown[]) => err(formatLog(a) + "\n"),
    table: (...a: unknown[]) => out(formatLog(a) + "\n"),
  };
  class Exit {
    constructor(public code: number) {}
  }
  const processShim = {
    argv: ["node", fileName],
    env: {},
    platform: "browser",
    stdout: { write: (s: string) => (out(String(s)), true) },
    stderr: { write: (s: string) => (err(String(s)), true) },
    exit: (c = 0) => {
      throw new Exit(c);
    },
    get exitCode() {
      return exitCode;
    },
    set exitCode(c: number) {
      exitCode = c;
    },
  };
  const requireShim = (name: string) => {
    throw new Error(`Cannot find module '${name}' (the browser can't load other files or packages: check this step in VS Code)`);
  };
  const module = { exports: {} };
  const report = (e: unknown) => {
    if (e instanceof Exit) {
      exitCode = e.code;
      return;
    }
    const ex = e as Error;
    err(`${fileName}\n${ex && ex.name ? `${ex.name}: ${ex.message}` : `Uncaught ${String(e)}`}\n`);
    exitCode = 1;
  };
  try {
    const fn = new Function("console", "process", "require", "module", "exports", code);
    const result = fn(consoleShim, processShim, requireShim, module, module.exports);
    if (result && typeof (result as Promise<unknown>).then === "function") await result;
  } catch (e) {
    report(e);
  }
  if (exitCode === 0 && waitMs > 0) await new Promise((r) => setTimeout(r, waitMs));
  return { code: exitCode, stdout, stderr };
}

/** Runs a program in this sandbox, with no time limit (the browser adds one with a Worker). */
export const runInSandbox: RunFile = async (path, source) => {
  const name = path.split("/").pop() ?? path;
  if (needsNode(source))
    return {
      code: 1,
      stdout: "",
      stderr: `${name}\nError: This program loads other files or packages, which only works with Node.js on your computer. Check this step in VS Code.`,
      timedOut: false,
    };
  const c = compileProgram(source, name);
  if (!c.ok) return { code: 1, stdout: "", stderr: c.stderr, timedOut: false };
  return { ...(await runCompiled(c.code, name, { write() {} })), timedOut: false };
};
