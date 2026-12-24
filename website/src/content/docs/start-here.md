---
title: Start here
description: Install VS Code and the AppForge extension, then start your first lesson. No experience needed.
---

You need a computer (Windows, Mac or Linux) and an internet connection. A phone is useful from Level 0 onwards, for seeing your apps run, but you don't need one to start.

## 1. Install VS Code

VS Code is a free program for writing code. AppForge runs inside it.

1. Go to the [VS Code download page](https://code.visualstudio.com/download).
2. Click the download for your computer: **Windows**, **Mac** or **Linux**.
3. Open the file you downloaded and follow the installer. The default options are fine.
4. Open **Visual Studio Code**.

:::tip[Prefer a video?]
Watch [Getting started with Visual Studio Code](https://www.youtube.com/watch?v=f8_uF_IDV50) on the official VS Code YouTube channel.
:::

## 2. Install the AppForge extension

An *extension* adds features to VS Code. While AppForge is in early preview, you install it from a file:

1. Download **[appforge.vsix](https://github.com/K-Sammy99/appforge/releases/latest/download/appforge.vsix)**. Your browser may ask whether to keep it: choose **Keep**.

   :::caution[Don't double-click the file]
   On Windows, double-clicking a `.vsix` file can open **Visual Studio's** installer instead of VS Code. It then fails with *"One or more extensions are for Visual Studio Code"*. Visual Studio is a different program. Close that window and install from inside VS Code, as below.
   :::

2. In VS Code, open the **Extensions** view: click the icon made of four squares on the left edge, or press `Ctrl+Shift+X` (`Cmd+Shift+X` on a Mac).
3. Click the **⋯** (More actions) button at the top of the Extensions view, then **Install from VSIX...**
4. Choose the `appforge.vsix` file you downloaded.

**Prefer typing a command?** In VS Code, open the terminal (**View > Terminal**), go to the folder with the file (for example `cd Downloads`), and run:

```
code --install-extension appforge.vsix
```

Soon you'll also be able to search for "AppForge" in the Extensions view and click **Install**.

## 3. Start your first lesson

1. Click the **AppForge** icon on the left edge of VS Code (an anvil with `< >` above it).
2. Click **Create my practice folder** and choose where to put it. Your **Documents** folder is a good place.
3. VS Code reloads and opens your practice folder. The first lesson, **Meet VS Code**, appears in the AppForge panel.

From here, AppForge guides you. Read each step, do it, and press **Check my work**.

## Or learn in your browser

Every lesson is also on this website, in full: the explanation, every step, hints, solutions, a quiz and links to videos. Tick each step as you finish it, and this website remembers your progress on this computer.

Each lesson also has a **practice page**, with no install at all. It has the lesson's steps, your files, a code editor and a **Check my work** button that runs the same checks as the extension. For app lessons, **Run my app** shows your app running in [Expo Snack](https://snack.expo.dev), Expo's free online player, with a QR code to open it on your phone. A few steps need a real terminal (installing Node.js, Git): those are marked **VS Code**. Open a practice page from the top of any lesson.

You can switch between VS Code, the lesson pages and the practice pages at any time.

[Go to the course](/course/)

## What Level 0 covers

1. **Meet VS Code**: files, folders and saving
2. **The terminal**: typing commands
3. **Install Node.js**: the tool that builds your apps (AppForge guides you through it)
4. **Create your first app**: and see it in your browser or on your phone
5. **Make it yours**: change words, colours and text, and fix your first error

By the end you'll have your own app running. No phone? No problem: every lesson works with your web browser.

## Something went wrong?

- **"One or more extensions are for Visual Studio Code" or "Install Failed".** You opened the file with Visual Studio, not VS Code. Close it and follow step 2 from inside VS Code.
- **I can't find "Install from VSIX".** Make sure you're in the Extensions view, then look for the **⋯** at the top of it, not at the top of the VS Code window.
- **The AppForge icon isn't there.** Press `Ctrl+Shift+P` (`Cmd+Shift+P` on a Mac), type **AppForge: Start Learning**, and press Enter.
- **A lesson says Node.js isn't found, but I installed it.** Quit VS Code completely and reopen it. Then click **Check my setup** at the bottom of the AppForge panel.
- **My phone won't open my app.** Use the browser instead (press **w** in the terminal where your app is running). Expo Go on phones only runs the newest Expo version, and on iPhone it may not work at all.
- **Something else.** [Open an issue on GitHub](https://github.com/K-Sammy99/appforge/issues) and describe what happened. Screenshots help.
