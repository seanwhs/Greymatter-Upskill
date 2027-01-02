"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

type Entry = { id: string; title: string; icon: string; terms: [string, string][] };

/** Site-wide glossary: search + course filter over every course's terms. */
export function GlossaryBrowser({ entries }: { entries: Entry[] }) {
  const [query, setQuery] = useState("");
  const [course, setCourse] = useState("");
  const total = useMemo(() => entries.reduce((n, e) => n + e.terms.length, 0), [entries]);

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const results = useMemo(() => {
    return entries
      .filter((e) => !course || e.id === course)
      .map((e) => ({
        ...e,
        terms: e.terms.filter(
          ([term, def]) => words.every((w) => term.toLowerCase().includes(w) || def.toLowerCase().includes(w)),
        ),
      }))
      .filter((e) => e.terms.length > 0);
  }, [entries, course, words]);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-black text-slate-100">📖 Glossary</h1>
        <p className="mt-2 max-w-2xl text-slate-400">
          All {total} terms across the catalog, in one searchable shelf.
        </p>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          aria-label="Search terms"
          placeholder="Try “race condition” or “index”…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full rounded-xl border border-slate-700 bg-transparent px-4 py-2.5 text-slate-100"
        />
        <select
          aria-label="Filter by course"
          value={course}
          onChange={(e) => setCourse(e.target.value)}
          className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-slate-200"
        >
          <option value="">All courses</option>
          {entries.map((e) => (
            <option key={e.id} value={e.id}>
              {e.title}
            </option>
          ))}
        </select>
      </div>

      <p role="status" className="text-sm text-slate-500">
        {words.length || course
          ? `${results.reduce((n, e) => n + e.terms.length, 0)} matching terms`
          : `${entries.length} courses · ${total} terms`}
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        {results.map((e) => (
          <section key={e.id} className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
            <h2 className="font-bold text-slate-100">
              {e.icon}{" "}
              <Link className="hover:text-violet-300 hover:underline" href={`/courses/${e.id}`}>
                {e.title}
              </Link>{" "}
              <span className="text-sm font-normal text-slate-500">({e.terms.length})</span>
            </h2>
            <dl className="mt-3 space-y-2 text-sm">
              {e.terms.map(([term, def]) => (
                <div key={term} className="rounded-lg border border-slate-800 bg-slate-950/50 px-4 py-2">
                  <dt className="font-semibold text-violet-300">{term}</dt>
                  <dd className="text-slate-400">{def}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </div>
  );
}
