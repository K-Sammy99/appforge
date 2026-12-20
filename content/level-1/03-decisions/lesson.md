---
id: decisions
title: Making decisions
level: 1
order: 3
summary: Use if, else if and else so your program does different things in different situations.
minutes: 20
outcomes:
  - Compare values with >, <, >= and ===
  - Run code only when a condition is true, with if
  - Choose between several options with else if and else
---

## Why this matters

Apps constantly decide things: show the login screen *if* you're logged out; turn the price red *if* it's over budget. This lesson teaches your code to choose.

## Comparisons

A comparison gives a boolean, `true` or `false`:

| Code | Means |
|---|---|
| `a > b` | a is greater than b |
| `a < b` | a is less than b |
| `a >= b` | a is greater than or equal to b |
| `a === b` | a is exactly equal to b (three = signs) |
| `a !== b` | a is not equal to b |

> One `=` **stores** a value. Three `===` **compares** two values. Mixing them up is one of the most common beginner mistakes.

## if, else if, else

```ts
if (tipPercent >= 20) {
  console.log("Generous tip!");
} else if (tipPercent < 10) {
  console.log("That's a small tip.");
} else {
  console.log("Thanks!");
}
```

The computer checks each condition **from the top**. It runs the first block whose condition is true and skips the rest. If none are true, it runs the `else` block.

The `{ }` curly brackets hold the code that belongs to each choice. VS Code indents that code to make it easier to read.
