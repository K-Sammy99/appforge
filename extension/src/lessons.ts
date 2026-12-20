import * as vscode from "vscode";
import type { Lesson } from "@appforge/lesson-schema";

/** A lesson as built by scripts/build-content.ts, with Markdown pre-rendered to HTML. */
export interface BuiltLesson extends Lesson {
  html: {
    body: string;
    steps: { task: string; hints: string[]; solution: string; success: string }[];
  };
}

let cache: BuiltLesson[] | undefined;

export async function loadLessons(ctx: vscode.ExtensionContext): Promise<BuiltLesson[]> {
  if (cache) return cache;
  const uri = vscode.Uri.joinPath(ctx.extensionUri, "dist", "lessons.json");
  const bytes = await vscode.workspace.fs.readFile(uri);
  cache = JSON.parse(new TextDecoder().decode(bytes)) as BuiltLesson[];
  return cache;
}

/** Saved per lesson in VS Code's global storage (on the learner's computer only). */
export interface LessonProgress {
  step: number;
  /** Ids of steps whose check passed. */
  passed: string[];
  /** stepId -> number of hints revealed. */
  hints: Record<string, number>;
  /** Ids of steps where the learner opened the full solution. Kept for honesty, never punished. */
  solutionsViewed: string[];
  quizDone: boolean;
  completedAt?: string;
}

export function emptyProgress(): LessonProgress {
  return { step: 0, passed: [], hints: {}, solutionsViewed: [], quizDone: false };
}

const KEY = "appforge.progress.v1";
const CURRENT = "appforge.currentLesson.v1";

export class ProgressStore {
  constructor(private readonly state: vscode.Memento) {}

  all(): Record<string, LessonProgress> {
    return this.state.get<Record<string, LessonProgress>>(KEY, {});
  }
  get(lessonId: string): LessonProgress {
    return { ...emptyProgress(), ...(this.all()[lessonId] ?? {}) };
  }
  async set(lessonId: string, p: LessonProgress): Promise<void> {
    await this.state.update(KEY, { ...this.all(), [lessonId]: p });
  }
  currentLesson(): string | undefined {
    return this.state.get<string>(CURRENT);
  }
  async setCurrentLesson(id: string): Promise<void> {
    await this.state.update(CURRENT, id);
  }
  async reset(): Promise<void> {
    await this.state.update(KEY, {});
    await this.state.update(CURRENT, undefined);
  }
}
