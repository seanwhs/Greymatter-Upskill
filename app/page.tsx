import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { COURSES } from "@/content";
import { TOTALS } from "@/lib/content/schema";

export default function HomePage() {
  return (
    <div className="space-y-12">
      {/* hero */}
      <section className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 px-6 py-10 text-center sm:px-12">
        <Badge tone="violet">free · FOSS · no signup wall</Badge>
        <h1 className="mt-4 text-4xl font-black tracking-tight text-slate-50 sm:text-5xl">
          Learn. Build. <span className="text-violet-400">Repeat.</span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-slate-400">
          Courses in web development, Python, data, AI and security, with quizzes that explain
          themselves. No signup needed to start.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/courses/math_foundations/mf-101"><Button>Start with Math Foundations</Button></Link>
          <Link href="/paths"><Button variant="ghost">Pick a learning path</Button></Link>
        </div>
        <dl className="mx-auto mt-10 grid max-w-2xl grid-cols-3 gap-4 text-center text-sm">
          <div><dt className="text-slate-500">courses</dt><dd className="text-xl font-black text-slate-200">{TOTALS.courses}</dd></div>
          <div><dt className="text-slate-500">lessons</dt><dd className="text-xl font-black text-slate-200">{TOTALS.lessons}</dd></div>
          <div><dt className="text-slate-500">runnable code blocks</dt><dd className="text-xl font-black text-slate-200">{TOTALS.codeBlocks}</dd></div>
        </dl>
      </section>

      {/* entry points: the full catalog lives on /courses */}
      <section>
        <h2 className="mb-4 text-xl font-black text-slate-100">Where do you want to start?</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["math_foundations", "Foundations"],
            ["html_css_programming", "Web development"],
            ["python_programming", "Python, data and AI"],
            ["networking", "Networking and security"],
          ].map(([id, label]) => (
            <Link key={id} href={`/courses/${id}`} className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 hover:border-violet-500/60">
              <span className="font-bold text-slate-100">{label}</span>
              <span className="mt-1 block text-sm text-slate-400">Begin with {COURSES.find((c) => c.id === id)?.title}</span>
            </Link>
          ))}
        </div>
        <p className="mt-4 text-sm">
          <Link className="text-violet-300 underline" href="/courses">Browse all {TOTALS.courses} courses →</Link>
        </p>
      </section>

      {/* pillars */}
      <section className="grid gap-4 sm:grid-cols-3">
        <Pillar icon="🧪" title="Run everything">
          Every code block runs in the browser — real CPython with numpy/pandas/scikit-learn, a
          live web sandbox, and a neural network you train by hand.
        </Pillar>
        <Pillar icon="💾" title="Progress that persists">
          Guests: saved in your browser. Accounts: saved in Postgres. Sign up and your guest
          progress merges in with one click — nothing lost.
        </Pillar>
        <Pillar icon="🏅" title="Certificates that verify">
          Finish a course and claim a certificate with a public verification code anyone can
          check at /certificates/&lt;code&gt;.
        </Pillar>
      </section>
    </div>
  );
}

function Pillar({ icon, title, children }: { icon: string; title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
      <p className="text-2xl" aria-hidden>{icon}</p>
      <h3 className="mt-2 font-bold text-slate-100">{title}</h3>
      <p className="mt-1 text-sm leading-relaxed text-slate-400">{children}</p>
    </div>
  );
}
