import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadLessons } from "../build-content.ts";
import { memoryFolder, runCheck } from "@appforge/checker";

// The weather app after each Level 3 lesson, written by following the lessons
// literally (after-0 is the template right after "npm run reset-project").
// Every snapshot was type-checked against Expo SDK 58 with typed routes.
const FX = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures", "level3");
const SOLUTION = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "content", "level-3", "06-weather-project", "solution", "weather-app");
const PKG = readFileSync(path.join(FX, "template-package.json"), "utf8");
const PKG_STORAGE = PKG.replace('"expo": "~58.1.4",', '"@react-native-async-storage/async-storage": "2.2.0",\n    "expo": "~58.1.4",');

function readTree(dir: string, prefix = ""): Record<string, string> {
  const out: Record<string, string> = {};
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    const rel = prefix ? `${prefix}/${name}` : name;
    if (statSync(full).isDirectory()) Object.assign(out, readTree(full, rel));
    else out[rel] = readFileSync(full, "utf8");
  }
  return out;
}

function state(after: number): Record<string, string> {
  const src = after === 6 ? readTree(path.join(SOLUTION, "src"), "src") : readTree(path.join(FX, `after-${after}`, "src"), "src");
  const files: Record<string, string> = {
    "weather-app/package.json": after >= 5 ? PKG_STORAGE : PKG,
    "weather-app/node_modules/expo-router/package.json": "{}",
  };
  for (const [k, v] of Object.entries(src)) files[`weather-app/${k}`] = v;
  return files;
}

test("each Level 3 lesson passes after following it, and not before", async () => {
  const { lessons } = await loadLessons();
  const level3 = lessons.filter((l) => l.level === 3);
  assert.equal(level3.length, 6);
  for (const [i, lesson] of level3.entries()) {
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

test("lesson 1 steps fail on the freshly reset template", async () => {
  const { lessons } = await loadLessons();
  const step = lessons.find((l) => l.id === "multi-screen-app")!.steps.find((s) => s.id === "title")!;
  const r = await runCheck(step.check, memoryFolder(state(0)));
  assert.equal(r.passed, false);
});
