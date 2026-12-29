import { test } from "node:test";
import assert from "node:assert/strict";
import { loadLessons } from "../build-content.ts";
import { appsIn, isSystemPath, practiceStates, stepMode } from "../practice.ts";
import { runCheck } from "@appforge/checker/core";
import { runInSandbox, sandboxFolder } from "@appforge/checker/sandbox";

// The browser practice app gives each lesson its starting files and checks steps
// with the browser checker. Every step it offers must be doable right there:
// it fails on the starting files and passes once the lesson is followed.

test("every browser step fails at the start of its lesson and passes at the end", async () => {
  const { lessons } = await loadLessons();
  const states = await practiceStates(lessons);
  let browserSteps = 0;
  for (const lesson of lessons) {
    const { before, after } = states.get(lesson.id)!;
    for (const step of lesson.steps) {
      if (stepMode(step, after) !== "browser") continue;
      browserSteps++;
      const done = await runCheck(step.check, sandboxFolder(after, [], runInSandbox));
      assert.equal(done.passed, true, `${lesson.id}/${step.id} fails in the browser after following the lesson: ${done.message}`);
      const start = await runCheck(step.check, sandboxFolder(before, [], runInSandbox));
      assert.equal(start.passed, false, `${lesson.id}/${step.id} already passes on the lesson's starting files`);
    }
  }
  assert.ok(browserSteps >= 80, `expected most steps to work in the browser, got ${browserSteps}`);
});

test("starting files never include Git or node_modules files", async () => {
  const { lessons } = await loadLessons();
  const states = await practiceStates(lessons);
  for (const [id, s] of states) {
    for (const p of [...Object.keys(s.before), ...Object.keys(s.after)]) assert.equal(isSystemPath(p), false, `${id}: ${p}`);
  }
});

test("each app lesson has an app to preview", async () => {
  const { lessons } = await loadLessons();
  const states = await practiceStates(lessons);
  for (const lesson of lessons.filter((l) => l.level >= 2 && !["git-basics"].includes(l.id))) {
    const apps = appsIn(states.get(lesson.id)!.before);
    assert.ok(apps.length >= 1, `${lesson.id} has no app to preview`);
  }
  assert.deepEqual(appsIn(states.get("make-it-yours")!.before), [{ dir: "my-first-app", router: false }]);
  assert.deepEqual(appsIn(states.get("weather-project")!.before), [{ dir: "weather-app", router: true }]);
});

// A learner who pastes the answer as a comment hasn't written working code. For
// every step that checks code (or SQL), the lesson's new lines turned into
// comments must not pass.
test("no code step passes with the lesson's new code commented out", async () => {
  const { lessons } = await loadLessons();
  const states = await practiceStates(lessons);
  const isCode = (p: string) => /\.(tsx?|jsx?|sql)$/.test(p);
  const commentOut = (before: Record<string, string>, after: Record<string, string>) => {
    const out = { ...after };
    for (const [p, t] of Object.entries(after)) {
      if (!isCode(p)) continue;
      const old = new Set((before[p] ?? "").split("\n").map((l) => l.trim()));
      const mark = p.endsWith(".sql") ? "-- " : "// ";
      out[p] = t.split("\n").map((l) => (l.trim() && !old.has(l.trim()) ? mark + l : l)).join("\n");
    }
    return out;
  };
  const paths = (c: any): string[] => (c.type === "all" ? c.checks.flatMap(paths) : c.path ? [c.path] : []);
  let checked = 0;
  for (const lesson of lessons) {
    const { before, after } = states.get(lesson.id)!;
    for (const step of lesson.steps) {
      if (stepMode(step, after) !== "browser" || !paths(step.check).some(isCode)) continue;
      checked++;
      const r = await runCheck(step.check, sandboxFolder(commentOut(before, after), [], runInSandbox));
      assert.equal(r.passed, false, `${lesson.id}/${step.id} passes with its answer commented out`);
    }
  }
  assert.ok(checked >= 60, `expected most steps to check code, got ${checked}`);
});
