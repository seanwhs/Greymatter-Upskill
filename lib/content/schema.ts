import { z } from "zod";

/**
 * The content contract — the schema the validator enforces and the UI assumes.
 * Types catch accidents; `npm run validate` catches lies (scripts/validate-content.ts).
 */

export const quizItem = z.object({
  q: z.string().min(1),
  options: z.array(z.string()).length(4),
  answer: z.number().int().min(0).max(3),
  explain: z.string().min(1),
});

export const codeBlockSchema = z.object({
  lang: z.enum(["python", "python-data", "html", "css", "js", "ts", "shell", "sql", "docker", "yaml", "git"]),
  label: z.string(),
  source: z.string(),
  hint: z.string(),
  runnable: z.boolean().default(true), // TF blocks: false (WASM limitation)
  note: z.string().optional(), // why a block is display-only (shown instead of the default note)
});

export const lessonSchema = z.object({
  id: z.string().min(3),
  title: z.string().min(1),
  minutes: z.number().int().positive(),
  objectives: z.array(z.string()).min(2),
  body: z.string().min(1),
  code: z.array(codeBlockSchema).max(2),
  key_points: z.array(z.string()).min(3),
  practice: z.array(z.string()).default([]),
  quiz: z.array(quizItem).min(3),
});

export const unitSchema = z.object({
  title: z.string().min(1),
  blurb: z.string().min(1),
  lessons: z.array(lessonSchema).min(2),
});

export const capstoneSchema = z.object({
  title: z.string().min(1),
  brief: z.string().min(1),
  checklist: z.array(z.string()).min(5),
});

export const subjectSchema = z.object({
  id: z.string().regex(/^[a-z_]+$/),
  title: z.string().min(1),
  icon: z.string().min(1),
  tagline: z.string().min(1),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  difficulty: z.string().min(1),
  duration: z.string().min(1),
  description: z.string().min(1),
  prereqs: z.array(z.string()),
  outcomes: z.array(z.string()).min(4),
  path_tags: z.array(z.enum(["code", "data", "ai", "math"])),
  units: z.array(unitSchema).min(4),
  capstone: capstoneSchema,
  glossary: z.array(z.tuple([z.string(), z.string()])).min(12),
  cheatsheet: z.string().min(1),
  practice_engine: z.string().optional(),
});

export type QuizItem = z.infer<typeof quizItem>;
export type CodeBlock = z.infer<typeof codeBlockSchema>;
export type Lesson = z.infer<typeof lessonSchema>;
export type Unit = z.infer<typeof unitSchema>;
export type Subject = z.infer<typeof subjectSchema>;
export type CourseId = string; // membership enforced by the registry + validator

// ---------- registry helpers (pure, content-only, no DB) ----------

import { COURSES } from "@/content";

export function courseById(id: string): Subject | undefined {
  return COURSES.find((c) => c.id === id);
}

export type LessonContext = {
  course: Subject;
  unit: Unit;
  unitIndex: number;
  lesson: Lesson;
  lessonIndex: number;
  prev: { courseId: CourseId; lessonId: string } | null;
  next: { courseId: CourseId; lessonId: string } | null;
};

export function findLesson(courseId: string, lessonId: string): LessonContext | null {
  const course = courseById(courseId);
  if (!course) return null;
  const flat = course.units.flatMap((u) => u.lessons);
  const idx = flat.findIndex((l) => l.id === lessonId);
  if (idx === -1) return null;
  const unitIndex = course.units.findIndex((u) => u.lessons.some((l) => l.id === lessonId));
  const prev = idx > 0 ? { courseId, lessonId: flat[idx - 1].id } : null;
  const next = idx < flat.length - 1 ? { courseId, lessonId: flat[idx + 1].id } : null;
  return {
    course,
    unit: course.units[unitIndex],
    unitIndex,
    lesson: flat[idx],
    lessonIndex: idx,
    prev,
    next,
  };
}

export function courseLessonIds(courseId: string): string[] {
  const course = courseById(courseId);
  if (!course) return [];
  return [
    ...course.units.flatMap((u) => u.lessons.map((l) => l.id)),
    capstoneId(courseId),
  ];
}

export function capstoneId(courseId: string): string {
  return `${courseId}-capstone`;
}

export function isCapstone(lessonId: string): boolean {
  return lessonId.endsWith("-capstone");
}

export function quizIdOf(lessonId: string): string {
  return `${lessonId}:quiz`;
}

export function quizExists(quizId: string): boolean {
  return COURSES.some((c) =>
    c.units.some((u) => u.lessons.some((l) => quizIdOf(l.id) === quizId)),
  );
}

export function lessonExists(lessonId: string): boolean {
  return COURSES.some((c) => c.units.some((u) => u.lessons.some((l) => l.id === lessonId)));
}

export function allLessonIds(): string[] {
  return COURSES.flatMap((c) => c.units.flatMap((u) => u.lessons.map((l) => l.id)));
}

export const TOTALS = {
  courses: COURSES.length,
  units: COURSES.reduce((n, c) => n + c.units.length, 0),
  lessons: COURSES.reduce((n, c) => n + c.units.reduce((m, u) => m + u.lessons.length, 0), 0),
  quizQuestions: COURSES.reduce(
    (n, c) => n + c.units.reduce((m, u) => m + u.lessons.reduce((k, l) => k + l.quiz.length, 0), 0),
    0,
  ),
  codeBlocks: COURSES.reduce(
    (n, c) => n + c.units.reduce((m, u) => m + u.lessons.reduce((k, l) => k + l.code.length, 0), 0),
    0,
  ),
  glossaryTerms: COURSES.reduce((n, c) => n + c.glossary.length, 0),
};

/** The frozen inventory — asserted by npm run validate when it disagrees with content. */
export const FROZEN_INVENTORY = {
  courses: 40,
  units: 160,
  lessons: 396,
  quizQuestions: 1188,
  codeBlocks: 269,
  glossaryTerms: 625,
} as const;
