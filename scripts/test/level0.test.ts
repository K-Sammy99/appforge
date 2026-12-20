import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadLessons } from "../build-content.ts";
import { memoryFolder, runCheck } from "@appforge/checker";

// Real files from Expo's blank-typescript template (0BSD licence), used to make
// sure the Level 0 checks work against what learners actually get.
const APP = readFileSync(new URL("./fixtures/expo-blank-App.tsx", import.meta.url), "utf8");
const PKG = readFileSync(new URL("./fixtures/expo-blank-package.json", import.meta.url), "utf8");

test("a learner can finish all of Level 0 by following the solutions", async () => {
  const { lessons } = await loadLessons();
  const level0 = lessons.filter((l) => l.level === 0);
  assert.equal(level0.length, 5);

  const files: Record<string, string> = {};
  const tools: { node?: string; npm?: string } = {}; // nothing installed yet
  const app = () => files["my-first-app/App.tsx"];
  const setApp = (s: string) => (files["my-first-app/App.tsx"] = s);

  const actions: Record<string, () => void> = {
    // Lesson 1
    "create-file": () => (files["hello.txt"] = ""),
    "write-name": () => (files["hello.txt"] = "My name is Ama"),
    "create-folder": () => (files["notes/why.md"] = ""),
    "write-why": () => (files["notes/why.md"] = "I want to build an app that helps me study."),
    "edit-welcome": () => (files["welcome.md"] = files["welcome.md"].replace("TODO", "WhatsApp")),
    // Lesson 2
    mkdir: () => (files["terminal-practice/.keep"] = ""),
    "cd-and-mkdir": () => (files["terminal-practice/level-up/.keep"] = ""),
    "echo-file": () => (files["terminal-practice/note.txt"] = "hello"),
    "mv-rename": () => {
      files["terminal-practice/renamed.txt"] = files["terminal-practice/note.txt"];
      delete files["terminal-practice/note.txt"];
    },
    "cd-up": () => (files["back-home/.keep"] = ""),
    // Lesson 3
    install: () => (tools.node = "v26.15.1"),
    npm: () => (tools.npm = "11.4.2"),
    "versions-file": () => (files["versions.txt"] = "node v26.15.1\nnpm 11.4.2\n"),
    "hello-js": () => (files["hello.js"] = 'console.log("Hello from Node!");\n'),
    // Lesson 4
    create: () => {
      files["my-first-app/package.json"] = PKG;
      files["my-first-app/node_modules/expo/package.json"] = "{}";
      setApp(APP);
    },
    explore: () =>
      (files["notes/first-app.md"] = files["notes/first-app.md"].replace(
        "___",
        "Open up App.tsx to start working on your app!"
      )),
    "web-support": () =>
      (files["my-first-app/package.json"] = PKG.replace(
        '"react-native": "0.88.2"',
        '"react-native": "0.88.2",\n    "react-native-web": "~0.22.0",\n    "react-dom": "19.3.0"'
      )),
    run: () => (files["notes/first-app.md"] = files["notes/first-app.md"].replace("___", "browser")),
    // Lesson 5
    "change-text": () =>
      setApp(app().replace("Open up App.tsx to start working on your app!", "Hello from Ama's first app!")),
    background: () => setApp(app().replace("backgroundColor: '#fff'", "backgroundColor: 'skyblue'")),
    "second-text": () =>
      setApp(app().replace("</Text>\n", "</Text>\n      <Text>I built this myself.</Text>\n")),
    "title-style": () =>
      setApp(
        app()
          .replace("<Text>Hello", "<Text style={styles.title}>Hello")
          .replace("  },\n});", "  },\n  title: {\n    fontSize: 28,\n    fontWeight: 'bold',\n  },\n});")
      ),
    "break-fix": () => setApp("// I fixed my first error\n" + app()),
  };

  for (const lesson of level0) {
    for (const [rel, text] of Object.entries(lesson.starter)) files[rel] ??= text;
    for (const step of lesson.steps) {
      const before = await runCheck(step.check, memoryFolder(files, tools));
      assert.equal(before.passed, false, `${lesson.id}/${step.id} passed before the learner did anything`);
      assert.ok(actions[step.id], `no simulation for ${lesson.id}/${step.id}`);
      actions[step.id]();
      const after = await runCheck(step.check, memoryFolder(files, tools));
      assert.equal(after.passed, true, `${lesson.id}/${step.id}: ${after.message}`);
    }
  }
});

test("common Level 0 mistakes get specific help", async () => {
  const { lessons } = await loadLessons();
  const step = (lessonId: string, stepId: string) =>
    lessons.find((l) => l.id === lessonId)!.steps.find((s) => s.id === stepId)!;

  // Made level-up in the wrong place (forgot cd).
  let r = await runCheck(step("the-terminal", "cd-and-mkdir").check, memoryFolder({ "level-up/.keep": "", "terminal-practice/.keep": "" }));
  assert.match(r.message, /before running cd/);

  // Node too old.
  r = await runCheck(step("install-node", "install").check, memoryFolder({}, { node: "v20.18.0" }));
  assert.match(r.message, /needs 22.13.0 or newer/);

  // Deleted the </Text> and didn't fix it.
  const broken = APP.replace("</Text>", "") + "\n// I fixed my first error";
  r = await runCheck(step("make-it-yours", "break-fix").check, memoryFolder({ "my-first-app/App.tsx": broken }));
  assert.equal(r.passed, false);

  // Colour left as white in a different spelling.
  r = await runCheck(
    step("make-it-yours", "background").check,
    memoryFolder({ "my-first-app/App.tsx": APP.replace("'#fff'", "'#FFFFFF'") })
  );
  assert.equal(r.passed, false);
});
