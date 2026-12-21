import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadLessons, readTree } from "../build-content.ts";
import { diskFolder, runCheck } from "@appforge/checker";

// The practice folder after each Level 5 lesson. "after-0" is the end of Level 4 plus the template's app.json.
// The app snapshots were type-checked against Expo SDK 58, and the final one was tested in a browser.
// Checks run on real files on disk, so "run your tests" steps really run node.
const FX = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures", "level5");
const TOOLS = { node: "v26.15.1", npm: "11.4.2", git: "git version 2.56.1" };

async function folderAfter(n: number) {
  const files = await readTree(path.join(FX, `after-${n}`)); // maps dot-git -> .git
  const dir = mkdtempSync(path.join(tmpdir(), "appforge-l5-"));
  for (const [rel, text] of Object.entries(files)) {
    const full = path.join(dir, ...rel.split("/"));
    mkdirSync(path.dirname(full), { recursive: true });
    writeFileSync(full, text);
  }
  return { folder: diskFolder(dir, TOOLS), dir };
}

test("each Level 5 lesson passes after following it, and not before", async () => {
  const { lessons } = await loadLessons();
  const level5 = lessons.filter((l) => l.level === 5);
  assert.equal(level5.length, 6);
  const dirs: string[] = [];
  try {
    for (const [i, lesson] of level5.entries()) {
      const n = i + 1;
      const after = await folderAfter(n);
      const before = await folderAfter(n - 1);
      dirs.push(after.dir, before.dir);
      for (const step of lesson.steps) {
        const a = await runCheck(step.check, after.folder);
        assert.equal(a.passed, true, `after lesson ${n}, ${lesson.id}/${step.id}: ${a.message}`);
        const b = await runCheck(step.check, before.folder);
        assert.equal(b.passed, false, `${lesson.id}/${step.id} already passes after lesson ${n - 1}`);
      }
    }
  } finally {
    for (const d of dirs) rmSync(d, { recursive: true, force: true });
  }
});


test("the store listing limits are enforced", async () => {
  const { lessons } = await loadLessons();
  const step = lessons.find((l) => l.id === "ship-project")!.steps.find((s) => s.id === "web-and-listing")!;
  const { folder, dir } = await folderAfter(6);
  try {
    const file = path.join(dir, "habit-app", "store-listing.md");
    const ok = "Title: Habit Streaks\nShort description: Build good habits.\nPrivacy policy: https://habit-streaks.expo.app/privacy\n";
    writeFileSync(file, ok);
    assert.equal((await runCheck(step.check, folder)).passed, true);
    writeFileSync(file, ok.replace("Habit Streaks", "Habit Streaks: the very best habit app"));
    assert.match((await runCheck(step.check, folder)).message, /30 characters/);
    writeFileSync(file, ok.replace("Build good habits.", "x".repeat(81)));
    assert.match((await runCheck(step.check, folder)).message, /80 characters/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("placeholder app IDs are caught", async () => {
  const { lessons } = await loadLessons();
  const step = lessons.find((l) => l.id === "app-config")!.steps.find((s) => s.id === "app-identity")!;
  const { folder, dir } = await folderAfter(5);
  try {
    const file = path.join(dir, "habit-app", "app.json");
    const good = readFileSync(file, "utf8");
    writeFileSync(file, good.replaceAll("com.amaosei.habitstreaks", "com.yourname.habitstreaks"));
    assert.match((await runCheck(step.check, folder)).message, /own name/);
    writeFileSync(file, good.replace('"package": "com.amaosei.habitstreaks"', '"package": "Com.Habit Streaks"'));
    assert.equal((await runCheck(step.check, folder)).passed, false);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
