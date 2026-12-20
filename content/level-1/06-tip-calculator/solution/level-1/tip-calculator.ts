export {}; // Leave this line alone.

// PROJECT: Tip calculator
// Run with:  node tip-calculator.ts   (from inside the level-1 folder)
//
// When it works, it prints:
//   Bill: 62.40
//   Tip (15%): 9.36
//   Total: 71.76
//   Each of 3 people pays: 23.92

function formatMoney(amount: number): string {
  return amount.toFixed(2);
}

function calculateTip(bill: number, percent: number): number {
  return bill * percent / 100;
}

function splitBill(total: number, people: number): number {
  return total / people;
}

// ---- The receipt: this part is finished. ----

const bill = 62.4;
const percent = 15;
const people = 3;

const tip = calculateTip(bill, percent);
const total = bill + tip;

console.log("Bill: " + formatMoney(bill));
console.log("Tip (" + percent + "%): " + formatMoney(tip));
console.log("Total: " + formatMoney(total));
console.log("Each of " + people + " people pays: " + formatMoney(splitBill(total, people)));

console.log("With a 20% tip: " + formatMoney(bill + calculateTip(bill, 20)));
