"use client";

import * as React from "react";

import { useProgress } from "@/components/progress/progress-provider";
import { PathCard, pathPercent } from "@/components/paths/path-card";
import { PATHS, PATH_GROUPS } from "@/content/paths";

/** Curated learning paths grouped into families; each card opens /paths/[id]. */
export function PathsView() {
  const { perCourse } = useProgress();

  const withState = PATHS.map((p) => ({
    p,
    pct: pathPercent(p, perCourse),
    nextId: p.steps.find((id) => (perCourse[id] ?? 0) < 100),
  }));

  return (
    <div className="space-y-12">
      {PATH_GROUPS.map((g) => {
        const items = withState.filter((x) => x.p.group === g.id);
        if (!items.length) return null;
        return (
          <section key={g.id} aria-labelledby={`grp-${g.id}`}>
            <header className="mb-1 flex items-baseline gap-3">
              <span className="text-xl" aria-hidden>{g.icon}</span>
              <h2 id={`grp-${g.id}`} className="text-lg font-black text-slate-100">
                {g.id}
              </h2>
              <span className="hidden text-sm text-slate-500 sm:inline">{g.tagline}</span>
            </header>
            <div className="mt-4 grid items-stretch gap-4 md:grid-cols-2 xl:grid-cols-3">
              {items.map((x) => (
                <PathCard key={x.p.id} p={x.p} pct={x.pct} nextId={x.nextId} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
