---
id: components
title: Your own components
level: 2
order: 3
summary: Build a reusable TaskItem component with props, in its own file, and use it in your app.
minutes: 25
outcomes:
  - Create a component in its own file
  - Pass information into it with props
  - Type the props with TypeScript
  - Import and use your component
---

## Why this matters

`<View>` and `<Text>` are components someone else made. Now you'll make your **own**. A to-do list shows the same kind of row many times, so you'll build that row once as a **`TaskItem`** component and reuse it.

## A component is a function

```tsx
type Props = {
  title: string;
};

export default function TaskItem({ title }: Props) {
  return <Text>{title}</Text>;
}
```

- It's a **function** whose name starts with a **capital letter**.
- It **returns** what to draw.
- **`Props`** describes the information it receives. Here, a `title` that must be a string.
- `{title}` inside the JSX shows that value on screen. Curly brackets mean "this is code, not text".
- **`export default`** lets other files use it.

## Using it

```tsx
import TaskItem from './components/TaskItem';

<TaskItem title="Buy milk" />
```

The `title="Buy milk"` part is a **prop**: you're passing "Buy milk" in as the `title`. If you forget it, or pass a number, VS Code underlines it in red, because the `Props` type says `title` must be a string.
