"use client";

import * as React from "react";
import Link from "next/link";

import { useProgress } from "@/components/progress/progress-provider";
import { Progress } from "@/components/ui/progress";
import { pathPercent, pathCounts } from "@/components/paths/path-card";
import { BY_ID } from "@/content";
import type { LearningPath } from "@/content/paths";

/**
 * The ordered syllabus for one path. Every course step expands into its
 * lessons, with a live ✔ next to each completed lesson. The whole thing is
 * client-side so it reflects guest or member progress instantly.
 */
export function PathSyllabus({ p }: { p: LearningPath }) {
  const { perCourse, snapshot } = useProgress();
  const pct = pathPercent(p, perCourse);
  const nextId = p.steps.find((id) => (perCourse[id] ?? 0) < 100) ?? p.steps[0];
  const [open, setOpen] = React.useState<Record<string, boolean>>(() => ({ [nextId]: true }));

  const totals = pathCounts(p);
  const doneCount = p.steps.filter((id) => (perCourse[id] ?? 0) >= 100).length;

  return (
    <div>
      {/* summary strip */}
      <div className="gm-card mb-6 flex flex-wrap items-center gap-x-6 gap-y-3 p-4 text-sm">
        <div className="flex items-center gap-2">
          <span className="font-black tabular-nums text-violet-300">{pct}%</span>
          <div className="w-40"><Progress value={pct} barClassName={pct >= 100 ? "bg-teal-500" : undefined} /></div>
        </div>
        <span className="text-slate-400">
          <span aria-hidden>📚</span> {doneCount}/{p.steps.length} courses done
        </span>
        <span className="text-slate-400"><span aria-hidden>🧩</span> {totals.lessons} lessons</span>
        <span className="text-slate-400"><span aria-hidden>⏱️</span> ≈{totals.hours}h of study</span>
        <Link
          href={pct >= 100 ? `/courses/${p.steps[0]}` : `/courses/${nextId}`}
          className="ml-auto rounded-lg bg-violet-500 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-violet-400"
        >
          {pct >= 100 ? "Revisit first course" : pct ? "Continue path" : "Start path"} →
        </Link>
      </div>

      <ol className="space-y-4">
        {p.steps.map((id, i) => {
          const c = BY_ID[id];
          const coursePct = perCourse[id] ?? 0;
          const isNext = id === nextId && pct < 100;
          const isOpen = open[id] ?? false;
          if (!c) {
            return (
              <li key={id} className="rounded-xl border border-dashed border-slate-800 p-4 text-sm text-slate-500">
                Step {i + 1}: unknown course <code>{id}</code>
              </li>
            );
          }
          return (
            <li
              key={id}
              className={
                "gm-card gm-hover-lift overflow-hidden " +
                (isNext ? "ring-1 ring-violet-500/50" : "")
              }
            >
              <div className="flex items-stretch">
                <div
                  aria-hidden
                  className="flex w-12 shrink-0 flex-col items-center justify-center gap-1 text-slate-500"
                  style={{ background: `${c.color}${coursePct >= 100 ? "33" : "14"}` }}
                >
                  <span className="text-xs font-black tabular-nums" style={{ color: c.color }}>{i + 1}</span>
                  {coursePct >= 100 ? (
                    <span className="text-teal-400" aria-hidden>✔</span>
                  ) : (
                    <span className="h-6 w-6 rounded-full border-2 border-current opacity-40" />
                  )}
                </div>
                <div className="min-w-0 flex-1 p-4">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="text-xl" aria-hidden>{c.icon}</span>
                    <Link href={`/courses/${c.id}`} className="font-bold text-slate-100 hover:text-violet-300">
                      {c.title}
                    </Link>
                    {isNext && (
                      <span className="rounded-full bg-violet-500/15 px-2 py-0.5 text-[11px] font-bold text-violet-300">
                        up next
                      </span>
                    )}
                    <span className="ml-auto text-xs tabular-nums text-slate-500">
                      {coursePct >= 100 ? <span className="text-teal-300">done</span> : coursePct ? `${coursePct}%` : c.difficulty}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-400">{c.tagline}</p>
                  <div className="mt-3 flex items-center gap-3">
                    {coursePct > 0 && <div className="flex-1"><Progress value={coursePct} /></div>}
                    <button
                      type="button"
                      onClick={() => setOpen((o) => ({ ...o, [id]: !o[id] }))}
                      aria-expanded={isOpen}
                      className="text-xs font-semibold text-slate-400 hover:text-slate-200"
                    >
                      {isOpen ? "Hide lessons ▴" : `Show ${c.units.reduce((n, u) => n + u.lessons.length, 0)} lessons ▾`}
                    </button>
                  </div>

                  {isOpen && (
                    <ol className="mt-4 space-y-3 border-t border-slate-800 pt-4">
                      {c.units.map((u, ui) => (
                        <li key={u.title}>
                          <p className="text-[11px] font-bold uppercase tracking-wide text-violet-300">
                            Unit {ui + 1} · {u.title.split("·").pop()?.trim() ?? u.title}
                          </p>
                          <ul className="mt-2 grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
                            {u.lessons.map((l) => {
                              const done = Boolean(snapshot.completed[l.id]);
                              return (
                                <li key={l.id}>
                                  <Link
                                    href={`/courses/${c.id}/${l.id}`}
                                    className={
                                      "flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/40 px-3 py-1.5 text-sm transition-colors hover:border-violet-500/50 " +
                                      (done ? "text-slate-500 line-through decoration-teal-500/50" : "text-slate-200")
                                    }
                                  >
                                    <span aria-hidden>{done ? "✔" : "○"}</span>
                                    <span className="truncate">{l.title}</span>
                                    <span className="ml-auto shrink-0 text-[11px] text-slate-500">{l.minutes}m</span>
                                  </Link>
                                </li>
                              );
                            })}
                          </ul>
                        </li>
                      ))}
                      <li>
                        <Link
                          href={`/courses/${c.id}/capstone`}
                          className="inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/40 px-3 py-1.5 text-sm text-amber-300/90 hover:border-amber-500/50"
                        >
                          🎓 Capstone + certificate
                        </Link>
                      </li>
                    </ol>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
