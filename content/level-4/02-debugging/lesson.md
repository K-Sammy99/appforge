---
id: debugging
title: Debugging
level: 4
order: 2
summary: Find and fix three bugs using the output, console.log and VS Code's debugger with breakpoints.
minutes: 30
outcomes:
  - Compare what code does with what it should do
  - Add console.log to see values while code runs
  - Pause code with a breakpoint and inspect variables
  - Fix off-by-one and comparison mistakes
---

## Why this matters

Every developer writes bugs, every day. What makes someone good is how quickly they **find** them. Debugging is a skill with a method, not guesswork.

## The method

1. **Know what should happen.** Write down the expected result.
2. **See what actually happens.** Run it, and read the output carefully.
3. **Narrow it down.** Which function gives the wrong answer? Check one thing at a time.
4. **Look inside.** Print values, or pause the code and inspect them.
5. **Fix one thing, then run again.**

## console.log: quick and simple

Add a line that prints values while the code runs:

```ts
console.log("doneDates:", habit.doneDates, "length:", habit.doneDates.length);
```

Remove these lines once the bug is fixed.

## Breakpoints: pause and look around

VS Code can **pause** your code on any line so you can see every value at that moment:

1. Click in the margin just left of a line number. A **red dot** appears: that's a **breakpoint**.
2. Open a **JavaScript Debug Terminal**: in the terminal panel, click the arrow next to **+** and choose **JavaScript Debug Terminal** (or run **Debug: Create JavaScript Debug Terminal** from the Command Palette).
3. Run your file in it: `node debug-me.ts`. The code stops at the red dot.
4. Hover over variables to see their values, or look at the **Variables** list on the left. Use **Step Over** (F10) to run one line at a time, and **Continue** (F5) to carry on.

## Two classic bugs

- **Off by one:** counting one too many or too few. Lists start at index **0**, so the first item is at position 0, not 1.
- **Wrong direction:** adding when you should subtract, or `>` when you meant `>=`.
