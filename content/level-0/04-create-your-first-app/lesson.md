---
id: create-your-first-app
title: Create your first app
level: 0
order: 4
summary: Create a real mobile app project with Expo, and see it running in your browser or on your phone.
minutes: 30
outcomes:
  - Create a new app with create-expo-app
  - Recognise the main files in an app project
  - Start the app and open it in a browser or on a phone
---

## Why this matters

This is the moment you've been working towards: a real app, made by you, running.

You'll use **Expo**, a free set of tools for building apps with **React Native**. React Native lets you write one app in TypeScript that runs on **Android**, **iPhone** and the **web**.

## What happens when you create an app

One command, `create-expo-app`, does a lot of work:

1. It makes a new folder for your app.
2. It copies in starter files: a tiny app that already works.
3. It uses **npm** to download the packages your app needs into a folder called `node_modules`. This takes a few minutes the first time.

The important files are:

| File or folder | What it is |
|---|---|
| `App.tsx` | **Your app.** The code for what appears on screen. You'll change it in the next lesson. |
| `package.json` | The list of packages your app uses, and its settings |
| `node_modules/` | The downloaded packages. Huge; you never edit it. |
| `assets/` | Pictures such as your app icon |

## Three ways to see your app

When your app is running, Expo shows a **QR code** in the terminal. Then:

- **In your web browser** (works on every computer): press **w** in the terminal.
- **On an Android phone:** install **Expo Go** from the Google Play Store, then scan the QR code with Expo Go. Your phone and computer must be on the **same Wi-Fi**.
- **On an iPhone:** Apple's rules have made Expo Go on iPhone complicated, and it may not work for the newest version of Expo. Try it if you like. If you see an error, use the browser instead. **Everything in this course works in the browser.**

> **"Project is incompatible with this version of Expo Go"?** Expo Go from the app stores only runs the newest version of Expo, and a new version comes out every few months. Use the browser, or see Expo's guide in the links at the end of this lesson.

## Stopping your app

The app keeps running in the terminal while you work. To stop it, click in that terminal and press **Ctrl+C**.
