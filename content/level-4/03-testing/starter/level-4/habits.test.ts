// Tests for habits.ts. Run them with:  npm test   (or: node habits.test.ts)
import { test } from "node:test";
import assert from "node:assert/strict";
import { daysDone, isDoneOn, streak, type Habit } from "./habits.ts";

const walk: Habit = {
  name: "Walk",
  doneDates: ["2026-12-18", "2026-12-19", "2026-12-20"],
};

test("daysDone counts every day the habit was done", () => {
  assert.equal(daysDone(walk), 3);
});
