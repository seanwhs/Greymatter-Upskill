"use client";

import Link from "next/link";
import { useState } from "react";

export type Entry = { kind: "Lesson" | "Term"; title: string; text: string; course: string; href: string };

export function SearchClient({ entries }: { entries: Entry[] }) {
  const [query, setQuery] = useState("");
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const hits = words.length
    ? entries
        .filter((e) => words.every((w) => `${e.title} ${e.text} ${e.course}`.toLowerCase().includes(w)))
        // title matches first
        .sort((a, b) => score(b) - score(a))
    : [];
  function score(e: Entry) {
    return words.filter((w) => e.title.toLowerCase().includes(w)).length;
  }
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <h1 className="text-3xl font-black">Search lessons and terms</h1>
      <input
        type="search"
        aria-label="Search lessons and terms"
        placeholder="Try “gradient” or “flexbox”"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="w-full rounded-xl border border-slate-700 bg-transparent px-4 py-3"
      />
      <p role="status" className="text-sm text-slate-400">
        {!words.length ? "Type to search every course." : hits.length ? `${hits.length} results` : "No matches. Try a shorter word."}
      </p>
      <ul className="divide-y divide-slate-800">
        {hits.slice(0, 40).map((e, i) => (
          <li key={i}>
            <Link href={e.href} className="block py-3 hover:text-violet-400">
              <span className="font-semibold">{e.title}</span>
              <span className="ml-2 text-xs text-slate-500">{e.kind}, {e.course}</span>
              <span className="line-clamp-2 text-sm text-slate-400">{e.text}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
