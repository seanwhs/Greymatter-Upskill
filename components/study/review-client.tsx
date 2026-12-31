"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export type Question = {
  id: string; course: string; href: string; q: string;
  options: readonly string[]; answer: number; explain: string;
};

const KEY = "gm-review-missed";

function shuffle<T>(items: T[]) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function ReviewClient({ questions }: { questions: Question[] }) {
  const [course, setCourse] = useState("");
  const [missed, setMissed] = useState<string[]>([]);
  const [round, setRound] = useState<(Question & { order: number[] })[]>([]);
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [right, setRight] = useState(0);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "[]");
      if (Array.isArray(saved)) setMissed(saved);
    } catch {}
  }, []);

  const pool = questions.filter((q) => !course || q.course === course);
  const poolMissed = pool.filter((q) => missed.includes(q.id));

  function start(from: Question[]) {
    setRound(shuffle(from).slice(0, 10).map((q) => ({ ...q, order: shuffle([0, 1, 2, 3]) })));
    setAt(0); setPicked(null); setRight(0);
  }

  function choose(i: number) {
    const q = round[at];
    setPicked(i);
    const ok = i === q.answer;
    if (ok) setRight((n) => n + 1);
    const next = ok ? missed.filter((id) => id !== q.id) : [...new Set([...missed, q.id])];
    setMissed(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
  }

  const q = round[at];
  const button = "rounded-xl border border-slate-700 px-4 py-2 hover:border-violet-500 disabled:opacity-40";

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <h1 className="text-3xl font-black">Review</h1>
      {!q ? (
        <>
          {round.length > 0 && <p role="status" className="text-xl">You got {right} of {round.length}.</p>}
          <p className="text-slate-400">Ten random questions. Ones you miss are saved in this browser until you get them right.</p>
          <select aria-label="Course" value={course} onChange={(e) => setCourse(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100">
            <option value="">All courses</option>
            {[...new Set(questions.map((x) => x.course))].map((c) => <option key={c}>{c}</option>)}
          </select>
          <div className="flex flex-wrap gap-3">
            <button className={button} onClick={() => start(pool)}>Start review</button>
            <button className={button} disabled={!poolMissed.length} onClick={() => start(poolMissed)}>Retry missed ({poolMissed.length})</button>
          </div>
        </>
      ) : (
        <>
          <p className="text-sm text-slate-400">Question {at + 1} of {round.length}, {q.course}</p>
          <h2 className="text-lg font-semibold">{q.q}</h2>
          <div className="grid gap-2">
            {q.order.map((i) => (
              <button
                key={i}
                disabled={picked !== null}
                onClick={() => choose(i)}
                className={`rounded-xl border px-4 py-3 text-left ${picked !== null && i === q.answer ? "border-teal-400" : picked === i ? "border-rose-400" : "border-slate-700 hover:border-violet-500"}`}
              >
                {q.options[i]}
                {picked !== null && i === q.answer && " (correct)"}
                {picked === i && i !== q.answer && " (your answer)"}
              </button>
            ))}
          </div>
          {picked !== null && (
            <div className="space-y-3">
              <p role="status">{q.explain}</p>
              <div className="flex gap-4">
                <button className={button} onClick={() => { setAt(at + 1); setPicked(null); }}>
                  {at + 1 < round.length ? "Next question" : "See score"}
                </button>
                <Link href={q.href} className="self-center text-violet-400 underline">Reread the lesson</Link>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
