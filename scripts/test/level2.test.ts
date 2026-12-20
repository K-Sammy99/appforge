import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadLessons } from "../build-content.ts";
import { memoryFolder, runCheck } from "@appforge/checker";

// The to-do app as it should look after each Level 2 lesson, written by following
// the lessons' own instructions on Expo's real blank-typescript App.tsx.
const fx = (name: string) => readFileSync(new URL(`./fixtures/level2/${name}`, import.meta.url), "utf8");
const TEMPLATE_APP = readFileSync(new URL("./fixtures/expo-blank-App.tsx", import.meta.url), "utf8");
const PKG = readFileSync(new URL("./fixtures/expo-blank-package.json", import.meta.url), "utf8");
const PKG_WEB = PKG.replace('"react-native": "0.88.2"', '"react-native": "0.88.2",\n    "react-native-web": "~0.22.0"');
const FINAL_APP = readFileSync(new URL("../../content/level-2/06-todo-project/solution/todo-app/App.tsx", import.meta.url), "utf8");

function state(after: number): Record<string, string> {
  const files: Record<string, string> = {
    "todo-app/package.json": PKG_WEB,
    "todo-app/node_modules/expo/package.json": "{}",
  };
  files["todo-app/App.tsx"] = after === 0 ? TEMPLATE_APP : after === 6 ? FINAL_APP : fx(`after-${after}.App.tsx`);
  if (after >= 3) files["todo-app/components/TaskItem.tsx"] = after >= 5 ? fx("after-5.TaskItem.tsx") : fx("after-3.TaskItem.tsx");
  return files;
}

test("each Level 2 lesson passes after following it, and not before", async () => {
  const { lessons } = await loadLessons();
  const level2 = lessons.filter((l) => l.level === 2);
  assert.equal(level2.length, 6);
  for (const [i, lesson] of level2.entries()) {
    const n = i + 1;
    for (const step of lesson.steps) {
      const after = await runCheck(step.check, memoryFolder(state(n)));
      assert.equal(after.passed, true, `after lesson ${n}, ${lesson.id}/${step.id}: ${after.message}`);
      if (n >= 2) {
        const before = await runCheck(step.check, memoryFolder(state(n - 1)));
        assert.equal(before.passed, false, `${lesson.id}/${step.id} already passes after lesson ${n - 1}`);
      }
    }
  }
});

test("lesson 1's title step fails on the untouched template", async () => {
  const { lessons } = await loadLessons();
  const step = lessons.find((l) => l.id === "a-new-app")!.steps.find((s) => s.id === "title")!;
  const r = await runCheck(step.check, memoryFolder(state(0)));
  assert.equal(r.passed, false);
  assert.match(r.message, /starter sentence/);
});
