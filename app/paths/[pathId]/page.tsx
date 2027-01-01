import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PathSyllabus } from "@/components/paths/path-syllabus";
import { Badge } from "@/components/ui/badge";
import { PATHS, PATHS_BY_ID, pathsUsing } from "@/content/paths";
import { BY_ID } from "@/content";
import { courseById } from "@/lib/content/schema";

export function generateStaticParams() {
  return PATHS.map((p) => ({ pathId: p.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ pathId: string }>;
}): Promise<Metadata> {
  const { pathId } = await params;
  const p = PATHS_BY_ID[pathId];
  if (!p) return {};
  return {
    title: p.title,
    description: `${p.blurb} ${p.steps.length} courses in order: ${p.steps
      .map((s) => BY_ID[s]?.title ?? s)
      .join(" → ")}.`,
  };
}

export default async function PathPage({ params }: { params: Promise<{ pathId: string }> }) {
  const { pathId } = await params;
  const p = PATHS_BY_ID[pathId];
  if (!p) notFound();

  const firstSteps = p.steps.map((s) => courseById(s)).filter(Boolean);

  return (
    <article>
      {/* header */}
      <header className="gm-card gm-hero-mesh relative overflow-hidden p-6 sm:p-8">
        <nav aria-label="Breadcrumb" className="text-xs text-slate-500">
          <Link href="/paths" className="hover:text-slate-300">Paths</Link> / <span className="text-slate-400">{p.title}</span>
        </nav>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <span className="text-4xl" aria-hidden>{p.icon}</span>
          <h1 className="text-2xl font-black tracking-tight text-slate-50 sm:text-3xl">{p.title}</h1>
          <span className="ml-auto flex gap-2">
            <Badge tone="violet">{p.group}</Badge>
            <Badge tone="teal">{p.level}</Badge>
          </span>
        </div>
        <p className="mt-3 max-w-3xl leading-relaxed text-slate-300">{p.blurb}</p>
        <p className="mt-3 inline-flex flex-wrap items-center gap-2 rounded-lg border border-teal-500/30 bg-teal-500/10 px-3 py-1.5 text-sm text-teal-200">
          <span aria-hidden>🎯</span> <strong className="font-bold">Outcome:</strong> {p.goal}
        </p>
        <p className="mt-2 text-sm text-slate-500">{p.time}</p>
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1" style={{ background: `linear-gradient(90deg, ${p.color}, ${p.color}22, transparent)` }} />
      </header>

      {/* how the path flows */}
      <section className="mt-6" aria-label="Path overview">
        <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-500">The route at a glance</h2>
        <ol className="flex flex-wrap items-center gap-y-2 text-sm">
          {p.steps.map((s, i) => {
            const c = BY_ID[s];
            return (
              <li key={s} className="flex items-center">
                <Link
                  href={`/courses/${s}`}
                  className="mx-0.5 rounded-full border border-slate-800 bg-slate-900/60 px-3 py-1 text-slate-300 transition-colors hover:border-violet-500/60 hover:text-slate-100"
                  style={c ? { borderColor: `${c.color}55` } : undefined}
                >
                  {c ? `${c.icon} ${c.title}` : s}
                </Link>
                {i < p.steps.length - 1 && <span className="px-0.5 text-slate-700">→</span>}
              </li>
            );
          })}
        </ol>
      </section>

      {/* live syllabus */}
      <section className="mt-8">
        <h2 className="mb-4 text-xl font-black text-slate-100">Full syllabus — your progress included</h2>
        <PathSyllabus p={p} />
      </section>

      {/* cross paths */}
      {firstSteps.length > 0 && (
        <section className="mt-10 rounded-xl border border-slate-800 bg-slate-900/50 p-5">
          <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">This path shares courses with</h2>
          <p className="mt-2 flex flex-wrap gap-2">
            {PATHS.filter(
              (other) =>
                other.id !== p.id &&
                other.id !== "full_brain" &&
                other.steps.some((s) => p.steps.includes(s)),
            ).map((other) => (
              <Link
                key={other.id}
                href={`/paths/${other.id}`}
                className="rounded-full border border-slate-700/70 px-3 py-1 text-sm text-slate-300 hover:border-violet-500/60 hover:text-slate-100"
              >
                {other.icon} {other.title}
              </Link>
            ))}
          </p>
        </section>
      )}

      {/* next-step CTA */}
      <section className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-violet-500/40 bg-violet-500/10 p-5">
        <p className="font-bold text-slate-100">
          {p.steps.length > 1 ? "Also explore" : "When you finish, continue with"}{" "}
          <span className="font-normal text-slate-400">— paths grow one habit at a time.</span>
        </p>
        <div className="flex flex-wrap gap-2">
          {pathsUsing(p.steps[1] ?? p.steps[0])
            .filter((o) => o.id !== p.id)
            .slice(0, 3)
            .map((o) => (
              <Link
                key={o.id}
                href={`/paths/${o.id}`}
                className="rounded-lg border border-slate-700/70 bg-slate-950/40 px-3 py-1.5 text-sm font-semibold text-slate-200 hover:border-violet-500/60"
              >
                {o.icon} {o.title} →
              </Link>
            ))}
        </div>
      </section>
    </article>
  );
}
