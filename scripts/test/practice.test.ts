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
