import { test } from "node:test";
import assert from "node:assert/strict";
import { memoryFolder, runCheck } from "../src/index.ts";

const folder = memoryFolder({
  "hello.txt": "My name is Ama\n",
  "notes/why.md": "I want to build an app that reminds my family to drink water.",
  "welcome.md": "Question?\n\nTODO\n",
});

test("fileExists passes for a file and explains a missing one", async () => {
  assert.equal((await runCheck({ type: "fileExists", path: "hello.txt" }, folder)).passed, true);
  const r = await runCheck({ type: "fileExists", path: "Hello.txt" }, folder);
  assert.equal(r.passed, false);
  assert.match(r.message, /can't find a file called "Hello.txt"/);
});

test("fileExists tells the learner when they made a folder instead", async () => {
  const r = await runCheck({ type: "fileExists", path: "notes" }, folder);
  assert.equal(r.passed, false);
  assert.match(r.message, /is a folder/);
});

test("folderExists", async () => {
  assert.equal((await runCheck({ type: "folderExists", path: "notes" }, folder)).passed, true);
  assert.match((await runCheck({ type: "folderExists", path: "hello.txt" }, folder)).message, /is a file/);
});

test("fileContains is case-insensitive by default", async () => {
  assert.equal((await runCheck({ type: "fileContains", path: "hello.txt", text: "MY NAME" }, folder)).passed, true);
  assert.equal(
    (await runCheck({ type: "fileContains", path: "hello.txt", text: "MY NAME", caseSensitive: true }, folder)).passed,
    false
  );
});

test("fileNotContains", async () => {
  const r = await runCheck({ type: "fileNotContains", path: "welcome.md", text: "TODO", caseSensitive: true }, folder);
  assert.equal(r.passed, false);
  assert.equal(r.path, "welcome.md");
});

test("fileMatches uses flags", async () => {
  assert.equal(
    (await runCheck({ type: "fileMatches", path: "hello.txt", pattern: "my name is\\s+\\S+", flags: "i" }, folder)).passed,
    true
  );
});

test("minLength counts trimmed characters", async () => {
  assert.equal((await runCheck({ type: "minLength", path: "notes/why.md", chars: 40 }, folder)).passed, true);
  const r = await runCheck({ type: "minLength", path: "hello.txt", chars: 40 }, folder);
  assert.equal(r.passed, false);
  assert.match(r.message, /14 characters/);
});

test("content checks on a missing file say the file is missing", async () => {
  const r = await runCheck({ type: "fileContains", path: "nope.txt", text: "x", message: "custom" }, folder);
  assert.equal(r.passed, false);
  assert.match(r.message, /can't find "nope.txt"/);
});

test("all stops at the first failure and can override its message", async () => {
  const r = await runCheck(
    {
      type: "all",
      message: "Make the folder and the file",
      checks: [
        { type: "folderExists", path: "notes" },
        { type: "fileExists", path: "notes/missing.md" },
      ],
    },
    folder
  );
  assert.equal(r.passed, false);
  assert.equal(r.message, "Make the folder and the file");
});

test("fileMissing", async () => {
  assert.equal((await runCheck({ type: "fileMissing", path: "gone.txt" }, folder)).passed, true);
  assert.equal((await runCheck({ type: "fileMissing", path: "hello.txt" }, folder)).passed, false);
});

test("toolVersion: missing, too old, and fine", async () => {
  const none = memoryFolder({});
  const r1 = await runCheck({ type: "toolVersion", tool: "node", min: "22.13.0" }, none);
  assert.equal(r1.passed, false);
  assert.match(r1.message, /can't find Node.js/);
  const old = memoryFolder({}, { node: "v20.11.1" });
  const r2 = await runCheck({ type: "toolVersion", tool: "node", min: "22.13.0" }, old);
  assert.equal(r2.passed, false);
  assert.match(r2.message, /needs 22.13.0 or newer/);
  const ok = memoryFolder({}, { node: "v26.15.1\n", git: "git version 2.43.0.windows.1" });
  assert.equal((await runCheck({ type: "toolVersion", tool: "node", min: "22.13.0" }, ok)).passed, true);
  assert.equal((await runCheck({ type: "toolVersion", tool: "git" }, ok)).passed, true);
});
