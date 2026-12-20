---
id: install-node
title: Install Node.js
level: 0
order: 3
summary: Install Node.js and npm, the tools that create and run your apps, and run your first line of JavaScript.
minutes: 20
outcomes:
  - Explain what Node.js and npm are
  - Install the LTS version of Node.js
  - Check a tool's version in the terminal
  - Run a JavaScript file with node
---

## Why this matters

Mobile apps in this course are written in **TypeScript**, a version of **JavaScript**. JavaScript was made for web browsers, so to use it on your own computer you need **Node.js**, a program that runs JavaScript outside the browser.

The tools that create your app, install add-ons and start it on your phone are all written in JavaScript, so they need Node.js too.

Node.js comes with **npm**, the Node Package Manager. Think of npm as an app store for code: other developers publish *packages* (ready-made pieces of code), and npm downloads them into your project.

## Which version?

The Node.js website offers an **LTS** version. LTS means *Long-Term Support*: it's the stable version that gets fixes for years. **Always choose LTS.** This course needs Node.js **22.18 or newer**, and any current LTS is newer than that.

## Installing

1. Go to the [Node.js download page](https://nodejs.org/en/download).
2. Make sure it shows **LTS** and your operating system (Windows, macOS or Linux).
3. Download the **installer**: a `.msi` file on Windows, a `.pkg` file on Mac.
4. Open it and click through. The default options are fine.

> **Important:** VS Code only notices new programs when it starts. After installing, **close VS Code completely** (File → Exit, or Cmd+Q on a Mac) and open it again.

On Linux, the download page shows commands to copy into your terminal instead of an installer.

## Checking it worked

Every developer tool can tell you its version. In the terminal, run:

```
node --version
npm --version
```

If you see numbers like `v26.15.1`, it's installed. If you see "not recognized" or "command not found", VS Code hasn't noticed it yet: close and reopen VS Code.

You can also click **Check my setup** at the bottom of the AppForge panel at any time.
