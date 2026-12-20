---
id: testing
title: Testing your code
level: 4
order: 3
summary: Write automated tests that check your habit logic in a second, every time, and move the tested code into your app.
minutes: 30
outcomes:
  - Explain what an automated test is and why teams write them
  - Write tests with node:test and assert
  - Run tests and read the results
  - Use tests to catch a bug before users do
---

## Why this matters

You just spent time finding bugs by hand. **Automated tests** are small programs that check your code for you, and you can re-run them in a second every time you change something. If a change breaks something, a test fails immediately, before any user sees it.

## A test

```ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { daysDone } from "./habits.ts";

test("daysDone counts every day the habit was done", () => {
  assert.equal(daysDone(walk), 3);
});
```

- `test("what it checks", () => { ... })` names the test and holds the checks.
- `assert.equal(actual, expected)` fails the test if the two aren't equal.

Node.js has testing built in, so there's nothing extra to install to run tests.

## Running tests

In the `level-4` folder:

```
npm test
```

You'll see each test with a ✔ or ✖, and a summary: how many passed and how many failed.

## What to test

Test the **ordinary case**, and the **edge cases** where bugs hide: empty lists, the first item, today vs yesterday, a missed day. Each test checks **one** behaviour, and its name says which.
