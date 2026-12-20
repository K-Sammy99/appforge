import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadLessons, readTree } from "../build-content.ts";
import { diskFolder, runCheck } from "@appforge/checker";

// The practice folder after each Level 4 lesson (before lesson 1 it is empty). Written by following the lessons;
// the app snapshots were type-checked against Expo SDK 58 and @supabase/supabase-js.
// Checks run on real files on disk, so "run your tests" steps really run node.
const FX = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures", "level4");
const TOOLS = { node: "v26.15.1", npm: "11.4.2", git: "git version 2.56.1" };

async function folderAfter(n: number) {
  const files = n === 0 ? {} : await readTree(path.join(FX, `after-${n}`)); // maps dot-git -> .git
  const dir = mkdtempSync(path.join(tmpdir(), "appforge-l4-"));
  for (const [rel, text] of Object.entries(files)) {
    const full = path.join(dir, ...rel.split("/"));
    mkdirSync(path.dirname(full), { recursive: true });
    writeFileSync(full, text);
  }
  return { folder: diskFolder(dir, n >= 1 ? TOOLS : { node: TOOLS.node, npm: TOOLS.npm }), dir };
}

test("each Level 4 lesson passes after following it, and not before", async () => {
  const { lessons } = await loadLessons();
  const level4 = lessons.filter((l) => l.level === 4);
  assert.equal(level4.length, 6);
  const dirs: string[] = [];
  try {
    for (const [i, lesson] of level4.entries()) {
      const n = i + 1;
      const after = await folderAfter(n);
      const before = await folderAfter(n - 1);
      dirs.push(after.dir, before.dir);
      for (const step of lesson.steps) {
        const a = await runCheck(step.check, after.folder);
        assert.equal(a.passed, true, `after lesson ${n}, ${lesson.id}/${step.id}: ${a.message}`);
        if (step.check.type === "toolVersion") continue; // Git is installed before lesson 1 in this simulation
        const b = await runCheck(step.check, before.folder);
        assert.equal(b.passed, false, `${lesson.id}/${step.id} already passes after lesson ${n - 1}`);
      }
    }
  } finally {
    for (const d of dirs) rmSync(d, { recursive: true, force: true });
  }
});

test("pasting a secret key into .env.local is caught", async () => {
  const { lessons } = await loadLessons();
  const step = lessons.find((l) => l.id === "accounts")!.steps.find((s) => s.id === "project")!;
  const { folder, dir } = await folderAfter(4);
  try {
    writeFileSync(
      path.join(dir, "habit-app", ".env.local"),
      "EXPO_PUBLIC_SUPABASE_URL=https://abcdefghijklmnop.supabase.co\nEXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_secret_oops\n"
    );
    const r = await runCheck(step.check, folder);
    assert.equal(r.passed, false);
    assert.match(r.message, /SECRET key/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
