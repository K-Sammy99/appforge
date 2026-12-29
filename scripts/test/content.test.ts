import { test } from "node:test";
import assert from "node:assert/strict";
import { loadLessons, lessonPage, toBuilt } from "../build-content.ts";
import { memoryFolder, runCheck } from "@appforge/checker";

test("all lessons in content/ are valid", async () => {
  const { lessons, errors } = await loadLessons();
  assert.deepEqual(errors, []);
  assert.ok(lessons.length >= 1);
});

test("Lesson 1 can be completed by a learner who follows the solutions", async () => {
  const { lessons } = await loadLessons();
  const l = lessons.find((x) => x.id === "meet-vscode")!;
  const files: Record<string, string> = { ...l.starter };
  const folder = memoryFolder(files);
  // Simulate the learner doing each step in order.
  const doStep: Record<string, () => void> = {
    "create-file": () => (files["hello.txt"] = ""),
    "write-name": () => (files["hello.txt"] = "My name is Ama"),
    "create-folder": () => (files["notes/why.md"] = ""),
    "write-why": () => (files["notes/why.md"] = "I want to build an app that helps me study."),
    "edit-welcome": () => (files["welcome.md"] = files["welcome.md"].replace("TODO", "WhatsApp")),
  };
  for (const s of l.steps) {
    assert.ok(doStep[s.id], `test is missing a simulation for step ${s.id}`);
    doStep[s.id]();
    const r = await runCheck(s.check, memoryFolder(files));
    assert.equal(r.passed, true, `${s.id}: ${r.message}`);
  }
  void folder;
});

test("lessons render to HTML and website pages", async () => {
  const { lessons } = await loadLessons();
  const built = toBuilt(lessons[0]);
  assert.match(built.html.body, /<h2/);
  assert.equal(built.html.steps.length, lessons[0].steps.length);
  assert.match(lessonPage(lessons[0]), /^---\ntitle:/);
});

test("checks accept correct code that a formatter wrapped onto several lines", async () => {
  const { lessons } = await loadLessons();
  const step = (lessonId: string, stepId: string) => lessons.find((l) => l.id === lessonId)!.steps.find((s) => s.id === stepId)!.check;
  const find = (c: any, re: RegExp): any => (c.type === "all" ? c.checks.map((x: any) => find(x, re)).find(Boolean) : re.test(c.pattern ?? "") ? c : undefined);
  const cases: [string, string, RegExp, string, string][] = [
    ["functions", "calculate-tip", /calculateTip/, "level-1/tip.ts", "function calculateTip(\n  bill: number,\n  percent: number,\n): number {"],
    ["delete-account", "delete-button", /rpc/, "a.tsx", "await supabase.rpc(\n  'delete_my_account',\n);\nawait supabase.auth.signOut()"],
    ["state", "use-state", /setTasks/, "App.tsx", "const [tasks, setTasks] = useState<\n  Task[]\n>(startingTasks);"],
    ["accounts", "client", /process/, "s.ts", "const key = process.env\n  .EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;"],
  ];
  for (const [l, s, re, p, code] of cases) {
    const c = find(step(l, s), re);
    assert.ok(c, `${l}/${s}: pattern not found`);
    const r = await runCheck({ ...c, path: p }, memoryFolder({ [p]: code }));
    assert.equal(r.passed, true, `${l}/${s} rejects wrapped code: ${r.message}`);
  }
});

test("every lesson page's Edit link opens a file that is in the repository", async () => {
  const { existsSync } = await import("node:fs");
  const { lessons } = await loadLessons();
  for (const l of lessons) {
    const m = lessonPage(l).match(/^editUrl: "https:\/\/github\.com\/K-Sammy99\/appforge\/edit\/main\/(.+)"$/m);
    assert.ok(m, `${l.id} has no editUrl`);
    assert.ok(existsSync(new URL(`../../${m[1]}`, import.meta.url)), `${l.id}: ${m[1]} does not exist`);
  }
});
