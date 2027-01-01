import Link from "next/link";
import type { Metadata } from "next";

import { ProgressiveCourseGrid } from "@/components/app/progressive-course-grid";
import { COURSES } from "@/content";
import { PATHS } from "@/content/paths";
import { TOTALS } from "@/lib/content/schema";

export const metadata: Metadata = {
  title: "Courses",
  description: `All ${COURSES.length} Greymatter Upskill courses: ${TOTALS.lessons} lessons with runnable code, explained quizzes and capstones — web, Python, data, AI, cloud and security.`,
};

export default function CoursesPage() {
  return (
    <div>
      <header className="mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-400">
          {COURSES.length} courses · {TOTALS.lessons} lessons · {PATHS.length} paths order them
        </p>
        <h1 className="mt-1 text-3xl font-black text-slate-50">Courses</h1>
        <p className="mt-2 max-w-2xl text-slate-400">
          Short lessons, a quiz in each, runnable labs, and a capstone worth +25 XP. Unsure about
          the order? Start from a <Link className="text-violet-300 underline" href="/paths">learning path</Link> instead.
        </p>
      </header>
      <ProgressiveCourseGrid subjects={COURSES} />
    </div>
  );
}
