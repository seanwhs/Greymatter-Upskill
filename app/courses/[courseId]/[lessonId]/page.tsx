import { StepDiagram } from "@/components/diagram/step-diagram";
import { DIAGRAMS } from "@/content/diagrams";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CodeBlockCard } from "@/components/app/code-block-card";
import { LessonCompleteButton } from "@/components/app/lesson-complete-button";
import { MarkdownBody } from "@/components/app/markdown-body";
import { QuizEngine } from "@/components/app/quiz-engine";
import { COURSES } from "@/content";
import { findLesson } from "@/lib/content/schema";

export function generateStaticParams() {
  return COURSES.flatMap((c) =>
    c.units.flatMap((u) => u.lessons.map((l) => ({ courseId: c.id, lessonId: l.id }))),
  ); // 102 lesson routes, prerendered (docs 04 §2)
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ courseId: string; lessonId: string }>;
}): Promise<Metadata> {
  const { courseId, lessonId } = await params;
  const ctx = findLesson(courseId, lessonId);
  if (!ctx) return {};
  return {
    title: ctx.lesson.title,
    description: ctx.course.title + " — " + ctx.lesson.objectives.join(" · "),
  };
}

export default async function LessonPage({
  params,
}: {
  params: Promise<{ courseId: string; lessonId: string }>;
}) {
  const { courseId, lessonId } = await params;
  const ctx = findLesson(courseId, lessonId);
  if (!ctx) notFound();
  const { course, unit, unitIndex, lesson, prev, next } = ctx;

  return (
    <article className="mx-auto max-w-3xl">
      {/* breadcrumbs */}
      <nav aria-label="Breadcrumb" className="text-xs text-slate-500">
        <Link className="hover:text-slate-300" href="/courses">courses</Link>
        {" / "}
        <Link className="hover:text-slate-300" href={`/courses/${course.id}`}>{course.title}</Link>
        {" / "}
        <span className="text-slate-400">Unit {unitIndex + 1}</span>
      </nav>

      <header className="mt-3">
        <h1 className="text-3xl font-black text-slate-50">{lesson.title}</h1>
        <p className="mt-1 text-sm text-slate-500">
          {course.icon} {course.title} · Unit {unitIndex + 1} · {lesson.minutes} min
        </p>
        <div className="mt-4 rounded-lg border border-violet-500/30 bg-violet-500/5 px-4 py-3">
          <p className="text-xs font-bold uppercase tracking-wide text-violet-300">In this lesson</p>
          <p className="mt-1 text-sm text-slate-300">{lesson.objectives.join(" · ")}</p>
        </div>
      </header>

      <div className="mt-6">
        {DIAGRAMS[lesson.id] && <StepDiagram key={lesson.id} diagram={DIAGRAMS[lesson.id]} />}
        <MarkdownBody source={lesson.body} />
      </div>

      {lesson.code.map((block, i) => (
        <CodeBlockCard
          key={block.label + i}
          lessonId={lesson.id}
          index={i}
          lang={block.lang}
          stage={lesson.code.find((c) => c.lang === "html")?.source}
          label={block.label}
          source={block.source}
          hint={block.hint}
          runnable={block.runnable}
          note={block.note}
        />
      ))}

      <section className="mt-8 rounded-xl border border-slate-700/60 bg-slate-900/60 p-5">
        <h2 className="font-bold text-slate-100">🔑 Key points</h2>
        <ul className="mt-3 space-y-2 text-sm text-slate-300">
          {lesson.key_points.map((kp) => (
            <li key={kp} className="rounded-lg border border-slate-800 bg-slate-950/50 px-4 py-2">{kp}</li>
          ))}
        </ul>
      </section>

      {lesson.practice.length > 0 && (
        <section className="mt-6 rounded-xl border border-slate-700/60 bg-slate-900/60 p-5">
          <h2 className="font-bold text-slate-100">🏋️ Practice challenges</h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-slate-300">
            {lesson.practice.map((p) => <li key={p}>{p}</li>)}
          </ul>
        </section>
      )}

      <QuizEngine lessonId={lesson.id} quiz={lesson.quiz} />

      <div className="mt-8 flex items-center justify-between">
        <LessonCompleteButton lessonId={lesson.id} />
      </div>

      <nav aria-label="Lesson navigation" className="mt-8 flex justify-between gap-4 border-t border-slate-800 pt-6 text-sm">
        {prev ? (
          <Link className="text-slate-400 hover:text-white" href={`/courses/${prev.courseId}/${prev.lessonId}`}>
            ← previous
          </Link>
        ) : <span />}
        {next ? (
          <Link className="text-slate-400 hover:text-white" href={`/courses/${next.courseId}/${next.lessonId}`}>
            next →
          </Link>
        ) : (
          <Link className="text-violet-300 hover:text-white" href={`/courses/${course.id}/capstone`}>
            🎓 capstone →
          </Link>
        )}
      </nav>
    </article>
  );
}
