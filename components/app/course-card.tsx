import Link from "next/link";

import { Progress } from "@/components/ui/progress";
import type { Subject } from "@/lib/content/schema";

export function CourseCard({ subject, progress }: { subject: Subject; progress: number }) {
  return (
    <Link
      href={`/courses/${subject.id}`}
      className="group flex flex-col rounded-xl border border-slate-800 bg-slate-900/60 p-4 transition-colors hover:border-violet-500/60"
    >
      <h3 className="font-bold text-slate-100">
        <span aria-hidden className="mr-2">{subject.icon}</span>
        {subject.title}
      </h3>
      <p className="mt-1 text-sm leading-relaxed text-slate-400">{subject.tagline}</p>
      <p className="mt-auto pt-3 text-xs text-slate-500">
        {subject.difficulty} · {subject.duration}
        {progress > 0 && ` · ${progress}% done`}
      </p>
      {progress > 0 && (
        <div className="mt-2">
          <Progress value={progress} />
        </div>
      )}
    </Link>
  );
}
