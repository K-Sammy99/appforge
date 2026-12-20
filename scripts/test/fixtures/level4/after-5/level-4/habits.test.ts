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

test("isDoneOn is true on a done day and false on other days", () => {
  assert.equal(isDoneOn(walk, "2026-12-19"), true);
  assert.equal(isDoneOn(walk, "2026-12-17"), false);
});

test("streak counts the days in a row up to today", () => {
  assert.equal(streak(walk, "2026-12-20"), 3);
});

test("streak still counts when today isn't done yet", () => {
  assert.equal(streak(walk, "2026-12-21"), 3);
});

test("streak is 0 after missing a day", () => {
  assert.equal(streak(walk, "2026-12-23"), 0);
});
