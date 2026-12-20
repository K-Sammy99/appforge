import { test } from "node:test";
import assert from "node:assert/strict";
import { CheckSchema, LinkSchema, QuizQuestionSchema } from "../src/index.ts";

test("paths cannot leave the practice folder", () => {
  for (const p of ["../secret.txt", "/etc/passwd", "C:/Windows/x", "a/../../b"]) {
    assert.equal(CheckSchema.safeParse({ type: "fileExists", path: p }).success, false, p);
  }
  assert.equal(CheckSchema.safeParse({ type: "fileExists", path: "notes/why.md" }).success, true);
});

test("bad regular expressions are rejected", () => {
  assert.equal(CheckSchema.safeParse({ type: "fileMatches", path: "a.txt", pattern: "(" }).success, false);
});

test("nested all checks are validated", () => {
  const bad = { type: "all", checks: [{ type: "fileExists", path: "../x" }] };
  assert.equal(CheckSchema.safeParse(bad).success, false);
});

test("links must be https and record when they were checked", () => {
  const ok = { title: "T", url: "https://example.com", kind: "docs", source: "S", checked: "2026-12-20" };
  assert.equal(LinkSchema.safeParse(ok).success, true);
  assert.equal(LinkSchema.safeParse({ ...ok, url: "http://example.com" }).success, false);
  assert.equal(LinkSchema.safeParse({ ...ok, checked: "yesterday" }).success, false);
});

test("quiz answer must point at an option", () => {
  assert.equal(
    QuizQuestionSchema.safeParse({ question: "Q", options: ["a", "b"], answer: 2, explanation: "E" }).success,
    false
  );
});
