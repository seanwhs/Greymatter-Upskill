import type { Metadata } from "next";

import { ProgressiveCourseGrid } from "@/components/app/progressive-course-grid";
import { COURSES } from "@/content";

export const metadata: Metadata = {
  title: "Courses",
  description: "All 9 Greymatter Upskill courses: math, programming, data, and AI.",
};

export default function CoursesPage() {
  return (
    <div>
      <header className="mb-8">
        <h1 className="text-3xl font-black text-slate-100">Courses</h1>
        <p className="mt-2 max-w-2xl text-slate-400">
          Every course: units of lessons, a runnable code block in most lessons, a quiz that
          teaches, and a capstone worth +25 XP. Foundations first is the recommended entry.
        </p>
      </header>
      <ProgressiveCourseGrid subjects={COURSES} />
    </div>
  );
}
