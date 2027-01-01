import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { MarkdownBody } from "@/components/app/markdown-body";
import { UnitLessonList } from "@/components/app/unit-lesson-list";
import { Badge } from "@/components/ui/badge";
import { COURSES } from "@/content";
import { pathsUsing } from "@/content/paths";
import { courseById } from "@/lib/content/schema";

// Next 16: params are Promises — always await (docs/tutorials 04 §2 note)
export async function generateMetadata({ params }: { params: Promise<{ courseId: string }> }): Promise<Metadata> {
  const { courseId } = await params;
  const course = courseById(courseId);
  if (!course) return {};
  return {
    title: course.title,
    description: course.description,
  };
}

export function generateStaticParams() {
  return COURSES.map((c) => ({ courseId: c.id }));
}

export default async function CoursePage({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId } = await params;
  const course = courseById(courseId);
  if (!course) notFound();
  const lessonCount = course.units.reduce((n, u) => n + u.lessons.length, 0);

  return (
    <article>
      <header className="gm-card relative overflow-hidden p-6">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-1.5" style={{ background: `linear-gradient(90deg, ${course.color}, ${course.color}44 60%, transparent)` }} />
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-4xl" aria-hidden>{course.icon}</span>
          <Badge tone="teal">{course.difficulty}</Badge>
          <Badge>{course.duration}</Badge>
          {course.path_tags.map((t) => (
            <Badge key={t} tone="violet">{t}</Badge>
          ))}
        </div>
        <h1 className="mt-3 text-3xl font-black text-slate-50">{course.title}</h1>
        <p className="mt-1 text-slate-400">{course.tagline}</p>
        <p className="mt-4 max-w-3xl leading-relaxed text-slate-300">{course.description}</p>
        <dl className="mt-5 grid grid-cols-4 gap-3 text-center text-sm">
          <div className="rounded-lg border border-slate-800 bg-slate-950/60 py-2"><dt className="text-slate-500">units</dt><dd className="font-bold text-slate-200">{course.units.length}</dd></div>
          <div className="rounded-lg border border-slate-800 bg-slate-950/60 py-2"><dt className="text-slate-500">lessons</dt><dd className="font-bold text-slate-200">{lessonCount}</dd></div>
          <div className="rounded-lg border border-slate-800 bg-slate-950/60 py-2"><dt className="text-slate-500">glossary</dt><dd className="font-bold text-slate-200">{course.glossary.length}</dd></div>
          <div className="rounded-lg border border-slate-800 bg-slate-950/60 py-2"><dt className="text-slate-500">capstone</dt><dd className="font-bold text-slate-200">+25 XP</dd></div>
        </dl>
      </header>

      <section className="mt-8 grid gap-6 lg:grid-cols-3">
        <div>
          <h2 className="mb-2 font-bold text-slate-100">You&apos;ll be able to</h2>
          <ul className="space-y-1.5 text-sm text-slate-300">
            {course.outcomes.map((o) => <li key={o}>✅ {o}</li>)}
          </ul>
        </div>
        <div>
          <h2 className="mb-2 font-bold text-slate-100">Before you start</h2>
          <ul className="space-y-1.5 text-sm text-slate-300">
            {course.prereqs.map((p) => <li key={p}>📌 {p}</li>)}
          </ul>
        </div>
        <div>
          <h2 className="mb-2 font-bold text-slate-100">Jump to</h2>
          <ul className="space-y-1.5 text-sm">
            <li><Link className="text-violet-300 underline" href={`/courses/${course.id}/capstone`}>🎓 Capstone & certificate</Link></li>
            <li><Link className="text-violet-300 underline" href="/resources">🗂 Glossaries & cheatsheets</Link></li>
            {pathsUsing(course.id).slice(0, 1).map((p) => (
              <li key={p.id}>
                <Link className="text-teal-300 underline" href={`/paths/${p.id}`}>🧭 Follow as part of {p.icon} {p.title}</Link>
              </li>
            ))}
          </ul>
          {pathsUsing(course.id).length > 0 && (
            <div className="mt-4">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Appears in paths</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {pathsUsing(course.id).map((p) => (
                  <Link
                    key={p.id}
                    href={`/paths/${p.id}`}
                    className="rounded-full border border-slate-700/70 px-2.5 py-1 text-xs text-slate-300 hover:border-violet-500/60 hover:text-slate-100"
                  >
                    {p.icon} {p.title}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="mb-4 text-2xl font-black text-slate-100">Units</h2>
        <UnitLessonList subject={course} />
      </section>

      <section className="mt-10">
        <h2 className="mb-2 text-2xl font-black text-slate-100">Cheatsheet</h2>
        <MarkdownBody source={course.cheatsheet} />
      </section>
    </article>
  );
}
