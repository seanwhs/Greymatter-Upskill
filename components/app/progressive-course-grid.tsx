"use client";

import { useProgress } from "@/components/progress/progress-provider";
import { CourseCard } from "@/components/app/course-card";
import type { Subject } from "@/lib/content/schema";

/** Course grid with live per-course progress (works for guests, FR/PRD §F1). */
export function ProgressiveCourseGrid({ subjects }: { subjects: Subject[] }) {
  const { perCourse, ready } = useProgress();
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {subjects.map((s) => (
        <CourseCard key={s.id} subject={s} progress={ready ? (perCourse[s.id] ?? 0) : 0} />
      ))}
    </div>
  );
}
