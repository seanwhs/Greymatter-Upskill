"use client";

import Link from "next/link";

import { useProgress } from "@/components/progress/progress-provider";
import { Progress } from "@/components/ui/progress";
import { pathPercent } from "@/components/paths/path-card";
import { PATHS } from "@/content/paths";

/** Compact per-path completion board so the dashboard answers "what's next?". */
export function PathProgress() {
  const { perCourse } = useProgress();

  const rows = PATHS.map((p) => ({ p, pct: pathPercent(p, perCourse) })).sort((a, b) => b.pct - a.pct);
  const started = rows.filter((r) => r.pct > 0 && r.pct < 100);
  const finished = rows.filter((r) => r.pct >= 100);

  return (
    <div className="space-y-3">
      <ul className="grid gap-3 sm:grid-cols-2">
        {(started.length ? started : rows.filter((r) => r.pct === 0).slice(0, started.length || 4)).map(({ p, pct }) => (
          <li key={p.id}>
            <Link
              href={`/paths/${p.id}`}
              className="block rounded-lg border border-slate-800 bg-slate-950/40 p-3 transition-colors hover:border-violet-500/50"
            >
              <div className="flex items-center gap-2 text-sm">
                <span aria-hidden>{p.icon}</span>
                <span className="font-semibold text-slate-200">{p.title}</span>
                <span className="ml-auto text-xs tabular-nums text-violet-300">{pct}%</span>
              </div>
              <div className="mt-2"><Progress value={pct} /></div>
            </Link>
          </li>
        ))}
      </ul>
      {finished.length > 0 && (
        <p className="text-xs text-slate-500">
          🏁 Completed paths:{" "}
          {finished.map(({ p }) => (
            <Link key={p.id} href={`/paths/${p.id}`} className="text-teal-300 hover:underline">
              {p.icon} {p.title}&nbsp;
            </Link>
          ))}
        </p>
      )}
      <p className="text-xs text-slate-500">
        <Link href="/paths" className="text-violet-300 hover:underline">All {PATHS.length} learning paths →</Link>
      </p>
    </div>
  );
}
