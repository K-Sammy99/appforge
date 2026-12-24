# AppForge

**A free course that teaches you to build mobile apps from scratch, right inside VS Code.**

AppForge is a VS Code extension plus a website. The extension opens lessons beside your code, tells you exactly what to do, checks your work, and gives hints when you're stuck. Every step also links to free videos and guides that explain the same idea another way.

- 🌐 **Website:** https://appforge-henna.vercel.app
- 🧩 **Install the extension:** see [Start here](https://appforge-henna.vercel.app/start-here/)
- 🖥️ **Or practise in your browser:** every lesson has a practice page (`/practice/<lesson>/`) with an editor, the same "Check my work" checks as VS Code, and a live preview of your app through [Expo Snack](https://snack.expo.dev), which you can also open on your phone. Steps that need a terminal are marked "VS Code".
- 💸 **Free forever.** No accounts, no tracking: progress stays on your computer. (The live preview sends that app's code to Expo Snack to run it, and says so.)

> **Status:** all six levels (35 lessons) are ready, from installing VS Code to publishing your app.

## The course

| Level | You learn | You build |
|---|---|---|
| 0 | VS Code, files, the terminal, your tools | Your first app running on your phone |
| 1 | TypeScript basics | Tip calculator |
| 2 | Screens, styling, lists, forms | To-do app |
| 3 | Navigation, APIs, storage, device features | Weather or expense app |
| 4 | Accounts, databases, testing, Git | Habit tracker |
| 5 | Performance, security, publishing | Your own app, in the app stores |

The course teaches **React Native with Expo**, in **TypeScript**.

## How the repository is organised

```
content/                 The course. One folder per lesson:
  level-0/01-meet-vscode/
    lesson.md            Explanation (Markdown with a YAML header)
    steps.yaml           Steps: task, check, hints, solution, "still stuck?" links
    starter/             Files copied into the learner's practice folder
packages/
  lesson-schema/         The lesson format and its validation rules
  checker/               Runs a step's checks against the learner's files
extension/               The VS Code extension
website/                 The website (Astro Starlight), deployed on Vercel
scripts/build-content.ts Validates lessons and generates the extension's data and the website's lesson pages
```

Lessons are written once in `content/`. The build turns them into the extension's lesson data and the website's pages, so the two never disagree.

## Developing

Requires Node.js 20 or newer.

```bash
npm install
npm run check:all          # validate lessons, run tests, type-check
npm run package:extension  # builds extension/appforge.vsix
npm run build:website      # builds website/dist
npm run dev --workspace website   # website at http://localhost:4321 (run build:content first)
```

To try the extension: open the repo in VS Code, run `npm run package:extension`, then install `extension/appforge.vsix` from inside VS Code (Extensions → ⋯ → Install from VSIX..., or `code --install-extension extension/appforge.vsix`). Don't double-click the file on Windows: that can open Visual Studio's installer, which refuses VS Code extensions.

### How checks work

Checks are declarative rules in `steps.yaml` (for example `fileExists`, `fileContains`, `fileMatches`, `minLength`), not scripts. The extension never runs code from a lesson, and paths can't leave the learner's practice folder. `npm run validate` rejects a lesson if any step would already pass with only the starter files.

### Releasing the extension

Push a tag such as `v0.1.0` (or run the **Release extension** workflow from the Actions tab). GitHub Actions builds `appforge.vsix` and attaches it to a GitHub Release. The website's download link always points to the latest release.

## Contributing

Reports, resource suggestions and lessons are welcome. See [Help make AppForge](https://appforge-henna.vercel.app/contribute/).

## Licence

Code: [MIT](LICENSE). Lesson content in `content/`: [CC BY 4.0](content/LICENSE.md). Linked external resources belong to their creators and are only linked, never copied.
