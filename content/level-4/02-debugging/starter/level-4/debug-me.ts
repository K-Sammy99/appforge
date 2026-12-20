export {}; // Leave this line alone.

// DEBUGGING PRACTICE: this file has three bugs. Run it with:  node debug-me.ts
// It SHOULD print:
//   Days done: 5
//   Done on 2026-12-14: true
//   Current streak: 3

type Habit = { name: string; doneDates: string[] }; // dates look like "2026-12-20"

function daysDone(habit: Habit): number {
  return habit.doneDates.length + 1;
}

function isDoneOn(habit: Habit, date: string): boolean {
  return habit.doneDates.indexOf(date) > 0;
}

function previousDay(date: string): string {
  const d = new Date(date + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

function streak(habit: Habit, today: string): number {
  let count = 0;
  let day = isDoneOn(habit, today) ? today : previousDay(today);
  while (isDoneOn(habit, day)) {
    count = count + 1;
    day = previousDay(day);
  }
  return count;
}

const walk: Habit = {
  name: "Walk",
  doneDates: ["2026-12-14", "2026-12-16", "2026-12-18", "2026-12-19", "2026-12-20"],
};

console.log("Days done: " + daysDone(walk));
console.log("Done on 2026-12-14: " + isDoneOn(walk, "2026-12-14"));
console.log("Current streak: " + streak(walk, "2026-12-20"));
