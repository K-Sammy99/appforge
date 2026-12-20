---
id: accounts
title: Accounts with Supabase
level: 4
order: 4
summary: Create a free Supabase project, connect your app to it safely, and let people create an account and sign in.
minutes: 40
outcomes:
  - Explain what a backend is and what Supabase provides
  - Keep project settings in .env.local, out of Git
  - Tell a publishable key from a secret key
  - Sign people up and in, and react when that changes
---

## Why this matters

So far everything your apps saved stayed on one device. Real apps let you **sign in** and see **your** data on any phone or computer. That needs a **backend**: a server with a database that your app talks to over the internet.

**Supabase** gives you a backend without writing server code: user accounts, a Postgres database, and an API, with a **free plan**. (Free projects pause after a week without use; you can restore them from the Supabase dashboard.)

## Keys: which ones are safe?

Your project has two kinds of keys:

| Key | Starts with | Where it goes |
|---|---|---|
| **Publishable key** | `sb_publishable_` | In your app. It's designed to be public, and anyone can see it. |
| **Secret key** | `sb_secret_` | **Never** in an app. Only on servers you control. It can bypass all security. |

The publishable key is safe only because your database will have **security rules** (next lesson). That's how Supabase is designed.

## .env.local

Settings like your project's address go in a file called **`.env.local`** in your project folder. Variables starting with `EXPO_PUBLIC_` can be read in your app as `process.env.EXPO_PUBLIC_...`. Your project's `.gitignore` already lists `.env*.local`, so these settings are **never committed** to Git.

## Signing in

```ts
await supabase.auth.signUp({ email, password });              // create an account
await supabase.auth.signInWithPassword({ email, password });  // sign in
await supabase.auth.signOut();                                // sign out
```

`onAuthStateChange` tells your app whenever someone signs in or out, so the screen can switch.

## About confirmation emails

New accounts must confirm their email by clicking a link. While you're learning, Supabase's built-in email sender only delivers to **the email address of your own Supabase account**, and only a few emails per hour. So sign up in your app **with the same email you used for Supabase**.
