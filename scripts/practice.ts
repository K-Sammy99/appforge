// Data for the browser practice app: for every lesson, the files the learner
// starts with and the files a learner who followed the lesson ends with.
//
// The starting files come from the same snapshots the progression tests use
// (scripts/test/fixtures), so the browser starts each lesson exactly where the
// previous lesson left off. The ending files are only used by the tests, to
// prove every browser step can be passed in the browser.
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Check, Lesson } from "@appforge/lesson-schema";
import { needsNode } from "@appforge/checker/sandbox";
import { readTree } from "./build-content.ts";

type Files = Record<string, string>;
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, "..");
const FX = path.join(HERE, "test", "fixtures");
const fx = (rel: string) => readFileSync(path.join(FX, rel), "utf8");

/** Files that only exist because of commands (Git, npm install). The browser never shows or checks them. */
export const isSystemPath = (p: string) => /(^|\/)(\.git|node_modules)(\/|$)/.test(p);
const visible = (files: Files): Files => Object.fromEntries(Object.entries(files).filter(([p]) => !isSystemPath(p)));
const overlay = (...layers: Files[]): Files => Object.assign({}, ...layers);
const fillIn = (base: Files, extra: Files): Files => ({ ...extra, ...base }); // keep base where both exist

const BLANK_APP = fx("expo-blank-App.tsx");
const BLANK_PKG = fx("expo-blank-package.json");
const BLANK_PKG_WEB = BLANK_PKG.replace(
  '"react-native": "0.88.2"',
  '"react-native": "0.88.2",\n    "react-native-web": "~0.22.0",\n    "react-dom": "19.3.0"'
);

async function level0(lesson: Lesson): Promise<{ before: Files; after: Files }> {
  const starter = lesson.starter;
  switch (lesson.id) {
    case "meet-vscode":
      return {
        before: starter,
        after: {
          ...starter,
          "hello.txt": "My name is Ama",
          "notes/why.md": "I want to build an app that helps me study.",
          "welcome.md": starter["welcome.md"].replace("TODO", "WhatsApp"),
        },
      };
    case "make-it-yours": {
      const before = { "my-first-app/App.tsx": BLANK_APP, "my-first-app/package.json": BLANK_PKG_WEB };
      let app = BLANK_APP.replace("Open up App.tsx to start working on your app!", "Hello from Ama's first app!")
        .replace("backgroundColor: '#fff'", "backgroundColor: 'skyblue'")
        .replace("</Text>\n", "</Text>\n      <Text>I built this myself.</Text>\n");
      app = app
        .replace("<Text>Hello", "<Text style={styles.title}>Hello")
        .replace("  },\n});", "  },\n  title: {\n    fontSize: 28,\n    fontWeight: 'bold',\n  },\n});");
      app = "// I fixed my first error\n" + app;
      return { before, after: { ...before, "my-first-app/App.tsx": app } };
    }
    default:
      // The terminal, installing Node.js and creating the app all happen in the terminal.
      return { before: starter, after: starter };
  }
}

function level2State(after: number): Files {
  const app =
    after === 0
      ? BLANK_APP
      : after === 6
        ? readFileSync(path.join(ROOT, "content/level-2/06-todo-project/solution/todo-app/App.tsx"), "utf8")
        : fx(`level2/after-${after}.App.tsx`);
  const files: Files = { "todo-app/package.json": BLANK_PKG_WEB, "todo-app/App.tsx": app };
  if (after >= 3) files["todo-app/components/TaskItem.tsx"] = fx(after >= 5 ? "level2/after-5.TaskItem.tsx" : "level2/after-3.TaskItem.tsx");
  return files;
}

async function level3State(after: number): Promise<Files> {
  const pkg = fx("level3/template-package.json");
  const pkgStorage = pkg.replace('"expo": "~58.1.4",', '"@react-native-async-storage/async-storage": "2.2.0",\n    "expo": "~58.1.4",');
  const src =
    after === 6
      ? await readTree(path.join(ROOT, "content/level-3/06-weather-project/solution/weather-app/src"))
      : await readTree(path.join(FX, "level3", `after-${after}`, "src"));
  const files: Files = { "weather-app/package.json": after >= 5 ? pkgStorage : pkg };
  for (const [k, v] of Object.entries(src)) files[`weather-app/src/${k}`] = v;
  return files;
}

