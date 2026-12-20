---
id: todo-project
title: "Project: Your to-do app"
level: 2
order: 6
summary: Finish your to-do app. Type your own tasks, ignore blank ones, and show how many are left.
minutes: 35
outcomes:
  - Read typed text with a TextInput
  - Keep an input's text in state
  - Validate input before using it
  - Work out values from state, like a counter
---

## Your Level 2 project

Your app can add a task called "New task" and tick tasks off. To be truly useful, people need to **type their own tasks**. This project finishes the app.

## TextInput

`TextInput` is a box people can type into. To use what they type, keep it in state:

```tsx
const [text, setText] = useState('');

<TextInput value={text} onChangeText={setText} placeholder="Add a task" />
```

- `value={text}` shows what's in state.
- `onChangeText={setText}` updates the state on every key press.

This pattern, where the input shows state and typing updates state, is called a **controlled input**. Almost every form in every app works this way.

## Checking input

People press Add with an empty box, or just spaces. `text.trim()` removes spaces from both ends. If what's left is empty, do nothing:

```tsx
const title = text.trim();
if (title === '') return;
```

## Values you work out

You don't need to store "how many are left". Work it out from the tasks each time:

```tsx
const left = tasks.filter((t) => !t.done).length;
```

`filter` keeps only the items that match. Here, the ones that aren't done.

## When you're done

Use your app for real: add the things you need to do today. Then compare your code with the solution in the hints if you got stuck. There's more than one right way to write it.
