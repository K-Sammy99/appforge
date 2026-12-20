---
id: the-terminal
title: The terminal
level: 0
order: 2
summary: Type commands to make folders and files, move around, and rename things, the way developers do.
minutes: 20
outcomes:
  - Open the terminal inside VS Code
  - Make folders and files with commands
  - Move into and out of folders with cd
  - Rename a file with mv
---

## Why this matters

So far you've clicked buttons to make files. Developers also use the **terminal**: a window where you *type* instructions, called **commands**, and the computer carries them out.

It looks old-fashioned, but it's how you'll create apps, install tools, and start your app on your phone. Most of the tools you'll use in this course have no buttons at all, only commands.

## Opening the terminal

In VS Code, use the menu **Terminal → New Terminal**, or press **Ctrl+`** (the key above Tab; on a Mac it's **Ctrl+`** too).

A panel opens at the bottom with a line that ends in something like `>` or `$` or `%`. That's the **prompt**: the computer waiting for you to type. The text before it shows the **folder you're in**. It starts in your practice folder.

```
PS C:\Users\Ama\Documents\appforge-practice>        ← Windows
ama@laptop appforge-practice %                       ← Mac
```

Type a command and press **Enter** to run it.

## Your first commands

These work in the Windows terminal (PowerShell), on Mac and on Linux:

| Command | What it does | Example |
|---|---|---|
| `ls` | **L**i**s**t what's in the current folder | `ls` |
| `mkdir name` | **M**a**k**e a **dir**ectory (a folder) | `mkdir photos` |
| `cd name` | **C**hange **d**irectory: go into a folder | `cd photos` |
| `cd ..` | Go back up one folder (`..` means "the folder above") | `cd ..` |
| `echo text > file` | Write text into a new file | `echo hi > a.txt` |
| `mv old new` | **M**o**v**e or rename | `mv a.txt b.txt` |

The terminal and the Explorer show **the same files**. Anything you make with a command appears in the Explorer too.

> **Tip:** Press **Tab** while typing a file or folder name and the terminal finishes it for you. Press the **↑** key to bring back the last command.

## Don't panic

If you see red text, nothing is broken. The computer is telling you it didn't understand. Read it, check your spelling and spaces, and try again.
