import Link from "next/link";

import { FeaturedPaths } from "@/components/home/featured-paths";
import { ResumeStrip } from "@/components/home/resume-strip";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { COURSES } from "@/content";
import { PATHS } from "@/content/paths";
import { TOTALS } from "@/lib/content/schema";

export default function HomePage() {
  return (
    <div className="space-y-14">
      {/* hero */}
      <section className="gm-card gm-hero-mesh relative overflow-hidden px-6 py-12 text-center sm:px-12">
        <div aria-hidden className="pointer-events-none absolute inset-0 gm-grid-fade" />
        <div className="relative">
          <div className="flex flex-wrap justify-center gap-2">
            <Badge tone="violet">free · open source · no signup wall</Badge>
            <Badge tone="teal">☀️ day / 🌙 night — your eyes decide</Badge>
          </div>
          <h1 className="mt-5 text-4xl font-black tracking-tight text-slate-50 sm:text-6xl">
            Learn. Build. <span className="bg-gradient-to-r from-violet-400 to-teal-300 bg-clip-text text-transparent">Repeat.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-slate-400">
            {TOTALS.courses} courses across web, Python, data, AI, cloud and security — {TOTALS.lessons} short
            lessons, {TOTALS.codeBlocks} in-browser code labs, {TOTALS.quizQuestions} quiz questions that
            explain themselves, an <strong className="text-slate-200">8-game arcade</strong>, a daily
            drill, and {PATHS.length} curated paths that decide the order for you.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/paths"><Button>Follow a learning path 🧭</Button></Link>
            <Link href="/drill"><Button variant="ghost">Play the Daily Drill ⚡</Button></Link>
            <Link href="/arcade"><Button variant="ghost">Enter the arcade 🕹️</Button></Link>
          </div>
          <dl className="mx-auto mt-10 grid max-w-3xl grid-cols-2 gap-3 text-center sm:grid-cols-5">
            {[
              [TOTALS.courses, "courses"],
              [TOTALS.lessons, "lessons"],
              [TOTALS.quizQuestions, "quiz questions"],
              [TOTALS.codeBlocks, "code labs"],
              [PATHS.length, "learning paths"],
            ].map(([n, label]) => (
              <div key={label as string} className="gm-card px-2 py-3">
                <dt className="order-2 block text-xs text-slate-500">{label}</dt>
                <dd className="text-2xl font-black tabular-nums text-slate-100">{n}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* live resume / start line */}
      <section aria-label="Your progress">
        <ResumeStrip />

        {/* featured paths: the headline reorganisation */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-black text-slate-100">🧭 Curated learning paths</h2>
          <p className="text-sm text-slate-500">Click a path — open it to see every course, in order, with your progress.</p>
        </div>
        <FeaturedPaths ids={["foundations", "frontend", "data_ml", "ai-literacy", "security", "devops"]} limit={6} />
      </section>

      {/* entry points into the catalog */}
      <section>
        <h2 className="mb-4 text-xl font-black text-slate-100">Or jump straight in</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["spreadsheets", "Total beginner", "Data comfort first — no code required"],
            ["python_programming", "Learn to code", "Python from zero to your own programs"],
            ["react", "Build for the web", "HTML, JS, React and Next.js, in order"],
            ["networking", "Break & defend", "Networking, appsec, threat hunting"],
          ].map(([id, label, line]) => {
            const course = COURSES.find((c) => c.id === id);
            return (
              <Link key={id} href={`/courses/${id}`} className="gm-card gm-hover-lift group p-4">
                <span className="font-bold text-slate-100 group-hover:text-violet-300">
                  {course?.icon} {label}
                </span>
                <span className="mt-1 block text-sm text-slate-400">{line}</span>
                <span className="mt-2 block text-xs text-slate-500">Begin with {course?.title}</span>
              </Link>
            );
          })}
        </div>
        <p className="mt-4 text-sm">
          <Link className="text-violet-300 underline" href="/courses">Browse all {TOTALS.courses} courses →</Link>
        </p>
      </section>

      {/* pillars */}
      <section>
        <h2 className="mb-4 text-xl font-black text-slate-100">Why this works</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <Pillar icon="🧪" title="Run everything">
            Every code block runs in the browser — real CPython with numpy/pandas/scikit-learn, a
            live web sandbox, and a neural network you train by hand.
          </Pillar>
          <Pillar icon="💾" title="Progress that persists">
            Guests: saved in your browser. Accounts: saved in Postgres. Sign up and your guest
            progress merges in with one click — nothing lost. Export/import JSON any time.
          </Pillar>
          <Pillar icon="🏅" title="Certificates that verify">
            Finish a course and claim a certificate with a public verification code anyone can
            check at /certificates/&lt;code&gt;. Spaced review keeps it stuck in long-term memory.
          </Pillar>
          <Pillar icon="🕹️" title="Practice that plays back">
            The Arcade and the date-seeded Daily Drill turn revision into a habit — wins pay
            +5 XP through the same engine as lessons and quizzes.
          </Pillar>
        </div>
      </section>
    </div>
  );
}

function Pillar({ icon, title, children }: { icon: string; title: string; children: React.ReactNode }) {
  return (
    <div className="gm-card gm-hover-lift p-5">
      <p className="text-2xl" aria-hidden>{icon}</p>
      <h3 className="mt-2 font-bold text-slate-100">{title}</h3>
      <p className="mt-1 text-sm leading-relaxed text-slate-400">{children}</p>
    </div>
  );
}
