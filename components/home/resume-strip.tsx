"use client";

import Link from "next/link";

import { useProgress } from "@/components/progress/progress-provider";
import { BY_ID } from "@/content";
import { LESSON_IDS } from "@/content/lesson-ids";
import { PATHS } from "@/content/paths";
import { pathPercent } from "@/components/paths/path-card";

/**
 * The home "continue" line: the in-progress course closest to completion, or
 * the best starting path when nothing is in motion. Guest-local, no server.
 */
export function ResumeStrip() {
  const { perCourse, snapshot, ready } = useProgress();
  if (!ready) return null;

  const entries = Object.entries(perCourse);
  const inProgress = entries
    .filter(([, v]) => v > 0 && v < 100)
    .sort((a, b) => b[1] - a[1]);

  const recommendedPath = PATHS.filter((p) => p.id !== "full_brain")
    .map((p) => ({ p, pct: pathPercent(p, perCourse) }))
    .sort((a, b) => b.pct - a.pct)[0];

  const inProgressCourse = inProgress[0] ? BY_ID[inProgress[0][0]] : undefined;
  const nextLessonId = inProgressCourse
    ? (LESSON_IDS[inProgressCourse.id] ?? []).find(
        (id) => id !== `${inProgressCourse.id}-capstone` && !snapshot.completed[id],
      )
    : undefined;

  if (inProgressCourse) {
    return (
      <Link
        href={nextLessonId ? `/courses/${inProgressCourse.id}/${nextLessonId}` : `/courses/${inProgressCourse.id}`}
        className="gm-card gm-hover-lift mb-8 flex flex-wrap items-center gap-4 p-5"
      >
        <span aria-hidden className="grid h-11 w-11 place-items-center rounded-xl text-2xl" style={{ background: `${inProgressCourse.color}22` }}>
          {inProgressCourse.icon}
        </span>
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-wide text-violet-300">Pick up where you left off</p>
          <p className="font-bold text-slate-100">
            {inProgressCourse.title}
            <span className="ml-2 text-sm font-normal text-slate-400">{perCourse[inProgressCourse.id] ?? 0}% complete</span>
          </p>
        </div>
        <span className="ml-auto rounded-lg bg-violet-500 px-4 py-2 text-sm font-bold text-white">Resume →</span>
      </Link>
    );
  }

  const pct = recommendedPath?.pct ?? 0;
  const p = recommendedPath?.p.id === "full_brain" ? PATHS[0] : recommendedPath?.p ?? PATHS[0];
  return (
    <Link href="/paths" className="gm-card gm-hover-lift mb-8 flex flex-wrap items-center gap-4 p-5">
      <span aria-hidden className="grid h-11 w-11 place-items-center rounded-xl bg-teal-500/15 text-2xl">🧭</span>
      <div className="min-w-0">
        <p className="text-xs font-bold uppercase tracking-wide text-teal-300">{pct > 0 ? "Your path is waiting" : "New here? Start with a path"}</p>
        <p className="font-bold text-slate-100">
          {p.icon} {p.title}
          <span className="ml-2 text-sm font-normal text-slate-400">{p.steps.length} courses · {p.level}</span>
        </p>
      </div>
      <span className="ml-auto rounded-lg bg-violet-500 px-4 py-2 text-sm font-bold text-white">Open paths →</span>
    </Link>
  );
}
