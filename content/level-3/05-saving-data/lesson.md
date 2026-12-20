---
id: saving-data
title: Saving data on the device
level: 3
order: 5
summary: Remember the user's favourite cities with AsyncStorage, so they're still there next time.
minutes: 25
outcomes:
  - Install a package with npx expo install
  - Save and load data with AsyncStorage
  - Turn lists into text and back with JSON.stringify and JSON.parse
---

## Why this matters

State lives only while the app is open. Close it, and your list is gone. To remember things **between visits**, an app saves them on the device.

## AsyncStorage

**AsyncStorage** is a simple, permanent key–value store that works on Android, iPhone and the web (in the browser it uses the browser's storage). Think of it as labelled drawers: you put text in a drawer with a name, and get it back by that name later.

```ts
await AsyncStorage.setItem('favorite-cities', text);  // put text in the drawer
const text = await AsyncStorage.getItem('favorite-cities');  // get it back, or null if empty
```

Both are **async**, because storage takes a moment, so you `await` them.

## Lists → text → lists

AsyncStorage stores only **text**. To save a list, turn it into JSON text first, and back when loading:

```ts
JSON.stringify(['Accra', 'Lima'])   // '["Accra","Lima"]'
JSON.parse('["Accra","Lima"]')      // ['Accra', 'Lima']
```

## Not for secrets

AsyncStorage isn't encrypted. It's fine for preferences and favourites, but **never** for passwords or private data. You'll learn secure options in Level 4.
