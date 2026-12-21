---
id: delete-account
title: Let people delete their account
level: 5
order: 4
summary: Both app stores require apps with accounts to let people delete them. Add a safe database function and a two-tap Delete my account button.
minutes: 35
outcomes:
  - Explain the app store rules on account deletion
  - Write a security definer function safely
  - Call a database function from the app with rpc
---

## Why this matters

People should be able to take their data back. The app stores agree:

- **Apple:** apps that let people create an account must also let them **start deleting it inside the app**.
- **Google Play:** apps that let people create an account must offer deletion **in the app and on a web page**, so someone who already uninstalled your app can still ask.

Your habit tracker has accounts, so it needs this before you publish.

## Why the app can't just delete the user

Accounts live in Supabase's `auth.users` table. Signed-in users can't touch that table, which is good. Only something with more power can delete from it.

The **secret key** has that power, but it must **never** go in an app. Instead you'll write a small **database function** that runs with more power, but only ever does one safe thing: delete the account of **whoever is calling it**.

```sql
create or replace function public.delete_my_account()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from auth.users where id = (select auth.uid());
$$;
```

| Line | Why |
|---|---|
| `security definer` | Runs with the power of whoever created it (you), not the caller |
| `set search_path = ''` | Stops a trick where someone makes the function use the wrong table. Always add it with `security definer` |
| `where id = (select auth.uid())` | Only ever the caller's own account |

Then you decide who may call it: signed-in users only.

When the user is deleted, their habits go too, because Level 4's table said `on delete cascade`.

## Calling it from the app

```tsx
const { error } = await supabase.rpc('delete_my_account');
```

`rpc` means "run this database function".

## Don't delete by accident

Deleting an account can't be undone. Your button asks for a **second tap**: the first tap changes the text to *"Tap again to delete your account forever"*.