async function snapshot(level: 4 | 5, after: number): Promise<Files> {
  if (level === 4 && after === 0) return {};
  return readTree(path.join(FX, `level${level}`, `after-${after}`));
}

export interface PracticeState {
  before: Files;
  after: Files;
}

/** Starting and finished files for every lesson, without Git or node_modules files. */
export async function practiceStates(lessons: Lesson[]): Promise<Map<string, PracticeState>> {
  const out = new Map<string, PracticeState>();
  for (const lesson of lessons) {
    const n = lesson.order;
    let before: Files;
    let after: Files;
    switch (lesson.level) {
      case 0:
        ({ before, after } = await level0(lesson));
        break;
      case 1: {
        const dir = path.join(ROOT, "content", "level-1", `${String(n).padStart(2, "0")}-${lesson.id}`, "solution");
        before = lesson.starter;
        after = overlay(lesson.starter, await readTree(dir));
        break;
      }
      case 2:
        before = level2State(n - 1);
        after = level2State(n);
        break;
      case 3:
        before = await level3State(n - 1);
        after = await level3State(n);
        break;
      default: {
        const level = lesson.level as 4 | 5;
        before = await snapshot(level, n - 1);
        after = await snapshot(level, n);
      }
    }
    before = fillIn(before, lesson.starter);
    out.set(lesson.id, { before: visible(before), after: visible(after) });
  }
  return out;
}

function collect(check: Check, acc: Check[] = []): Check[] {
  acc.push(check);
  if (check.type === "all") for (const c of check.checks) collect(c, acc);
  return acc;
}

export type StepMode = "browser" | "terminal" | "node";

/**
 * Where a step can be done: "browser" (edit files here and check them),
 * "terminal" (it runs commands on your own computer) or "node" (its check runs
 * a program that needs real Node.js, such as Node's test runner).
 */
export function stepMode(step: Lesson["steps"][number], finished: Files): StepMode {
  if (step.terminal) return "terminal";
  const checks = collect(step.check);
  if (checks.some((c) => c.type === "toolVersion" || ("path" in c && isSystemPath(c.path)))) return "terminal";
  for (const c of checks) {
    if (c.type === "runOutput" && needsNode(finished[c.path] ?? "")) return "node";
  }
  return "browser";
}

/** The React Native apps a lesson works on, for the live preview. */
export function appsIn(files: Files): { dir: string; router: boolean }[] {
  const dirs = new Set<string>();
  for (const p of Object.keys(files)) {
    const m = p.match(/^([^/]+)\/package\.json$/);
    if (m && /"(expo|react-native)"\s*:/.test(files[p])) dirs.add(m[1]);
  }
  return [...dirs].map((dir) => ({ dir, router: Object.keys(files).some((p) => p.startsWith(`${dir}/src/app/`) || p.startsWith(`${dir}/app/`)) }));
}

export interface PracticeStepData {
  id: string;
  title: string;
  mode: StepMode;
  check: Check;
  focus?: string;
  html: { task: string; hints: string[]; solution: string; success: string };
}

export interface PracticeLessonData {
  id: string;
  level: number;
  order: number;
  title: string;
  summary: string;
  lessonUrl: string;
  files: Files;
  apps: { dir: string; router: boolean }[];
  steps: PracticeStepData[];
  prev?: { id: string; title: string };
  next?: { id: string; title: string };
}

/** Everything the browser practice page needs for each lesson. */
export async function practiceData(
  lessons: Lesson[],
  html: (l: Lesson) => { steps: { task: string; hints: string[]; solution: string; success: string }[] }
): Promise<PracticeLessonData[]> {
  const states = await practiceStates(lessons);
  return lessons.map((l, i) => {
    const s = states.get(l.id)!;
    const h = html(l);
    return {
      id: l.id,
      level: l.level,
      order: l.order,
      title: l.title,
      summary: l.summary,
      lessonUrl: `/course/level-${l.level}/${l.id}/`,
      files: s.before,
      apps: appsIn(s.before),
      steps: l.steps.map((st, j) => ({
        id: st.id,
        title: st.title,
        mode: stepMode(st, s.after),
        check: st.check,
        focus: st.focus?.path,
        html: h.steps[j],
      })),
      prev: i > 0 ? { id: lessons[i - 1].id, title: lessons[i - 1].title } : undefined,
      next: i < lessons.length - 1 ? { id: lessons[i + 1].id, title: lessons[i + 1].title } : undefined,
    };
  });
}
