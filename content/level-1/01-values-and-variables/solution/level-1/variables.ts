export {}; // Leave this line alone: it keeps the names in this file separate from your other files.

// Run this file in the terminal, from inside the level-1 folder:
//   node variables.ts

console.log("Hello, I'm Ama!");

const name = "Ama";
console.log("My name is " + name);

const bill = 62.4;
const tipPercent = 15;
const tip = bill * tipPercent / 100;
console.log("Tip:", tip);

let total = bill;
total = total + tip;
console.log("Total: " + total.toFixed(2));

console.log(`${name} owes ${total.toFixed(2)}`);
