export {}; // Leave this line alone.

// Run with:  node functions.ts   (from inside the level-1 folder)

// Write your functions below this line.
function greet(name: string): string {
  return "Hello, " + name + "!";
}

console.log(greet("Ama"));
console.log(greet("Kofi"));

function calculateTip(bill: number, percent: number): number {
  return bill * percent / 100;
}

console.log(calculateTip(62.4, 15).toFixed(2));
console.log(calculateTip(100, 20).toFixed(2));

const formatMoney = (amount: number): string => amount.toFixed(2);

console.log("Tip: " + formatMoney(calculateTip(62.4, 15)));
