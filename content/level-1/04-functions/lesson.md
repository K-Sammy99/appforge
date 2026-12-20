---
id: functions
title: Functions
level: 1
order: 4
summary: Package code into reusable functions with typed inputs and outputs.
minutes: 25
outcomes:
  - Write a function with typed parameters
  - Return a value from a function
  - Call a function with different inputs
  - Write a short arrow function
---

## Why this matters

You'll often need the same calculation in many places: the tip on this bill, on that bill, on every bill. A **function** is a named recipe you write once and use as often as you like.

## Writing a function

```ts
function calculateTip(bill: number, percent: number): number {
  return bill * percent / 100;
}
```

- `calculateTip` is the function's **name**.
- `bill` and `percent` are **parameters**: the inputs, each with a type.
- `: number` after the brackets is the type of the **result**.
- `return` sends the result back.

## Calling a function

```ts
const tip = calculateTip(62.4, 15);   // tip is 9.36 (roughly)
console.log(calculateTip(100, 20));   // 20
```

The values you pass in, like `62.4` and `15`, fill the parameters in order.

## Arrow functions

A shorter way to write small functions, which you'll see all the time in apps:

```ts
const formatMoney = (amount: number): string => amount.toFixed(2);
```

It reads as: *formatMoney takes an amount (a number) and gives back a string*.
