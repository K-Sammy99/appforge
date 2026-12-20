---
id: lists
title: Lists from data
level: 2
order: 4
summary: Keep your tasks in an array of objects and draw the list from it with map.
minutes: 20
outcomes:
  - Describe your data with a TypeScript type
  - Store many items as an array of objects
  - Turn an array into components with map
  - Give each item a key
---

## Why this matters

Real apps don't type out every row by hand. They keep **data**, such as a list of tasks, and draw the screen *from* that data. Change the data and the screen follows.

## Data: an array of objects

You met arrays and objects in Level 1. A task list is an **array of task objects**:

```tsx
type Task = { id: string; title: string; done: boolean };

const startingTasks: Task[] = [
  { id: '1', title: 'Buy milk', done: false },
  { id: '2', title: 'Call Grandma', done: true },
];
```

The `Task` type is a promise: every task has an id, a title and a done flag.

## From data to screen: map

`.map` turns each item of an array into something else. Here, each task becomes a `TaskItem`:

```tsx
{startingTasks.map((task) => (
  <TaskItem key={task.id} title={task.title} />
))}
```

The curly brackets `{ }` around it mean "run this code here".

## Why key?

React needs a **key** on each item in a list: a value that's different for every item, like the task's `id`. It uses the key to keep track of which row is which when the list changes. Forget it and you'll see a warning in the terminal.
