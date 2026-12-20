---
id: lists-and-objects
title: Lists and objects
level: 1
order: 5
summary: Keep many values in an array, go through them with a loop, and group related values in an object.
minutes: 25
outcomes:
  - Make a typed array and read its length
  - Go through every item with a for...of loop
  - Add up a list of numbers
  - Group related values into an object
---

## Why this matters

Apps deal with *lots* of things: a list of messages, a basket of items, a history of bills. You don't make a variable for each one. You keep them in an **array**, and work through them with a **loop**.

## Arrays

An array is a list in square brackets. Its type is the item type followed by `[]`:

```ts
const bills: number[] = [12.5, 30, 19.9];
console.log(bills.length);   // 3
console.log(bills[0]);       // 12.5. Counting starts at 0!
```

## Loops

A `for...of` loop runs the same code once **for each item**:

```ts
for (const bill of bills) {
  console.log("Bill: " + bill.toFixed(2));
}
```

Each time round, `bill` holds the next item. To add everything up, keep a running total in a `let`:

```ts
let sum = 0;
for (const bill of bills) {
  sum = sum + bill;
}
```

## Objects

An **object** groups related values, each with a name (a **property**):

```ts
const order = { item: "Pizza", price: 12.5, quantity: 2 };
console.log(order.item);    // "Pizza"
```

Read a property with a dot: `order.price`. Almost everything an app shows, such as a user, a message or a product, is stored as an object.
