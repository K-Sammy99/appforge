export {}; // Leave this line alone.

// Run with:  node types.ts   (from inside the level-1 folder)

const item: string = "Coffee";
const price: number = 4.5;
const paid: boolean = true;

console.log(item, price, paid);

const quantity: number = 3;
console.log("Total: " + (price * quantity).toFixed(2));

const tableNumber: number = 12;
console.log("Table " + tableNumber);
