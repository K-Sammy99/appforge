---
id: types
title: Types
level: 1
order: 2
summary: Label values as string, number or boolean, and let VS Code catch mistakes before your app runs.
minutes: 20
outcomes:
  - Add type labels such as number and string to variables
  - Use true and false (booleans)
  - Read a type error in VS Code and fix it
---

## Why this matters

The **Type** in TypeScript is about **types of values**. When you label a variable's type, VS Code checks your code *as you type* and underlines mistakes in red, long before a user sees a broken app.

## Type labels

Put a colon and the type after the variable's name:

```ts
const item: string = "Coffee";   // text
const price: number = 4.5;       // a number
const paid: boolean = false;     // true or false
```

A **boolean** has only two possible values: `true` or `false`. Apps use them for yes/no things: is the user logged in? Has this order been paid?

## Type errors

If a value doesn't match its label, VS Code draws a **red squiggly line** under it:

```ts
const tableNumber: number = "twelve";  // ✗ "twelve" is a string, not a number
```

**Hover your mouse over the red line** to read the message, something like *Type 'string' is not assignable to type 'number'*. The **Problems** panel (View → Problems) lists every error in your files.

> **Important:** `node file.ts` doesn't check types: it just runs the code. VS Code's red lines are your safety net, so always fix them.
