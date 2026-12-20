---
id: layout
title: Layout with Flexbox
level: 2
order: 2
summary: Arrange things on screen with padding, rows and columns, and build the app's header.
minutes: 25
outcomes:
  - Add space with padding and margin
  - Put things side by side with flexDirection row
  - Spread and align items with justifyContent and alignItems
---

## Why this matters

Every screen is boxes inside boxes. **Flexbox** is the set of style rules that decides where each box goes. Learn a handful of them and you can build almost any layout.

## Boxes: View

A `<View>` is an invisible box that holds other things. You've seen one already, `styles.container`, which fills the screen.

## Space

- **`padding`**: space *inside* a box, between its edge and its contents. `paddingTop`, `paddingHorizontal` and so on set just some sides.
- **`margin`**: space *outside* a box, pushing other boxes away.
- **`gap`**: space *between* the items inside a box.

## Direction

In React Native, things inside a View stack **top to bottom** by default (a **column**). To put them **side by side**, use:

```tsx
flexDirection: 'row',
```

## Spreading and aligning

| Style | Works along… | Common values |
|---|---|---|
| `justifyContent` | the direction (across a row) | `'flex-start'`, `'center'`, `'space-between'` |
| `alignItems` | the other way (up and down in a row) | `'flex-start'`, `'center'`, `'stretch'` |

`justifyContent: 'space-between'` pushes the first item to one end and the last to the other, which is perfect for a header with a title on the left and a counter on the right.
