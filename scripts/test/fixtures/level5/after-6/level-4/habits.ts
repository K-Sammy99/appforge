// Habit logic for your habit tracker. Tested in habits.test.ts.

export type Habit = {
  name: string;
  doneDates: string[]; // dates look like "2026-12-20"
};

export function daysDone(habit: Habit): number {
  return habit.doneDates.length;
}

export function isDoneOn(habit: Habit, date: string): boolean {
  return habit.doneDates.includes(date);
}

export function previousDay(date: string): string {
  const d = new Date(date + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

// Days in a row, counting back from today.
// If today isn't done yet, the streak still counts up to yesterday.
export function streak(habit: Habit, today: string): number {
  let count = 0;
  let day = isDoneOn(habit, today) ? today : previousDay(today);
  while (isDoneOn(habit, day)) {
    count = count + 1;
    day = previousDay(day);
  }
  return count;
}
