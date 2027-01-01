"use client";

import Link from "next/link";
import * as React from "react";

import { Progress } from "@/components/ui/progress";
import { BY_ID } from "@/content";
import type { LearningPath } from "@/content/paths";

/** Path % complete from the perCourse map that PathsView forwards. */
export function pathPercent(p: LearningPath, perCourse: Record<string, number>) {
  const done = p.steps.filter((id) => (perCourse[id] ?? 0) >= 100).length;
  const partial = p.steps.filter((id) => {
    const v = perCourse[id] ?? 0;
    return v > 0 && v < 100;
  }).length;
  return Math.round((100 * (done + 0.5 * partial)) / p.steps.length);
}

export function pathCounts(p: LearningPath) {
  let lessons = 0;
  let minutes = 0;
  let known = 0;
  for (const id of p.steps) {
    const c = BY_ID[id];
    if (!c) continue;
    known += 1;
    for (const u of c.units)
      for (const l of u.lessons) {
        lessons += 1;
        minutes += l.minutes;
      }
  }
  return { lessons, hours: Math.round(minutes / 60) || 1, known };
}

const LEVEL_TONE: Record<string, string> = {
  Beginner: "text-emerald-300 border-emerald-500/40 bg-emerald-500/10",
  Intermediate: "text-sky-300 border-sky-500/40 bg-sky-500/10",
  Advanced: "text-rose-300 border-rose-500/40 bg-rose-500/10",
};

function levelTone(level: string) {
  const key = level.includes("Beginner") && !level.includes("→") ? "Beginner" : level.includes("Advanced") ? "Advanced" : level.includes("Intermediate") ? "Intermediate" : "Beginner";
  return LEVEL_TONE[key] ?? "text-violet-300 border-violet-500/40 bg-violet-500/10";
}

/**
 * The journey card on /paths. The whole card is a link to /paths/[id] and
 * shows a live progress bar + the ordered course chain (icons) inside.
 */
export function PathCard({ p, pct, nextId }: { p: LearningPath; pct: number; nextId?: string }) {
  const counts = pathCounts(p);
  return (
    <Link
      href={`/paths/${p.id}`}
      className="gm-card gm-hover-lift group flex flex-col overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
      aria-label={`${p.title} learning path, ${p.steps.length} courses, ${pct}% complete — open`}
    >
      <div
        aria-hidden
        className="h-1 w-full"
        style={{ background: `linear-gradient(90deg, ${p.color}, ${p.color}55 70%, transparent)` }}
      />
      <div className="flex flex-1 flex-col p-5">
        <header className="flex items-start gap-3">
          <span
            aria-hidden
            className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-2xl ring-1 ring-inset ring-white/10"
            style={{ background: `${p.color}22` }}
          >
            {p.icon}
          </span>
          <div className="min-w-0">
            <h3 className="font-bold text-slate-100 group-hover:text-violet-300">{p.title}</h3>
            <p className="mt-0.5 line-clamp-2 text-sm text-slate-400">{p.blurb}</p>
          </div>
          <span className="ml-auto shrink-0 text-sm font-black tabular-nums text-violet-300">{pct}%</span>
        </header>

        <div className="mt-3">
          <Progress value={pct} barClassName={pct >= 100 ? "bg-teal-500" : "bg-violet-500"} />
        </div>

        {/* ordered course chain */}
        <ul className="mt-4 flex flex-wrap items-center gap-1.5" aria-hidden>
          {p.steps.slice(0, 8).map((id) => {
            const c = BY_ID[id];
            return (
              <li key={id} className="flex items-center gap-1.5">
                <span
                  className="grid h-7 w-7 place-items-center rounded-lg bg-slate-800/80 text-sm ring-1 ring-white/5"
                  title={c?.title ?? id}
                >
                  {c?.icon ?? "❔"}
                </span>
                <span className="text-slate-700">›</span>
              </li>
            );
          })}
          {p.steps.length > 8 && (
            <li className="text-xs font-semibold text-slate-500">+{p.steps.length - 8} more</li>
          )}
        </ul>

        <footer className="mt-auto flex flex-wrap items-center gap-2 pt-4 text-xs">
          <span className={"rounded-full border px-2 py-0.5 font-semibold " + levelTone(p.level)}>{p.level}</span>
          <span className="text-slate-500">
            {p.steps.length} courses · {counts.lessons} lessons · ≈{counts.hours}h
          </span>
          {pct >= 100 ? (
            <span className="ml-auto font-bold text-teal-300">Completed ✓</span>
          ) : nextId && BY_ID[nextId] ? (
            <span className="ml-auto font-semibold text-violet-300 transition-transform group-hover:translate-x-0.5">
              {pct ? "Continue" : "Start"}: {BY_ID[nextId]?.title} →
            </span>
          ) : (
            <span className="ml-auto font-semibold text-violet-300">View path →</span>
          )}
        </footer>
      </div>
    </Link>
  );
}
