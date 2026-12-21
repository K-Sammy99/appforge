---
id: accessible-app
title: An app everyone can use
level: 5
order: 1
summary: Make your habit tracker work with screen readers. Give every button a role and a clear label, and make small targets easier to tap.
minutes: 30
outcomes:
  - Explain what a screen reader needs from your app
  - Add roles, labels and checked state to buttons
  - Make small buttons easier to tap
---

## Why this matters

Welcome to Level 5, the last level. You'll take the habit tracker you built in Level 4 and get it **ready to publish**. Before strangers use your app, it should work for everyone. That includes people who use a **screen reader**: VoiceOver on iPhone, TalkBack on Android, or a screen reader in the browser. A screen reader speaks out what's on screen, and the person moves around by swiping or with a keyboard.

A screen reader needs three things for each control:

| What | Example | Prop |
|---|---|---|
| **Role**: what kind of thing is it? | a checkbox, a button | `role="checkbox"` |
| **Label**: what is it called? | "Drink water, 3 day streak" | `aria-label="..."` |
| **State**: is it on or off? | checked | `aria-checked={done}` |

Right now a habit row is just a tappable box. A screen reader says something like *"Drink water. 3 day streak"*. It doesn't say you can tick it, or whether it's done today.

## The props

React Native understands the same accessibility props as the web, so one set of props works on iPhone, Android and in the browser:

```tsx
<Pressable
  onPress={() => toggleToday(row)}
  role="checkbox"
  aria-checked={done}
  aria-label={`${row.name}, ${streakText}`}>
```

Now it says *"Drink water, 3 day streak, checkbox, checked"*.

You may also see `accessibilityRole`, `accessibilityLabel` and `accessibilityState` in older tutorials. They still work. `role` and the `aria-*` props are the newer names, and they match what web developers use.

## Small targets

Your **Delete** text is small and hard to hit with a thumb. `hitSlop={12}` makes the tappable area 12 points bigger on every side, without changing how it looks.

## Colour contrast

Grey text that's too light is hard to read for many people. Text should have a contrast ratio of at least **4.5 to 1** against its background. `#777` on white is just below that. `#555` passes easily.

## Try it yourself

- **On a phone:** turn on VoiceOver (iPhone: Settings > Accessibility) or TalkBack (Android: Settings > Accessibility), then swipe through your app.
- **In the browser:** press **Tab** to move between controls, and **Space** to press one.
