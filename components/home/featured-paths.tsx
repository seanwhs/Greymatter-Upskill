"use client";

import Link from "next/link";

import { useProgress } from "@/components/progress/progress-provider";
import { PathCard, pathPercent } from "@/components/paths/path-card";
import { PATHS } from "@/content/paths";

/** The homepage sampler: a few paths, live stats, link to /paths. */
export function FeaturedPaths({ ids, limit }: { ids?: string[]; limit?: number }) {
  const { perCourse } = useProgress();
  const pool = ids ? PATHS.filter((p) => ids.includes(p.id)) : PATHS;
  const list = (limit ? pool.slice(0, limit) : pool).map((p) => ({
    p,
    pct: pathPercent(p, perCourse),
    nextId: p.steps.find((id) => (perCourse[id] ?? 0) < 100),
  }));
  return (
    <div className="grid items-stretch gap-4 md:grid-cols-2 xl:grid-cols-3">
      {list.map((x) => (
        <PathCard key={x.p.id} p={x.p} pct={x.pct} nextId={x.nextId} />
      ))}
      {limit && PATHS.length > list.length && (
        <section className="gm-card flex flex-col items-center justify-center gap-3 p-6 text-center">
          <p className="text-3xl" aria-hidden>🧭</p>
          <p className="font-bold text-slate-100">＋ {PATHS.length - list.length} more paths</p>
          <p className="max-w-[26ch] text-sm text-slate-400">Full-stack builder, data engineering, DevOps, AI literacy…</p>
          <Link href="/paths" className="rounded-lg bg-violet-500 px-4 py-2 text-sm font-bold text-white hover:bg-violet-400">
            Browse all paths
          </Link>
        </section>
      )}
    </div>
  );
}
