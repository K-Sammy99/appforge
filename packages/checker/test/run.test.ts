import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { diskFolder, explainError, runCheck } from "../src/index.ts";

function folderWith(files: Record<string, string>) {
  const dir = mkdtempSync(path.join(tmpdir(), "appforge-"));
  for (const [k, v] of Object.entries(files)) writeFileSync(path.join(dir, k), v);
  return diskFolder(dir);
}

const expectTip = [{ pattern: "Tip: 9\\.36", describe: "a line like Tip: 9.36" }];

test("runOutput runs real TypeScript and checks what it printed", async () => {
  const ok = folderWith({ "tip.ts": "export {};\nconst bill: number = 62.4;\nconsole.log(`Tip: ${(bill * 15 / 100).toFixed(2)}`);\n" });
  const r = await runCheck({ type: "runOutput", path: "tip.ts", expect: expectTip }, ok);
  assert.equal(r.passed, true, r.message);
});

test("runOutput shows what was printed when it's wrong", async () => {
  const wrong = folderWith({ "tip.ts": "console.log('Tip: 10');\n" });
  const r = await runCheck({ type: "runOutput", path: "tip.ts", expect: expectTip }, wrong);
  assert.equal(r.passed, false);
  assert.match(r.message, /expected it to print a line like Tip: 9.36\. It printed: Tip: 10/);
});

test("runOutput explains a crash in plain words", async () => {
  const crash = folderWith({ "tip.ts": "console.log(totl);\n" });
  const r = await runCheck({ type: "runOutput", path: "tip.ts", expect: expectTip }, crash);
  assert.equal(r.passed, false);
  assert.match(r.message, /Unknown name: Your code uses "totl"/);
});

test("runOutput stops programs that never end", async () => {
  const loop = folderWith({ "loop.js": "while (true) {}\n" });
  const r = await runCheck({ type: "runOutput", path: "loop.js", expect: expectTip }, loop);
  assert.match(r.message, /didn't finish within 10 seconds/);
});

test("explainError recognises common beginner errors", () => {
  const cases: [string, RegExp][] = [
    ["TypeError: Assignment to constant variable.", /create it with let/],
    ["SyntaxError: Identifier 'bill' has already been declared", /created twice/],
    ["SyntaxError: missing ) after argument list", /Brackets don't match|bracket/],
    ["'npx' is not recognized as an internal or external command", /Check my setup/],
    ["Error: Text strings must be rendered within a <Text> component.", /inside <Text>/],
    ["error TS2322: Type 'string' is not assignable to type 'number'.", /string is used where TypeScript expects number/],
    ["Author identity unknown\n*** Please tell me who you are.", /git config --global user.name/],
    ["AuthApiError: Email address not authorized", /same email as your Supabase account/],
    ['{"code":"42501","message":"permission denied for table habits"}', /grant select, insert, update, delete on table public.habits/],
    ["new row violates row-level security policy for table \"habits\"", /let the database fill it in/],
    ['new row for relation "habits" violates check constraint "habit_name_length"', /1 to 60 characters/],
    ["permission denied for function delete_my_account", /grant execute on function public.delete_my_account\(\) to authenticated/],
    ["Could not find the function public.delete_my_account without parameters in the schema cache", /level-5.sql/],
    [
      `src/components/habit-list.tsx(170,15): error TS2322: Type '"/privacy"' is not assignable to type 'RelativePathString | ExternalPathString | "/"'.`,
      /src\/app\/privacy.tsx/,
    ],
  ];
  for (const [text, re] of cases) assert.match(explainError(text)?.help ?? "", re, text);
  const ex = explainError("/home/a/tip.ts:3\nconsole.log(totl);\nReferenceError: totl is not defined")!;
  assert.equal(ex.where, "tip.ts, line 3");
  assert.equal(explainError("everything is fine"), undefined);
});
