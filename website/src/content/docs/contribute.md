---
title: Help make AppForge
description: How to report problems, suggest resources and write lessons.
---

AppForge is open source and gets better with every report.

## Report a problem

Something confusing, broken, or a link that doesn't work? [Open an issue](https://github.com/K-Sammy99/appforge/issues) and tell us which lesson and step. Confusing instructions are bugs too.

## Suggest a resource

Found a great **free** video or guide that explains something well? Open an issue with the link and the lesson it fits. Every link is checked by a person before it's added.

## Write or improve a lesson

Each lesson is a folder in [`content/`](https://github.com/K-Sammy99/appforge/tree/main/content) with three parts:

| File | What it holds |
|---|---|
| `lesson.md` | The explanation, written in Markdown |
| `steps.yaml` | The steps: task, check, hints, solution and "still stuck?" links |
| `starter/` | Files copied into the learner's practice folder |

Run `npm run validate` from the repository root to check your lesson before opening a pull request. The validator catches mistakes such as a step that already passes before the learner does anything.

### Writing guidelines

- Explain every new word before you use it.
- One idea per step. If a step needs two hints just to understand the task, split it.
- Hints go from a nudge, to where to look, to almost the answer.
- Link only free resources, record the date you checked them, and never copy their content.
