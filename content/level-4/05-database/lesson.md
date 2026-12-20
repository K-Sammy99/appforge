---
id: database
title: Your own database
level: 4
order: 5
summary: Create a habits table protected by Row Level Security, then load and add each user's habits from the app.
minutes: 40
outcomes:
  - Create a table with SQL
  - Protect data with grants and Row Level Security policies
  - Read and add rows with supabase-js
---

## Why this matters

Your app has accounts. Now it needs to **store each person's habits** so they can see them on any device, and so **nobody else can**. This is where most security mistakes in real apps happen, so you'll do it properly.

## Tables and SQL

A database keeps data in **tables**: rows and columns, like a spreadsheet. You describe tables with **SQL**, the language databases speak. Your `habits` table has:

| Column | Holds |
|---|---|
| `id` | A unique ID for each habit |
| `user_id` | Who owns it, filled in automatically with the signed-in user |
| `name` | The habit, like "Drink water" |
| `done_dates` | A list of dates it was done |

## Three layers of protection

1. **Row Level Security (RLS)**: once it's turned on, the database refuses **every** row unless a policy allows it.
2. **A grant**: allows signed-in users to use the table through Supabase's API at all. New Supabase projects require this explicitly, and many older tutorials don't mention it.
3. **Policies**: rules like *"a user may only see rows where `user_id` is their own id"*. `auth.uid()` is the id of whoever is making the request.

Remember the publishable key is public. **These rules are what actually keep data private.** Without them, anyone could read everyone's habits.

## Reading and writing from the app

```ts
const { data, error } = await supabase.from('habits').select('id, name, done_dates');
await supabase.from('habits').insert({ name: 'Drink water' });
```

Every call returns `{ data, error }`. Always check `error`.
