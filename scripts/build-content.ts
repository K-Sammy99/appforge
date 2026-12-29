/**
 * Reads every lesson in content/, validates it, and writes:
 *   generated/lessons.json                       - for the VS Code extension
 *   website/src/content/docs/course/**.md        - lesson pages for the website
 *   website/src/content/docs/resources.md        - every "still stuck?" link in one place
 *
 * Usage:  npm run build:content          (validate + write)
 *         npm run validate               (validate only; used in CI)
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "yaml";
import { marked } from "marked";
import {
  LessonMetaSchema,
  LessonSchema,
  LEVELS,
  StepsFileSchema,
  type Lesson,
  type Link,
} from "@appforge/lesson-schema";
import { diskFolder, runCheck } from "@appforge/checker";
import { mkdtemp, rm, writeFile, mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CONTENT = path.join(ROOT, "content");
const OUT_JSON = path.join(ROOT, "generated", "lessons.json");
const OUT_PRACTICE = path.join(ROOT, "generated", "practice.json");
const SITE_DOCS = path.join(ROOT, "website", "src", "content", "docs");

export interface BuiltLesson extends Lesson {
  html: {
    body: string;
    steps: { task: string; hints: string[]; solution: string; success: string }[];
  };
}

export async function loadLessons(contentDir = CONTENT): Promise<{ lessons: Lesson[]; errors: string[] }> {
  const errors: string[] = [];
  const lessons: Lesson[] = [];
  const levelDirs = (await safeReaddir(contentDir)).filter((d) => /^level-\d$/.test(d)).sort();

  for (const levelDir of levelDirs) {
    const lessonDirs = (await safeReaddir(path.join(contentDir, levelDir))).filter((d) => /^\d\d-/.test(d)).sort();
    for (const lessonDir of lessonDirs) {
      const dir = path.join(contentDir, levelDir, lessonDir);
      const where = `${levelDir}/${lessonDir}`;
      try {
        const md = await fs.readFile(path.join(dir, "lesson.md"), "utf8");
        const fm = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/.exec(md);
        if (!fm) {
          errors.push(`${where}/lesson.md: must start with a YAML header between --- lines`);
          continue;
        }
        const meta = LessonMetaSchema.safeParse(parseYaml(fm[1]));
        const stepsFile = StepsFileSchema.safeParse(
          parseYaml(await fs.readFile(path.join(dir, "steps.yaml"), "utf8"))
        );
        if (!meta.success) errors.push(...issues(`${where}/lesson.md`, meta.error));
        if (!stepsFile.success) errors.push(...issues(`${where}/steps.yaml`, stepsFile.error));
        if (!meta.success || !stepsFile.success) continue;

        if (`level-${meta.data.level}` !== levelDir)
          errors.push(`${where}: header says level ${meta.data.level} but the lesson is in ${levelDir}`);

        const starter = await readTree(path.join(dir, "starter"));
        const lesson = LessonSchema.parse({ ...meta.data, body: fm[2].trim(), ...stepsFile.data, starter });

        const ids = new Set<string>();
        for (const s of lesson.steps) {
          if (ids.has(s.id)) errors.push(`${where}: two steps have the id "${s.id}"`);
          ids.add(s.id);
        }
        // A fresh practice folder must not already pass a step, or the step teaches nothing.
        // If the lesson has a solution/ folder, the finished files must pass every step.
        await withFiles(starter, async (dir) => {
          for (const s of lesson.steps) {
            if ((await runCheck(s.check, diskFolder(dir))).passed)
              errors.push(`${where}: step "${s.id}" already passes with only the starter files`);
          }
        });
        const solution = await readTree(path.join(dir, "solution"));
        if (Object.keys(solution).length) {
          await withFiles({ ...starter, ...solution }, async (sdir) => {
            const tools = { node: "v26.0.0", npm: "11.0.0", git: "git version 2.50.0" };
            for (const s of lesson.steps) {
              const r = await runCheck(s.check, diskFolder(sdir, tools));
              if (!r.passed) errors.push(`${where}: the solution doesn't pass step "${s.id}": ${r.message}`);
            }
          });
        }
        lessons.push(lesson);
      } catch (e) {
        errors.push(`${where}: ${(e as Error).message}`);
      }
    }
  }

  const seen = new Map<string, string>();
  for (const l of lessons) {
    const key = `${l.level}-${l.order}`;
    if (seen.has(l.id)) errors.push(`Two lessons have the id "${l.id}"`);
    if ([...seen.values()].includes(key)) errors.push(`Two lessons in level ${l.level} have order ${l.order}`);
    seen.set(l.id, key);
  }
  lessons.sort((a, b) => a.level - b.level || a.order - b.order);
  return { lessons, errors };
}

async function withFiles(files: Record<string, string>, fn: (dir: string) => Promise<void>) {
  const dir = await mkdtemp(path.join(tmpdir(), "appforge-lesson-"));
  try {
    for (const [rel, text] of Object.entries(files)) {
      const full = path.join(dir, ...rel.split("/"));
      await mkdir(path.dirname(full), { recursive: true });
      await writeFile(full, text);
    }
    await fn(dir);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

function issues(where: string, err: { issues: { path: (string | number)[]; message: string }[] }): string[] {
  return err.issues.map((i) => `${where}: ${i.path.join(".") || "(top)"}: ${i.message}`);
}

async function safeReaddir(dir: string): Promise<string[]> {
  try {
    return await fs.readdir(dir);
  } catch {
    return [];
  }
}

export async function readTree(dir: string, prefix = ""): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  for (const entry of await fs.readdir(dir, { withFileTypes: true }).catch(() => [])) {
    // Git can't store a folder called .git inside the repository, so lesson files
    // use "dot-git" and it becomes ".git" here (used by the Git lesson's examples).
    const name = entry.name === "dot-git" ? ".git" : entry.name;
    const rel = prefix ? `${prefix}/${name}` : name;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) Object.assign(out, await readTree(full, rel));
    else out[rel] = await fs.readFile(full, "utf8");
  }
  return out;
}

const md = (s: string) => marked.parse(s, { async: false }) as string;

export function toBuilt(l: Lesson): BuiltLesson {
  return {
    ...l,
    html: {
      body: md(l.body),
      steps: l.steps.map((s) => ({
        task: md(s.task),
        hints: s.hints.map(md),
        solution: md(s.solution),
        success: md(s.success),
      })),
    },
  };
}

// ---------- website pages ----------

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const yamlStr = (s: string) => JSON.stringify(s);
const linkLine = (k: Link) => `- [${k.title}](${k.url}): ${k.source} · ${k.kind}`;

const EDIT_BASE = "https://github.com/K-Sammy99/appforge/edit/main";

export function lessonPage(l: Lesson): string {
  const parts: string[] = [
    "---",
    `title: ${yamlStr(l.title)}`,
    `description: ${yamlStr(l.summary)}`,
    // The page is generated, so "Edit page" opens the lesson's source in content/.
    `editUrl: ${yamlStr(`${EDIT_BASE}/content/level-${l.level}/${String(l.order).padStart(2, "0")}-${l.id}/lesson.md`)}`,
    `sidebar:`,
    `  order: ${l.order}`,
    "---",
    "",
    `:::note[In this lesson · about ${l.minutes} minutes]`,
    ...l.outcomes.map((o) => `- ${o}`),
    ":::",
    "",
    ":::tip[Two ways to do this lesson]",
    "**Here in your browser:** read on, do each step in VS Code or any code editor, compare your work with the solution, and tick the step when it's done. This site remembers your progress on this computer.",
    "",
    "**In the AppForge extension for VS Code:** the same lesson, and it checks your work for you. See [Start here](/start-here/).",
    "",
    `**Practise here, no install needed:** [open this lesson in the practice app](/practice/${l.id}/). Write the code in your browser, press **Check my work**, and see your app running.`,
    ":::",
    "",
    `<p class="af-progress" data-lesson="${l.id}" data-steps="${l.steps.length}"></p>`,
    "",
    l.body,
    "",
    "## Steps",
    "",
  ];
  l.steps.forEach((s, i) => {
    parts.push(`### ${i + 1}. ${s.title}`, "", s.task.trim(), "");
    parts.push("<details><summary>Hints</summary>", "", ...s.hints.map((h, j) => `${j + 1}. ${h}`), "", "</details>", "");
    parts.push("<details><summary>Show the solution</summary>", "", s.solution.trim(), "", "</details>", "");
    if (s.links.length) parts.push("**Still stuck?**", "", ...s.links.map(linkLine), "");
    parts.push(
      `<label class="af-done"><input type="checkbox" data-lesson="${l.id}" data-step="${s.id}" /> I've done this step</label>`,
      ""
    );
  });
  if (l.quiz.length) {
    parts.push("## Quick quiz", "");
    l.quiz.forEach((q, i) => {
      parts.push(`**${i + 1}. ${q.question}**`, "");
      parts.push(
        `<div class="af-quiz" data-answer="${q.answer}" data-explanation="${escapeHtml(q.explanation)}">`,
        ...q.options.map((o, j) => `<button type="button" class="af-option" data-index="${j}">${escapeHtml(o)}</button>`),
        `<p class="af-feedback" hidden></p>`,
        "</div>",
        ""
      );
      parts.push("<details><summary>Answer</summary>", "", `**${q.options[q.answer]}**: ${q.explanation}`, "", "</details>", "");
    });
  }
  if (l.links.length) parts.push("## Learn more", "", ...l.links.map(linkLine), "");
  return parts.join("\n");
}

export function resourcesPage(lessons: Lesson[]): string {
  const parts = [
    "---",
    "title: Resources",
    "editUrl: false",
    "description: Every free video, doc and article linked from the course, in one place.",
    "---",
    "",
    "Every link here is free and was checked by a person on the date shown. A robot re-tests them every week. If one is broken, please [open an issue](https://github.com/K-Sammy99/appforge/issues).",
    "",
  ];
  for (const l of lessons) {
    const all = [...l.steps.flatMap((s) => s.links), ...l.links];
    const unique = [...new Map(all.map((k) => [k.url, k])).values()];
    if (!unique.length) continue;
    parts.push(`## Level ${l.level}: ${l.title}`, "");
    parts.push(...unique.map((k) => `${linkLine(k)} · checked ${k.checked}`), "");
  }
  return parts.join("\n");
}

export function courseIndexPage(lessons: Lesson[]): string {
  const parts = [
    "---",
    "title: The course",
    "editUrl: false",
    "description: Six levels, from never having coded to publishing your own mobile app.",
    "sidebar:",
    "  order: 0",
    "---",
    "",
    "Each level ends with a real project. Do the lessons in the AppForge extension for VS Code, which checks your work, or right here in your browser. Lessons you finish in the browser get a tick.",
    "",
  ];
  for (const [n, lv] of Object.entries(LEVELS)) {
    const inLevel = lessons.filter((l) => l.level === Number(n));
    parts.push(`## Level ${n}: ${lv.title}`, "", `**Project:** ${lv.project}`, "");
    if (inLevel.length)
      parts.push(
        ...inLevel.map(
          (l) =>
            `- [${l.title}](/course/level-${n}/${l.id}/)<span class="af-lesson-done" data-lesson="${l.id}" data-steps="${l.steps.length}"></span>: ${l.summary}`
        ),
        ""
      );
    else parts.push("*Coming soon.*", "");
  }
  return parts.join("\n");
}

export async function glossaryPage(): Promise<string> {
  const raw = parseYaml(await fs.readFile(path.join(CONTENT, "glossary.yaml"), "utf8")) as { term: string; meaning: string }[];
  const items = [...raw].sort((a, b) => a.term.localeCompare(b.term, "en", { sensitivity: "base" }));
  const esc = (t: string) => t.replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return [
    "---",
    "title: Glossary",
    `editUrl: ${yamlStr(`${EDIT_BASE}/content/glossary.yaml`)}`,
    "description: Plain-language meanings of the words used in the AppForge course.",
    "---",
    "",
    "New words, explained simply. Use your browser's find (Ctrl+F or Cmd+F) to jump to one.",
    "",
    ...items.map((i) => `- **${esc(i.term)}**: ${esc(i.meaning)}`),
    "",
  ].join("\n");
}

async function writeOutputs(lessons: Lesson[]) {
  await fs.mkdir(path.dirname(OUT_JSON), { recursive: true });
  await fs.writeFile(OUT_JSON, JSON.stringify(lessons.map(toBuilt), null, 2));

  const courseDir = path.join(SITE_DOCS, "course");
  await fs.rm(courseDir, { recursive: true, force: true });
  await fs.mkdir(courseDir, { recursive: true });
  await fs.writeFile(path.join(courseDir, "index.md"), courseIndexPage(lessons));
  for (const l of lessons) {
    const dir = path.join(courseDir, `level-${l.level}`);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, `${l.id}.md`), lessonPage(l));
  }
  // The browser practice app (website/src/pages/practice) reads this at build time.
  const { practiceData } = await import("./practice.ts");
  await fs.writeFile(OUT_PRACTICE, JSON.stringify(await practiceData(lessons, (l) => toBuilt(l).html)));
  await fs.writeFile(path.join(SITE_DOCS, "resources.md"), resourcesPage(lessons));
  await fs.writeFile(path.join(SITE_DOCS, "glossary.md"), await glossaryPage());
}

async function main() {
  const checkOnly = process.argv.includes("--check");
  const { lessons, errors } = await loadLessons();
  if (errors.length) {
    console.error(`\n✗ Found ${errors.length} problem(s) in content/:\n`);
    for (const e of errors) console.error("  - " + e);
    process.exit(1);
  }
  const steps = lessons.reduce((n, l) => n + l.steps.length, 0);
  console.log(`✓ ${lessons.length} lesson(s), ${steps} step(s) are valid.`);
  if (!checkOnly) {
    await writeOutputs(lessons);
    console.log("✓ Wrote generated/lessons.json and the website's course pages.");
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
