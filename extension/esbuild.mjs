import * as esbuild from "esbuild";
import { promises as fs } from "node:fs";

const watch = process.argv.includes("--watch");
const lessons = new URL("../generated/lessons.json", import.meta.url);

try {
  await fs.access(lessons);
} catch {
  console.error("generated/lessons.json is missing. Run `npm run build:content` from the repo root first.");
  process.exit(1);
}
await fs.mkdir(new URL("./dist/", import.meta.url), { recursive: true });
await fs.copyFile(lessons, new URL("./dist/lessons.json", import.meta.url));

const options = {
  entryPoints: ["src/extension.ts"],
  bundle: true,
  outfile: "dist/extension.js",
  platform: "node",
  format: "cjs",
  target: "node18",
  external: ["vscode"],
  sourcemap: watch,
  minify: !watch,
  logLevel: "info",
};
if (watch) await (await esbuild.context(options)).watch();
else await esbuild.build(options);
