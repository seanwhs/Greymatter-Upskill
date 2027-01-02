"use client";

/**
 * The Daily Drill — ten date-seeded questions, the same for everyone on the
 * same day. First completion each day: +5 XP and the drill streak ticks.
 * Replays are free practice.
 */
import Link from "next/link";
import * as React from "react";

import { useProgress } from "@/components/progress/progress-provider";
import { Button } from "@/components/ui/button";
import type { QuizQuestion } from "@/lib/arcade/engine";
import { drillForDate } from "@/lib/arcade/engine";
import { todayISO } from "@/lib/progress/engine";

export function DrillClient({ bank }: { bank: QuizQuestion[] }) {
  const { summary, completeDailyDrill, ready } = useProgress();
  const [today, setToday] = React.useState("");

  // the date comes from the client's clock — a static export has no server "today"
  React.useEffect(() => setToday(todayISO()), []);

  const questions = React.useMemo(
    () => (today ? drillForDate(today, bank) : []),
    [today, bank],
  );

  const [at, setAt] = React.useState(0);
  const [picked, setPicked] = React.useState<number | null>(null);
  const [score, setScore] = React.useState(0);
  const [claimed, setClaimed] = React.useState(false);
  const [alreadyDone, setAlreadyDone] = React.useState(false);

  React.useEffect(() => {
    if (today && summary.drill.last === today) setAlreadyDone(true);
    else setAlreadyDone(false);
  }, [today, summary.drill.last]);

  const q = questions[at];

  function choose(i: number) {
    if (picked !== null || !q) return;
    setPicked(i);
    if (i === q.answer) setScore((s) => s + 1);
  }

  function next() {
    if (at + 1 >= questions.length) {
      if (!claimed) {
        setClaimed(true);
        completeDailyDrill().catch(() => {});
      }
      return;
    }
    setAt((a) => a + 1);
    setPicked(null);
  }

  const finished = at >= questions.length && questions.length > 0;

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <header>
        <h1 className="text-3xl font-black text-slate-100">⚡ Daily Drill</h1>
        <p className="mt-2 text-slate-400">
          {today ? (
            <>
              {today} · 10 questions, the same for everyone. First finish today grants{" "}
              <strong className="text-violet-300">+5 XP</strong> and extends your drill streak.
            </>
          ) : (
            "Loading today's drill…"
          )}
        </p>
      </header>

      {ready && (
        <div className="flex flex-wrap gap-2 text-sm">
          <span className="rounded-full border border-slate-700 px-3 py-1 text-slate-300">
            🔥 study streak: {summary.streak.days}
          </span>
          <span className="rounded-full border border-slate-700 px-3 py-1 text-slate-300">
            ⚡ drill streak: {summary.drill.days}
          </span>
          {alreadyDone && (
            <span className="rounded-full border border-emerald-600/60 bg-emerald-500/10 px-3 py-1 text-emerald-300">
              today's drill done — replay for practice
            </span>
          )}
        </div>
      )}

      {finished ? (
        <div className="gm-card p-6 text-center" role="status">
          <p className="text-4xl" aria-hidden>{score >= 7 ? "🎯" : "🫡"}</p>
          <p className="mt-2 text-xl font-black text-slate-100">{score} / {questions.length}</p>
          {!alreadyDone && claimed ? (
            <p className="mt-1 text-violet-300">+5 XP banked · drill streak {summary.drill.days} 🔥</p>
          ) : alreadyDone ? (
            <p className="mt-1 text-slate-400">XP was already claimed today — see you tomorrow.</p>
          ) : (
            <p className="mt-1 text-slate-400">claiming your XP…</p>
          )}
          <p className="mt-3 text-sm text-slate-500">
            Tomorrow brings ten new ones. Miss a day and the drill streak resets — the study streak is separate.
          </p>
          <div className="mt-4 flex justify-center gap-3">
            <Button onClick={() => { setAt(0); setScore(0); setPicked(null); }}>Replay for practice</Button>
            <Link href="/arcade">
              <Button variant="ghost">To the arcade 🕹️</Button>
            </Link>
          </div>
        </div>
      ) : q ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-sm">
            <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-xs text-slate-300">{q.tag}</span>
            <span className="text-slate-500">{at + 1} / {questions.length}</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
            <div className="h-full bg-violet-400 transition-all" style={{ width: `${(at / questions.length) * 100}%` }} />
          </div>
          <p className="text-lg font-bold text-slate-100">{q.q}</p>
          <div className="space-y-2">
            {q.options.map((o, i) => (
              <button
                key={i}
                onClick={() => choose(i)}
                disabled={picked !== null}
                className={
                  "block w-full rounded-xl border px-4 py-2.5 text-left transition-colors " +
                  (picked === null
                    ? "border-slate-700 bg-slate-900/60 text-slate-100 hover:border-violet-500 hover:bg-violet-500/10"
                    : i === q.answer
                      ? "border-emerald-500 bg-emerald-500/10 text-emerald-200"
                      : picked === i
                        ? "border-rose-500 bg-rose-500/10 text-rose-200"
                        : "border-slate-800 text-slate-500")
                }
              >
                {o}
              </button>
            ))}
          </div>
          {picked !== null && (
            <div className="space-y-3">
              <p className="rounded-lg border border-slate-700 bg-slate-900/60 p-3 text-sm text-slate-300">{q.explain}</p>
              <Button onClick={next}>{at + 1 >= questions.length ? "Finish" : "Next question"}</Button>
            </div>
          )}
        </div>
      ) : (
        <p className="text-slate-500" role="status">Loading…</p>
      )}
    </div>
  );
}
