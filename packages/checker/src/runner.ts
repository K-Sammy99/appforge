import { execFile } from "node:child_process";
import path from "node:path";

export interface RunResult {
  /** Exit code; 0 means the program finished without crashing. */
  code: number;
  stdout: string;
  stderr: string;
  timedOut: boolean;
}

/**
 * Runs the learner's own .ts or .js file with Node.js, the same way they would
 * with "node file.ts" in the terminal. No shell, a time limit, and the path is
 * checked to stay inside the practice folder.
 */
export function runNodeFile(rootDir: string, rel: string, timeoutMs = 10_000): Promise<RunResult> {
  const abs = path.resolve(rootDir, rel);
  const root = path.resolve(rootDir);
  if (!abs.startsWith(root + path.sep) || !/\.(ts|js)$/.test(abs)) {
    return Promise.resolve({ code: 1, stdout: "", stderr: "AppForge refused to run a file outside the practice folder.", timedOut: false });
  }
  // Start the learner's program with a clean environment for Node's test runner:
  // if AppForge itself runs inside a test run, NODE_TEST_CONTEXT would make the
  // learner's tests report in a machine format instead of readable text.
  const env: NodeJS.ProcessEnv = { ...process.env, NO_COLOR: "1", NODE_NO_WARNINGS: "1" };
  delete env.NODE_TEST_CONTEXT;
  return new Promise((resolve) => {
    execFile(
      "node",
      [path.basename(abs)],
      { cwd: path.dirname(abs), timeout: timeoutMs, windowsHide: true, maxBuffer: 1024 * 1024, env },
      (err, stdout, stderr) => {
        const e = err as (NodeJS.ErrnoException & { killed?: boolean; code?: number | string }) | null;
        resolve({
          code: e ? (typeof e.code === "number" ? e.code : 1) : 0,
          stdout: String(stdout ?? ""),
          stderr: e && e.code === "ENOENT" ? "node: command not found" : String(stderr ?? ""),
          timedOut: !!e?.killed,
        });
      }
    );
  });
}
