export {}; // Leave this line alone.

// Run with:  node lists.ts   (from inside the level-1 folder)

// Write your code below this line.
const bills: number[] = [12.5, 30, 19.9];
console.log(bills.length + " bills");

for (const bill of bills) {
  console.log("Bill: " + bill.toFixed(2));
}

let sum = 0;
for (const bill of bills) {
  sum = sum + bill;
}
console.log("Sum: " + sum.toFixed(2));

const order = { item: "Pizza", price: 12.5, quantity: 2 };
console.log(order.item + " x" + order.quantity + " = " + (order.price * order.quantity).toFixed(2));
