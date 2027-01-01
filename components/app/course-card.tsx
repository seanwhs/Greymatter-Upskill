import Link from "next/link";

import { Progress } from "@/components/ui/progress";
import type { Subject } from "@/lib/content/schema";

export function CourseCard({ subject, progress }: { subject: Subject; progress: number }) {
  const lessons = subject.units.reduce((n, u) => n + u.lessons.length, 0);
  return (
    <Link
      href={`/courses/${subject.id}`}
      className="group relative flex flex-col overflow-hidden rounded-xl border border-slate-800 bg-slate-900/60 p-4 transition-all hover:-translate-y-0.5 hover:border-violet-500/60 hover:shadow-lg"
    >
      <span
        aria-hidden
        className="absolute inset-x-0 top-0 h-0.5 opacity-60 transition-opacity group-hover:opacity-100"
        style={{ background: `linear-gradient(90deg, ${subject.color}, transparent)` }}
      />
      <h3 className="flex items-center gap-2 font-bold text-slate-100">
        <span
          aria-hidden
          className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-lg transition-transform group-hover:scale-110"
          style={{ background: `${subject.color}1f`, boxShadow: `inset 0 0 0 1px ${subject.color}33` }}
        >
          {subject.icon}
        </span>
        <span className="min-w-0 leading-snug">{subject.title}</span>
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-slate-400">{subject.tagline}</p>
      <p className="mt-auto pt-3 text-xs text-slate-500">
        {subject.difficulty} · {lessons} lessons · {subject.duration}
        {progress > 0 && <span className="font-bold text-violet-300"> · {progress}% done</span>}
      </p>
      {progress > 0 && (
        <div className="mt-2">
          <Progress value={progress} barClassName={progress >= 100 ? "bg-teal-500" : undefined} />
        </div>
      )}
      {progress >= 100 && <span className="absolute right-3 top-3 text-teal-300" aria-label="completed">✓</span>}
    </Link>
  );
}
