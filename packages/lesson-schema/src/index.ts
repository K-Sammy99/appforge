import { z } from "zod";

/**
 * The lesson format. Every lesson in content/ has:
 *   lesson.md   - the explanation (Markdown, with a small YAML header)
 *   steps.yaml  - the hands-on steps, hints, checks and "still stuck?" links
 *   starter/    - files copied into the learner's practice folder (optional)
 *
 * Checks are declarative rules, not scripts. That keeps them safe (the
 * extension never runs code from a lesson) and easy for anyone to write.
 */

/** A path inside the learner's practice folder, e.g. "notes/why.md". No "..", no absolute paths. */
const RelativePath = z
  .string()
  .min(1)
  .refine((p) => !p.startsWith("/") && !/^[a-zA-Z]:/.test(p) && !p.split(/[\\/]/).includes(".."), {
    message: "Paths must stay inside the practice folder (no '..' and no absolute paths)",
  });

const base = { message: z.string().optional() };

/**
 * Programs a check may ask about. The extension only ever runs "<tool> --version"
 * for one of these: lessons can't make it run anything else.
 */
export const TOOLS = ["node", "npm", "git"] as const;
export const ToolSchema = z.enum(TOOLS);
export type Tool = (typeof TOOLS)[number];

/** One thing the learner's program must print. */
export interface OutputExpectation {
  /** Regular expression tested against everything the program printed. */
  pattern: string;
  flags?: string;
  /** Plain words for the learner, e.g. "a line like Tip: 9.36". */
  describe: string;
}
const OutputExpectationSchema: z.ZodType<OutputExpectation> = z.object({
  pattern: z.string().min(1).refine(isValidRegex, { message: "Not a valid regular expression" }),
  flags: z.string().regex(/^[imsu]*$/).optional(),
  describe: z.string().min(1),
});

export type Check =
  | { type: "fileExists"; path: string; message?: string }
  | { type: "folderExists"; path: string; message?: string }
  | { type: "fileContains"; path: string; text: string; caseSensitive?: boolean; message?: string }
  | { type: "fileNotContains"; path: string; text: string; caseSensitive?: boolean; message?: string }
  | { type: "fileMatches"; path: string; pattern: string; flags?: string; message?: string }
  | { type: "minLength"; path: string; chars: number; message?: string }
  | { type: "fileMissing"; path: string; message?: string }
  | { type: "toolVersion"; tool: Tool; min?: string; message?: string }
  | { type: "runOutput"; path: string; expect: OutputExpectation[]; message?: string }
  | { type: "all"; checks: Check[]; message?: string };

export const CheckSchema: z.ZodType<Check> = z.lazy(() =>
  z.discriminatedUnion("type", [
    z.object({ type: z.literal("fileExists"), path: RelativePath, ...base }),
    z.object({ type: z.literal("folderExists"), path: RelativePath, ...base }),
    z.object({
      type: z.literal("fileContains"),
      path: RelativePath,
      text: z.string().min(1),
      caseSensitive: z.boolean().optional(),
      ...base,
    }),
    z.object({
      type: z.literal("fileNotContains"),
      path: RelativePath,
      text: z.string().min(1),
      caseSensitive: z.boolean().optional(),
      ...base,
    }),
    z.object({
      type: z.literal("fileMatches"),
      path: RelativePath,
      pattern: z.string().min(1).refine(isValidRegex, { message: "Not a valid regular expression" }),
      flags: z.string().regex(/^[imsu]*$/).optional(),
      ...base,
    }),
    z.object({ type: z.literal("minLength"), path: RelativePath, chars: z.number().int().positive(), ...base }),
    z.object({ type: z.literal("fileMissing"), path: RelativePath, ...base }),
    z.object({
      type: z.literal("toolVersion"),
      tool: ToolSchema,
      min: z.string().regex(/^\d+\.\d+\.\d+$/, "Use a version like 22.13.0").optional(),
      ...base,
    }),
    z.object({
      type: z.literal("runOutput"),
      path: RelativePath.refine((p) => /\.(ts|js)$/.test(p), { message: "runOutput can only run .ts or .js files" }),
      expect: z.array(OutputExpectationSchema).min(1),
      ...base,
    }),
    z.object({ type: z.literal("all"), checks: z.array(CheckSchema).min(1), ...base }),
  ]) as z.ZodType<Check>
);

