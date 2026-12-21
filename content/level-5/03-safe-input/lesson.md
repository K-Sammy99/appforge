---
id: safe-input
title: Never trust input
level: 5
order: 3
summary: Limit what people can type, then make the database enforce the same rule, because anyone can skip your app and call the database directly.
minutes: 30
outcomes:
  - Limit input in the app with maxLength and a clear message
  - Explain why the database must check data too
  - Add a check constraint in SQL
---

## Why this matters

Once your app is public, some people will try things you never expected: pasting a whole book into the habit name, or sending data without using your app at all. **Security** means planning for that.

## Two places to check

1. **In the app**: helps honest people. A friendly limit and a clear message.
2. **In the database**: stops everyone else. Your publishable key is inside your app, and anyone can find it and call Supabase directly, skipping your app's checks.

So the rule *"a habit name is 1 to 60 characters"* goes in both places. The app check is for **comfort**. The database check is for **safety**.

## In the app

```tsx
const MAX_NAME_LENGTH = 60;

<TextInput maxLength={MAX_NAME_LENGTH} ... />
```

`maxLength` stops typing at 60 characters. Pasted text can still be odd, so `addHabit` checks the length too and shows a message.

## In the database

A **check constraint** is a rule the database tests on every insert and update:

```sql
alter table public.habits
  add constraint habit_name_length check (char_length(name) between 1 and 60);
```

Anything that breaks it is refused with *"violates check constraint"*, whoever sends it.

## You already did the big one

In Level 4 you used **Row Level Security**, so nobody can read or change other people's habits. And you kept the **secret key** out of your app. Those two habits (RLS on every table, secret keys never in the app) prevent the most common data leaks in real apps.
