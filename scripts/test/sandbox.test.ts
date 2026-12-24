import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { runNodeFile } from "@appforge/checker/runner";
import { compileProgram, needsNode, runCompiled } from "@appforge/checker/sandbox";

// The browser practice app runs Level 1 programs with this sandbox instead of Node.js.
// These tests run the same programs both ways and require the same output, so a
// learner sees in the browser exactly what VS Code's terminal would show.

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

async function inSandbox(source: string, name: string) {
  const c = compileProgram(source, name);
  if (!c.ok) return { code: 1, stdout: "", stderr: c.stderr };
  return runCompiled(c.code, name, { write() {} });
}

async function inNode(source: string, name: string) {
  const dir = mkdtempSync(path.join(tmpdir(), "appforge-sandbox-"));
  try {
    writeFileSync(path.join(dir, name), source);
    return await runNodeFile(dir, name);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const SNIPPETS: string[] = [
  `console.log("Hello, I'm Ama!");`,
  `const tip: number = 62.4 * 0.15;\nconsole.log("Tip:", tip);`,
  `console.log(1, "two", true, null, undefined, -0, 0.1 + 0.2);`,
  `console.log([1, 2, 3]);`,
  `console.log([]);\nconsole.log({});`,
  `console.log(["Buy milk", "Call Grandma", "it's done"]);`,
  `const bills = [12.5, 8, 30.25, 4, 19.99, 7, 50, 3.5, 22];\nconsole.log(bills);`,
  `console.log([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26]);`,
  `console.log({ name: "Ama", age: 14, likes: ["maths", "music"] });`,
  `console.log({ "first name": "Ama", total: 9.36, paid: false });`,
  `console.log({ bill: { amount: 62.4, tip: { percent: 15, value: 9.36 } } });`,
  `console.log({ a: { b: { c: { d: 1 } } } });`,
  `const people = [{ name: "Ama", owes: 12.5 }, { name: "Kofi", owes: 8 }, { name: "Esi", owes: 30.25 }];\nconsole.log(people);`,
  `const longObject = { restaurant: "Mama's Kitchen", bill: 62.4, tipPercent: 15, people: 3, paidByCard: true };\nconsole.log(longObject);`,
  `console.log("Total: %s, people: %d", "62.40", 3);`,
  `function greet(name: string): string {\n  return \`Hello, \${name}!\`;\n}\nconsole.log(greet("Kofi"));\nconsole.log(greet);`,
  `const add = (a: number, b: number) => a + b;\nconsole.log(add);\nconsole.log(add(2, 3));`,
  `let total = 0;\nfor (const n of [1, 2, 3]) {\n  total = total + n;\n}\nconsole.log("Total:", total);`,
  `const isOpen: boolean = true;\nif (isOpen) {\n  console.log("Open");\n} else {\n  console.log("Closed");\n}`,
  `type Item = { name: string; price: number };\nconst item: Item = { name: "Rice", price: 4.5 };\nconsole.log(item, item.price.toFixed(2));`,
  `console.error("Something went wrong");\nconsole.log("after");`,
  `console.log("Tip: " + (62.4 * 0.15).toFixed(2));\nconsole.log(Math.round(9.356 * 100) / 100);`,
  `console.log(new Map([["a", 1]]), new Set([1, 2]));`,
  `undeclaredTotal = 5;\nconsole.log(undeclaredTotal);`,
  `export {};\nconst list = [1, 2, 3];\nconsole.log(list.map((n) => n * 2));`,
  `export {};\nconst bills = [12.5, 8, 30.25];\nlet total = 0;\nfor (const bill of bills) {\n  console.log("Bill:", bill);\n  total += bill;\n}\nconsole.log(\`Total: \${total.toFixed(2)}\`);`,
];

test("the sandbox prints what Node.js prints", async () => {
  for (const [i, src] of SNIPPETS.entries()) {
    const name = `snippet-${i}.ts`;
    const [node, sandbox] = await Promise.all([inNode(src, name), inSandbox(src, name)]);
    assert.equal(node.code, 0, `Node.js failed on snippet ${i}: ${node.stderr}`);
    assert.equal(sandbox.code, 0, `sandbox failed on snippet ${i}: ${sandbox.stderr}`);
    assert.equal(sandbox.stdout, node.stdout, `snippet ${i} prints differently:\n${src}`);
  }
});

function lessonPrograms(): { file: string; source: string }[] {
  const out: { file: string; source: string }[] = [];
  const walk = (dir: string) => {
    for (const n of readdirSync(dir)) {
      const f = path.join(dir, n);
      if (statSync(f).isDirectory()) {
        if (n !== "node_modules") walk(f);
      } else if (/\.(ts|js)$/.test(n) && /\/(starter|solution)\/(level-1|level-4)\//.test(f)) {
        const source = readFileSync(f, "utf8");
        if (!needsNode(source)) out.push({ file: path.relative(ROOT, f), source });
      }
    }
  };
  walk(path.join(ROOT, "content"));
  return out;
}

test("every lesson program prints the same in the sandbox and in Node.js", async () => {
  const programs = lessonPrograms();
  assert.ok(programs.length >= 14, `expected the Level 1 and Level 4 programs, found ${programs.length}`);
  for (const p of programs) {
    const name = path.basename(p.file);
    const [node, sandbox] = await Promise.all([inNode(p.source, name), inSandbox(p.source, name)]);
    assert.equal(sandbox.code, node.code, `${p.file}: exit code differs (${sandbox.stderr || node.stderr})`);
    assert.equal(sandbox.stdout, node.stdout, `${p.file} prints differently`);
  }
});

test("errors are reported in a way Explain an Error understands", async () => {
  const notDefined = await inSandbox(`console.log(totl);`, "variables.ts");
  assert.equal(notDefined.code, 1);
  assert.match(notDefined.stderr, /ReferenceError: totl is not defined/);
  const syntax = await inSandbox(`const x = ;`, "variables.ts");
  assert.equal(syntax.code, 1);
  assert.match(syntax.stderr, /SyntaxError/);
  const notFunction = await inSandbox(`const n = 5;\nn();`, "functions.ts");
  assert.match(notFunction.stderr, /TypeError: n is not a function/);
});

test("programs that need Node.js are recognised", () => {
  assert.equal(needsNode(`import { test } from "node:test";`), true);
  assert.equal(needsNode(`const fs = require("fs");`), true);
  assert.equal(needsNode(`export function streak() {}`), false);
  assert.equal(needsNode(`export {};\nconsole.log(1);`), false);
  assert.equal(needsNode(`import type { Habit } from "./habits";`), false);
  assert.equal(needsNode(`console.log("import this from that is just text");`), false);
});

test("module files run in strict mode, like Node.js", async () => {
  const src = "export {};\nundeclared = 5;";
  const [node, sandbox] = await Promise.all([inNode(src, "strict.ts"), inSandbox(src, "strict.ts")]);
  assert.notEqual(node.code, 0);
  assert.equal(sandbox.code, 1);
  assert.match(sandbox.stderr, /ReferenceError: undeclared is not defined/);
});