function isValidRegex(p: string): boolean {
  try {
    new RegExp(p);
    return true;
  } catch {
    return false;
  }
}

/** A "Still stuck?" resource. Every link must record when a person last checked it. */
export const LinkSchema = z.object({
  title: z.string().min(1),
  url: z.string().url().startsWith("https://"),
  kind: z.enum(["video", "docs", "article", "course"]),
  source: z.string().min(1),
  checked: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD"),
});
export type Link = z.infer<typeof LinkSchema>;

export const StepSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers and dashes"),
  title: z.string().min(1),
  /** What the learner should do, in Markdown. */
  task: z.string().min(1),
  /** File to open (and create if missing is NOT done for them) when the step starts. */
  focus: z
    .object({ path: RelativePath, line: z.number().int().positive().optional() })
    .optional(),
  check: CheckSchema,
  /** Shown one at a time, from a gentle nudge to almost the answer. */
  hints: z.array(z.string().min(1)).min(1),
  /** The full answer, shown only after all hints. Markdown. */
  solution: z.string().min(1),
  /** Shown when the check passes. */
  success: z.string().min(1),
  /**
   * True when the step is done by running commands on the learner's own computer
   * (installing tools, creating a project, npm install). The browser practice app
   * can't do those, so it points the learner to VS Code for this step.
   */
  terminal: z.boolean().optional(),
  links: z.array(LinkSchema).default([]),
});
export type Step = z.infer<typeof StepSchema>;

export const QuizQuestionSchema = z
  .object({
    question: z.string().min(1),
    options: z.array(z.string().min(1)).min(2).max(5),
    answer: z.number().int().nonnegative(),
    explanation: z.string().min(1),
  })
  .refine((q) => q.answer < q.options.length, { message: "answer must be the index of one of the options" });
export type QuizQuestion = z.infer<typeof QuizQuestionSchema>;

/** The YAML header at the top of lesson.md. */
export const LessonMetaSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  level: z.number().int().min(0).max(5),
  order: z.number().int().positive(),
  summary: z.string().min(1),
  minutes: z.number().int().positive(),
  outcomes: z.array(z.string().min(1)).min(1),
});

export const StepsFileSchema = z.object({
  steps: z.array(StepSchema).min(1),
  quiz: z.array(QuizQuestionSchema).default([]),
  links: z.array(LinkSchema).default([]),
});

export const LessonSchema = LessonMetaSchema.extend({
  /** Lesson explanation as Markdown (without the YAML header). */
  body: z.string().min(1),
  steps: z.array(StepSchema).min(1),
  quiz: z.array(QuizQuestionSchema),
  /** Lesson-wide "learn more" links. */
  links: z.array(LinkSchema),
  /** Starter files: path -> text content. */
  starter: z.record(z.string(), z.string()),
});
export type Lesson = z.infer<typeof LessonSchema>;

export const LEVELS: Record<number, { title: string; project: string }> = {
  0: { title: "Setup and first win", project: "Change and run your first app" },
  1: { title: "TypeScript basics", project: "Tip calculator" },
  2: { title: "Building screens", project: "To-do app" },
  3: { title: "Real apps", project: "Weather or expense app" },
  4: { title: "Pro skills", project: "Habit tracker with accounts" },
  5: { title: "Ship it", project: "Your habit tracker, published" },
};

/** Collects every path a check reads, so tools can tell which files a step is about. */
export function checkPaths(check: Check): string[] {
  if (check.type === "all") return check.checks.flatMap(checkPaths);
  if (check.type === "toolVersion") return [];
  return [check.path];
}

/** Compares "22.13.0"-style versions. Returns true if `version` is at least `min`. */
export function versionAtLeast(version: string, min: string): boolean {
  const a = parseVersion(version);
  const b = parseVersion(min);
  if (!a || !b) return false;
  for (let i = 0; i < 3; i++) {
    if (a[i] !== b[i]) return a[i] > b[i];
  }
  return true;
}

/** Pulls "22.13.0" out of output like "v22.13.0" or "git version 2.43.0.windows.1". */
export function parseVersion(text: string): [number, number, number] | undefined {
  const m = /(\d+)\.(\d+)(?:\.(\d+))?/.exec(text);
  return m ? [Number(m[1]), Number(m[2]), Number(m[3] ?? 0)] : undefined;
}
