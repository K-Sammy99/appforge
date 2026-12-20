---
id: git-basics
title: "Git: save points for your code"
level: 4
order: 1
summary: Install Git, start your habit tracker project, and save your work as commits you can always go back to.
minutes: 30
outcomes:
  - Explain what Git and a commit are
  - Tell Git who you are
  - Save changes with git add and git commit
  - Read your project's history with git log
---

## Why this matters

Professional developers never lose work, because they use **Git**. Git keeps a history of your project as a series of **commits**: save points with a short message describing what changed. Broke something? Go back. Want to see what you changed yesterday? Look at the history.

Level 4 is about working like a professional. You'll build a **habit tracker with accounts and a real database**, and use Git from the very first minute.

## The three commands you'll use most

```
git status                      # what has changed since the last commit?
git add -A                      # choose all changes to include in the next commit
git commit -m "Add app title"   # save them, with a message
```

Then `git log --oneline` shows your history, newest first.

## Good commit messages

A commit message says **what the change does**, in a few words: *"Add sign-in screen"*, *"Fix streak count"*. Not *"stuff"* or *"changes"*. You'll thank yourself later.

## Git and GitHub

**Git** runs on your computer. **GitHub** is a website where people store Git projects online and work on them together. This course's own code lives on GitHub. In this lesson you'll use Git on your own computer only.
