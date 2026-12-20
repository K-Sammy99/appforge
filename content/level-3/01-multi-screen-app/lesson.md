---
id: multi-screen-app
title: An app with screens
level: 3
order: 1
summary: Create the project for your weather app with Expo Router, clear out the example code, and name your first screen.
minutes: 25
outcomes:
  - Create an app that uses Expo Router
  - Explain how files in src/app become screens
  - Set a screen's title in the layout
---

## Why this matters

Real apps have more than one screen: a home screen, a details screen, a settings screen. In Level 3 you'll build a **weather app** with several screens that loads live weather from the internet and remembers your favourite cities.

## Expo Router: files are screens

This time you'll use Expo's **default** template, which includes **Expo Router**. Its big idea:

> **Every file in the `src/app` folder is a screen.**

| File | Screen address |
|---|---|
| `src/app/index.tsx` | `/` (the home screen) |
| `src/app/about.tsx` | `/about` |
| `src/app/city/[name].tsx` | `/city/Accra`, `/city/Paris`… (one file for any city) |

`src/app/_layout.tsx` is special: it's not a screen. It decides how the screens fit together. With a **`Stack`**, each new screen slides in on top of the last, with a back button, like most phone apps.

## Starting clean

The default template comes with example screens. Its own **reset** script clears them out and leaves a clean two-file app. Everything else your app needs goes in other folders inside `src`.

## Phone or browser?

Everything in Level 3 works in the browser. If you use a phone with Expo Go, the template picks a version that matches Expo Go for you.
