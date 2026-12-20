---
id: state
title: State and buttons
level: 2
order: 5
summary: Make your app react to taps by keeping the tasks in state, adding tasks with a button, and ticking them off.
minutes: 30
outcomes:
  - Store changing data with useState
  - Update state when a button is pressed
  - Pass a function into a component as a prop
  - Change a style depending on the data
---

## Why this matters

So far your app shows the same thing every time. Real apps **change**: you tap, and something happens. Values that change while the app runs live in **state**.

## useState

```tsx
import { useState } from 'react';

const [tasks, setTasks] = useState<Task[]>(startingTasks);
```

- `tasks` is the current value.
- `setTasks` is the function you call to change it.
- `startingTasks` is the value it starts with.

**Never change `tasks` directly.** Always call `setTasks` with the new value. Then React redraws the screen for you.

## Making a new list

To add a task, make a **new array** with everything from the old one, plus the new task. The `...` (spread) copies all the old items in:

```tsx
setTasks([...tasks, { id: '5', title: 'New task', done: false }]);
```

## Buttons

`Pressable` runs a function when tapped:

```tsx
<Pressable onPress={addTask}>
  <Text>Add</Text>
</Pressable>
```

Notice `onPress={addTask}` without brackets: you're *handing over* the function for later, not running it now.

## Styles that depend on data

A style can be a list. Falsy entries are ignored, so this adds a line-through only when `done` is true:

```tsx
<Text style={[styles.text, done && styles.done]}>
```
