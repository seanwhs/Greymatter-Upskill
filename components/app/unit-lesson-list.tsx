"use client";

import * as React from "react";
import Link from "next/link";

import { useProgress } from "@/components/progress/progress-provider";
import type { Subject } from "@/lib/content/schema";

/** Course unit ladder with per-lesson completion state (client island, FR-104). */
export function UnitLessonList({ subject }: { subject: Subject }) {
  const { snapshot } = useProgress();
  return (
    <div className="space-y-6">
      {subject.units.map((unit, ui) => (
        <section key={unit.title}>
          <h3 className="text-sm font-bold uppercase tracking-wide text-violet-300">
            Unit {ui + 1} · {unit.title.split("·").pop()?.trim() ?? unit.title}
          </h3>
          <p className="mt-1 text-sm text-slate-400">{unit.blurb}</p>
          <ul className="mt-3 space-y-2">
            {unit.lessons.map((l) => {
              const done = Boolean(snapshot.completed[l.id]);
              return (
                <li key={l.id}>
                  <Link
                    href={`/courses/${subject.id}/${l.id}`}
                    className="flex items-center gap-3 rounded-lg border border-slate-800 bg-slate-900/50 px-4 py-3 text-sm transition-colors hover:border-violet-500/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
                  >
                    <span aria-hidden>{done ? "✔️" : "📖"}</span>
                    <span className={done ? "text-slate-400 line-through decoration-teal-500/60" : "text-slate-200"}>
                      {l.title}
                    </span>
                    <span className="ml-auto text-xs text-slate-500">{l.minutes} min</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
