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
  // TODO: return the amount as text with exactly 2 decimals, like "9.36"
  return String(amount);
}

function calculateTip(bill: number, percent: number): number {
  // TODO: return the tip: percent % of the bill
  return 0;
}

function splitBill(total: number, people: number): number {
  // TODO: return how much each person pays
  return 0;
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
