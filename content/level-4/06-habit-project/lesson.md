---
id: habit-project
title: "Project: Your habit tracker"
level: 4
order: 6
summary: Finish the habit tracker. Tick off today, show streaks with your tested code, delete habits, and commit the finished app.
minutes: 40
outcomes:
  - Update and delete rows in the database
  - Reuse tested logic inside an app
  - Work like a professional, test to commit
---

## Your Level 4 project

You have accounts, a protected database, and tested habit logic. Now put them together into an app you can actually use every day.

## Updating and deleting

```ts
await supabase.from('habits').update({ done_dates: newDates }).eq('id', habitId);
await supabase.from('habits').delete().eq('id', habitId);
```

`.eq('id', habitId)` means "only the row whose id equals habitId". **Always** narrow updates and deletes like this. And even if you forgot, your RLS policies would stop you touching anyone else's rows.

## Reusing your tested code

The streak rules you tested in Lesson 3 now live in `src/lib/habits.ts`. The app turns each database row into a `Habit` and asks `streak(habit, today)`, so the logic that runs in the app is exactly the logic your tests check.

## Finish like a professional

When everything works: run your tests one more time, look at `git status`, and **commit**.
