---
id: fast-lists
title: Fast lists with FlatList
level: 5
order: 2
summary: Swap ScrollView and map for FlatList, so your list stays smooth with hundreds of habits.
minutes: 25
outcomes:
  - Explain why long lists can make an app slow
  - Show a list with FlatList, keyExtractor and renderItem
  - Show a message when a list is empty
---

## Why this matters

People judge an app in seconds. If scrolling stutters, they leave. Phones are much slower than your computer, so **performance** matters most on mobile.

## The problem with ScrollView and map

Right now your list is:

```tsx
<ScrollView>
  {habits.map((row) => ( ...a card... ))}
</ScrollView>
```

That builds a card for **every** habit at once, even the ones far off the screen. With 5 habits that's fine. With 500 it's slow and uses lots of memory.

## FlatList only builds what you can see

`FlatList` draws the items near the screen and builds more as you scroll:

```tsx
<FlatList
  data={habits}
  keyExtractor={(row) => row.id}
  renderItem={renderHabit}
  ListEmptyComponent={<Text>No habits yet.</Text>}
/>
```

| Prop | What it does |
|---|---|
| `data` | The array to show |
| `keyExtractor` | Gives each item a unique key, like `key` did in `map` |
| `renderItem` | A function that draws one item. It gets `{ item }` |
| `ListEmptyComponent` | What to show when `data` is empty |

In Level 2 you showed your to-dos with `map`, which is perfect for short lists. For lists that can grow long, professional apps use `FlatList`.

## Other quick performance wins

- Don't do slow work (like big calculations) on every render.
- Load data once in `useEffect`, as you already do, not on every render.
- Test on a real phone, not just your fast computer.
