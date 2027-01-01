import type { Metadata } from "next";

import { ProgressiveCourseGrid } from "@/components/app/progressive-course-grid";
import { COURSES } from "@/content";

export const metadata: Metadata = {
  title: "Courses",
  description: "All Greymatter Upskill courses: web development, Python, data, AI and security.",
};

export default function CoursesPage() {
  return (
    <div>
      <header className="mb-8">
        <h1 className="text-3xl font-black text-slate-100">Courses</h1>
        <p className="mt-2 max-w-2xl text-slate-400">
          Short lessons, a quiz in each, and a capstone worth +25 XP.
        </p>
      </header>
      <ProgressiveCourseGrid subjects={COURSES} />
    </div>
  );
}
