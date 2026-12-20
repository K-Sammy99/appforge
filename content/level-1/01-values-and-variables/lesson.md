---
id: values-and-variables
title: Values and variables
level: 1
order: 1
summary: Store text and numbers in variables, do sums with them, and print the results.
minutes: 25
outcomes:
  - Print messages with console.log
  - Store values with const and let
  - Do arithmetic with numbers
  - Build text from values with template strings
---

## Why this matters

Every app remembers things: your name, the price of an item, how many people are splitting a bill. In code, you store each of these in a **variable**: a name that holds a **value**.

In Level 1 you'll learn **TypeScript**, the language your app is written in, by writing small programs that run in the terminal. At the end you'll build a tip calculator.

## Running a TypeScript file

AppForge put a `level-1` folder in your practice folder. To run a file in it:

```
cd level-1
node variables.ts
```

Node.js reads the file from top to bottom and runs each line. Run the file again every time you change it, and remember to **save first**.

## Values

| Kind of value | Examples | Called |
|---|---|---|
| Text | `"Ama"`, `"Hello!"` | a **string** (always in quotes) |
| Numbers | `62.4`, `15`, `-3` | a **number** (no quotes) |

## Variables: const and let

```ts
const name = "Ama";   // const: this value won't change
let total = 62.4;     // let: this value can change later
total = total + 10;   // now total is 72.4
```

Use **`const`** by default. Use **`let`** only when the value needs to change.

## Arithmetic

`+` add, `-` subtract, `*` multiply, `/` divide. For example, a 15% tip on a bill is `bill * 15 / 100`.

> **Odd decimals?** Computers store some decimals slightly imprecisely, so you might see `9.360000000000001`. To show money properly, use `.toFixed(2)`: `tip.toFixed(2)` gives `"9.36"`.

## Building text

You can join text with `+`, or use a **template string**: text between backticks `` ` `` with values inside `${ }`:

```ts
console.log("My name is " + name);
console.log(`${name} owes ${total.toFixed(2)}`);
```
