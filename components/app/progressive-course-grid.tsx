"use client";

import { useState } from "react";

import { useProgress } from "@/components/progress/progress-provider";
import { CourseCard } from "@/components/app/course-card";
import type { Subject } from "@/lib/content/schema";

const GROUPS: [name: string, ids: string[]][] = [
  ["Foundations", ["math_foundations", "spreadsheets", "command_line", "how_the_web_works", "git"]],
  ["Programming", ["html_css_programming", "js_programming", "typescript", "python_programming"]],
  ["Web development", ["react", "nextjs", "flask", "fastapi", "django", "streamlit"]],
  ["Databases", ["sql", "databases", "data_wrangling", "nosql"]],
  ["Data & AI", ["data_science", "machine_learning", "scikit_learn", "tensorflow", "intro_ai", "genai", "prompt_engineering"]],
  ["Craft & delivery", ["testing", "devops", "devsecops", "cloud_computing"]],
  ["Networking and security", ["networking", "appsec", "threat_hunting", "malware_analysis"]],
];

/** Courses grouped by topic, with a filter and live per-course progress. */
export function ProgressiveCourseGrid({ subjects }: { subjects: Subject[] }) {
  const { perCourse, ready } = useProgress();
  const [filter, setFilter] = useState("All");
  const grouped = new Set(GROUPS.flatMap(([, ids]) => ids));
  const groups: [string, string[]][] = [...GROUPS, ["More", subjects.map((s) => s.id).filter((id) => !grouped.has(id))]];

  return (
    <div className="space-y-8">
      <div role="group" aria-label="Filter courses by topic" className="flex flex-wrap gap-2">
        {["All", ...GROUPS.map(([n]) => n)].map((n) => (
          <button
            key={n}
            aria-pressed={filter === n}
            onClick={() => setFilter(n)}
            className={`rounded-full border px-3 py-1.5 text-sm ${filter === n ? "border-violet-500 bg-violet-500/15 text-slate-100" : "border-slate-800 text-slate-400"}`}
          >
            {n}
          </button>
        ))}
      </div>
      {groups.map(([name, ids]) => {
        const list = ids.flatMap((id) => subjects.filter((s) => s.id === id));
        if (!list.length || (filter !== "All" && filter !== name)) return null;
        return (
          <section key={name}>
            <h2 className="mb-3 text-lg font-bold text-slate-100">{name}</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((s) => (
                <CourseCard key={s.id} subject={s} progress={ready ? (perCourse[s.id] ?? 0) : 0} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
