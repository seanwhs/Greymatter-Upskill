import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import type { Subject } from "@/lib/content/schema";

export function CourseCard({ subject, progress }: { subject: Subject; progress: number }) {
  return (
    <Link
      href={`/courses/${subject.id}`}
      className="group relative flex flex-col rounded-xl border border-slate-700/60 bg-slate-900/60 p-5 transition-colors hover:border-violet-500/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
    >
      <div className="flex items-start justify-between">
        <span className="text-3xl" aria-hidden>{subject.icon}</span>
        <Badge tone="teal">{subject.difficulty}</Badge>
      </div>
      <h3 className="mt-3 font-bold text-slate-100 group-hover:text-white">{subject.title}</h3>
      <p className="mt-1 text-sm leading-relaxed text-slate-400">{subject.tagline}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {subject.path_tags.map((t) => (
          <Badge key={t}>{t}</Badge>
        ))}
        <Badge>{subject.duration}</Badge>
      </div>
      <div className="mt-auto pt-4">
        <div className="mb-1.5 flex justify-between text-xs text-slate-500">
          <span>progress</span>
          <span className="tabular-nums">{progress}%</span>
        </div>
        <Progress value={progress} />
      </div>
    </Link>
  );
}
