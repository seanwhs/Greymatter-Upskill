import type { Metadata } from "next";
import Link from "next/link";

import { MarkdownBody } from "@/components/app/markdown-body";
import { COURSES } from "@/content";

export const metadata: Metadata = {
  title: "Resources",
  description: "Every glossary and cheatsheet, in one place.",
};

export default function ResourcesPage() {
  const totalTerms = COURSES.reduce((n, c) => n + c.glossary.length, 0);
  return (
    <div className="space-y-12">
      <header>
        <h1 className="text-3xl font-black text-slate-100">📚 Resources</h1>
        <p className="mt-2 max-w-2xl text-slate-400">
          Every glossary ({totalTerms} terms) and every cheatsheet across the catalog — the
          reference shelf for the whole gym.
        </p>
      </header>

      <section>
        <h2 className="text-2xl font-black text-slate-100">Glossaries</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {COURSES.map((c) => (
            <details key={c.id} className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
              <summary className="cursor-pointer font-bold text-slate-100">
                {c.icon} {c.title}{" "}
                <span className="text-sm font-normal text-slate-500">({c.glossary.length} terms)</span>
              </summary>
              <dl className="mt-4 space-y-2 text-sm">
                {c.glossary.map(([term, def]) => (
                  <div key={term} className="rounded-lg border border-slate-800 bg-slate-950/50 px-4 py-2">
                    <dt className="font-semibold text-violet-300">{term}</dt>
                    <dd className="text-slate-400">{def}</dd>
                  </div>
                ))}
              </dl>
            </details>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-black text-slate-100">Cheatsheets</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {COURSES.map((c) => (
            <details key={c.id} className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
              <summary className="cursor-pointer font-bold text-slate-100">
                📄 {c.title} cheatsheet
              </summary>
              <div className="mt-4">
                <MarkdownBody source={c.cheatsheet} />
              </div>
            </details>
          ))}
        </div>
      </section>

      <p className="text-sm text-slate-500">
        Want it in a course context? Every cheatsheet also lives at the bottom of its{" "}
        <Link className="text-violet-300 underline" href="/courses">course page</Link>.
      </p>
    </div>
  );
}
