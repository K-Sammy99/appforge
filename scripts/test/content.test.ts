import { test } from "node:test";
import assert from "node:assert/strict";
import { loadLessons, lessonPage, toBuilt } from "../build-content.ts";
import { memoryFolder, runCheck } from "@appforge/checker";

test("all lessons in content/ are valid", async () => {
  const { lessons, errors } = await loadLessons();
  assert.deepEqual(errors, []);
  assert.ok(lessons.length >= 1);
});

test("Lesson 1 can be completed by a learner who follows the solutions", async () => {
  const { lessons } = await loadLessons();
  const l = lessons.find((x) => x.id === "meet-vscode")!;
  const files: Record<string, string> = { ...l.starter };
  const folder = memoryFolder(files);
  // Simulate the learner doing each step in order.
  const doStep: Record<string, () => void> = {
    "create-file": () => (files["hello.txt"] = ""),
    "write-name": () => (files["hello.txt"] = "My name is Ama"),
    "create-folder": () => (files["notes/why.md"] = ""),
    "write-why": () => (files["notes/why.md"] = "I want to build an app that helps me study."),
    "edit-welcome": () => (files["welcome.md"] = files["welcome.md"].replace("TODO", "WhatsApp")),
  };
  for (const s of l.steps) {
    assert.ok(doStep[s.id], `test is missing a simulation for step ${s.id}`);
    doStep[s.id]();
    const r = await runCheck(s.check, memoryFolder(files));
    assert.equal(r.passed, true, `${s.id}: ${r.message}`);
  }
  void folder;
});

test("lessons render to HTML and website pages", async () => {
  const { lessons } = await loadLessons();
  const built = toBuilt(lessons[0]);
  assert.match(built.html.body, /<h2/);
  assert.equal(built.html.steps.length, lessons[0].steps.length);
  assert.match(lessonPage(lessons[0]), /^---\ntitle:/);
});
