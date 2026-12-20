import { promises as fs } from "node:fs";
import path from "node:path";
import type { Tool } from "@appforge/lesson-schema";
import type { PracticeFolder } from "./index";
import { runNodeFile } from "./runner";

export function diskFolder(root: string, tools: Partial<Record<Tool, string>> = {}): PracticeFolder {
  const at = (rel: string) => path.join(root, ...rel.split("/"));
  return {
    async readText(rel) {
      try {
        return await fs.readFile(at(rel), "utf8");
      } catch {
        return undefined;
      }
    },
    async kind(rel) {
      try {
        return (await fs.stat(at(rel))).isDirectory() ? "folder" : "file";
      } catch {
        return undefined;
      }
    },
    async toolVersion(tool) {
      return tools[tool];
    },
    runFile: (rel) => runNodeFile(root, rel),
  };
}
