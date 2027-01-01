"use client";

import * as React from "react";
import Link from "next/link";

import { useProgress } from "@/components/progress/progress-provider";
import { Progress } from "@/components/ui/progress";
import { BY_ID } from "@/content";
import { PATHS } from "@/content/paths";

/** The seven curated orderings with per-step progress (FR-106). */
export function PathsView() {
  const { perCourse } = useProgress();
  return (
    <div className="grid items-start gap-4 md:grid-cols-2">
      {PATHS.map((p) => {
        const doneSteps = p.steps.filter((id) => (perCourse[id] ?? 0) >= 100).length;
        const partial = p.steps.filter((id) => (perCourse[id] ?? 0) > 0 && (perCourse[id] ?? 0) < 100).length;
        const pct = Math.round((100 * (doneSteps + 0.5 * partial)) / p.steps.length);
        const next = p.steps.find((id) => (perCourse[id] ?? 0) < 100);
        return (
          <section key={p.id} className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
            <header className="flex items-center gap-3">
              <span className="text-2xl" aria-hidden>{p.icon}</span>
              <div>
                <h2 className="font-bold text-slate-100">{p.title}</h2>
                <p className="text-sm text-slate-400">{p.blurb}</p>
              </div>
              <span className="ml-auto text-xs font-bold text-violet-300 tabular-nums">{pct}%</span>
            </header>
            <div className="mt-3">
              <Progress value={pct} />
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm">
              {next && BY_ID[next] ? (
                <Link className="font-semibold text-violet-300 hover:underline" href={`/courses/${next}`}>
                  {pct ? "Continue" : "Start"}: {BY_ID[next].title} →
                </Link>
              ) : (
                <span className="text-teal-300">Path complete</span>
              )}
            </div>
            <details className="mt-3 border-t border-slate-800 pt-3">
            <summary className="cursor-pointer text-sm text-slate-400">See all {p.steps.length} courses</summary>
            <ol className="mt-3 space-y-2">
              {p.steps.map((stepId, i) => {
                const course = BY_ID[stepId];
                if (!course) return null;
                const coursePct = perCourse[stepId] ?? 0;
                return (
                  <li key={stepId} className="flex items-center gap-3 text-sm">
                    <span className="w-6 text-slate-500 tabular-nums">{i + 1}.</span>
                    <Link
                      className="text-slate-200 hover:text-white hover:underline"
                      href={`/courses/${stepId}`}
                    >
                      {course.icon} {course.title}
                    </Link>
                    <span className={"ml-auto text-xs " + (coursePct === 100 ? "text-teal-300" : "text-slate-500")}>
                      {coursePct === 100 ? "done" : coursePct ? `${coursePct}%` : ""}
                    </span>
                  </li>
                );
              })}
            </ol>
            </details>
          </section>
        );
      })}
    </div>
  );
}
