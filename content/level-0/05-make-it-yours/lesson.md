---
id: make-it-yours
title: Make it yours
level: 0
order: 5
summary: Change your app's words, colours and text size, add to the screen, and fix your first error.
minutes: 25
outcomes:
  - Read the building blocks of App.tsx
  - Change text and styles and see the result instantly
  - Add a new element to the screen
  - Read an error message and fix it
---

## Why this matters

Your app works. Now you'll make it *yours*, and learn the loop every developer repeats all day: **change the code, save, look at the result.**

## Reading App.tsx

Here's the part of `App.tsx` that draws the screen, with notes:

```tsx
export default function App() {
  return (
    <View style={styles.container}>          // a box that holds everything
      <Text>Open up App.tsx to start…</Text>  // words on the screen
      <StatusBar style="auto" />             // the phone's clock and battery bar
    </View>
  );
}
```

The things in angle brackets, like `<View>` and `<Text>`, are **components**: building blocks of the screen. Most come in pairs. `<Text>` *opens* and `</Text>` (with a slash) *closes*, and whatever is between them goes inside.

Below that is the **style sheet**, which controls how things look:

```tsx
const styles = StyleSheet.create({
  container: {
    flex: 1,                  // fill the whole screen
    backgroundColor: '#fff',  // white background
    alignItems: 'center',     // centre things left-to-right
    justifyContent: 'center', // centre things top-to-bottom
  },
});
```

`'#fff'` is a **colour code**: `#` followed by numbers and letters that describe a colour. You can also use names like `'tomato'` or `'skyblue'`.

## Instant updates

While your app is running, **every time you save** `App.tsx` the app updates by itself in a second or two. This is called **Fast Refresh**. If it doesn't update, check you saved, and that the app is still running (**▶ Run my app**, then **w**).

## Errors are normal

When the code has a mistake, the app shows a **red or grey error screen**, and the terminal shows the same message. It usually names the file and the **line number**. Read it, go to that line, fix it, save. Every developer sees errors many times a day.
