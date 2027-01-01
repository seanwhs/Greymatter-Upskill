import type { Metadata } from "next";

import { PathsView } from "@/components/app/paths-view";
import { PATHS } from "@/content/paths";
import { COURSES } from "@/content";
import { TOTALS } from "@/lib/content/schema";

export const metadata: Metadata = {
  title: "Learning Paths",
  description: `${PATHS.length} curated, dependency-ordered paths through ${COURSES.length} courses and ${TOTALS.lessons} lessons — pick a goal and follow the route.`,
};

export default function PathsPage() {
  return (
    <div>
      <header className="mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-400">
          {PATHS.length} curated journeys
        </p>
        <h1 className="mt-1 text-3xl font-black text-slate-50">🧭 Learning Paths</h1>
        <p className="mt-2 max-w-2xl text-slate-400">
          Don&apos;t wander the catalog alone. Pick a goal, open a path, and follow it course by
          course — every step is ordered so nothing assumes knowledge you don&apos;t have yet. Your
          progress lives inside every card.
        </p>
        <ul className="mt-4 flex flex-wrap gap-2 text-xs text-slate-400">
          <li className="rounded-full border border-slate-800 bg-slate-900/60 px-3 py-1">✅ Each step lists why it comes next</li>
          <li className="rounded-full border border-slate-800 bg-slate-900/60 px-3 py-1">📊 Live completion per path</li>
          <li className="rounded-full border border-slate-800 bg-slate-900/60 px-3 py-1">🔀 Paths overlap on purpose — reuse beats relearn</li>
        </ul>
      </header>
      <PathsView />
    </div>
  );
}
