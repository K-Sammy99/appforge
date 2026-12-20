---
id: loading-and-errors
title: Loading and errors
level: 3
order: 4
summary: Show a spinner while data loads, and a helpful message when something goes wrong.
minutes: 25
outcomes:
  - Show a loading indicator while waiting
  - Catch errors with try, catch and finally
  - Handle "nothing found" separately from "something broke"
---

## Why this matters

The internet is slow sometimes, and sometimes it's missing. Right now, if you open a city with no connection or a typo in the name, your app shows… nothing. Users think it's broken.

Good apps always answer three questions: **Is it loading? Did it work? If not, why, and what can I do?**

## Loading state

Keep a boolean in state, and show a spinner while it's true:

```tsx
const [loading, setLoading] = useState(true);

{loading && <ActivityIndicator size="large" />}
```

## try, catch, finally

```ts
try {
  // things that might fail
} catch {
  // runs only if something above failed
} finally {
  // runs at the end either way
}
```

When `fetch` can't reach the internet, or your code does `throw new Error(...)`, the program jumps straight to `catch`, so you can show a friendly message instead of crashing. `finally` is the right place to turn the spinner off, because it runs **whether it worked or not**.

## Two kinds of problems

- **Nothing found** (a typo, like "Acrra"): not a crash. `findCity` returns `null`, so tell the user.
- **Something broke** (no internet, server down): `catch` handles it.
