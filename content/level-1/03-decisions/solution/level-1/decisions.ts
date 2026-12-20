export {}; // Leave this line alone.

// Run with:  node decisions.ts   (from inside the level-1 folder)

let tipPercent: number = 5;

// Write your if / else below this line.
if (tipPercent >= 20) {
  console.log("Generous tip!");
} else if (tipPercent < 10) {
  console.log("That's a small tip.");
} else {
  console.log("Thanks!");
}

if (tipPercent === 0) {
  console.log("No tip this time.");
} else {
  console.log("Tip added: " + tipPercent + "%");
}
