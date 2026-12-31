"use client";

import * as React from "react";

import { useProgress } from "@/components/progress/progress-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { check, CATEGORIES, generate, type Category, type Difficulty } from "@/lib/math/engine";

const DIFF_LABEL = { 1: "🟢 warm-up", 2: "🟡 core", 3: "🔴 stretch" } as const;

export function MathPractice({ compact = false }: { compact?: boolean }) {
  const { addMath, snapshot } = useProgress();
  const [category, setCategory] = React.useState<Category>("Arithmetic");
  const [difficulty, setDifficulty] = React.useState<Difficulty>(1);
  const [seed, setSeed] = React.useState(1);
  const [response, setResponse] = React.useState("");
  const [last, setLast] = React.useState<{ ok: boolean; answer: string } | null>(null);
  const [showTip, setShowTip] = React.useState(false);
  const [streak, setStreak] = React.useState(0);

  const prob = React.useMemo(
    () => generate(category, difficulty, seed * 7919), // legacy seed scaling, kept
    [category, difficulty, seed],
  );

  function newQuestion() {
    setSeed((s) => s + 1);
    setLast(null);
    setShowTip(false);
    setResponse("");
  }

  function doCheck() {
    if (!response.trim()) return;
    const ok = check(response, prob.answer);
    setLast({ ok, answer: prob.answer });
    if (ok) {
      setStreak((n) => n + 1);
      void addMath(1); // +3 XP, batched per answer (count clamp 1..200)
    } else {
      setStreak(0);
    }
  }

  return (
    <section aria-label="Math practice" className={compact ? "" : "rounded-xl border border-slate-700/60 bg-slate-900/60 p-5"}>
      {!compact && (
        <header>
          <h2 className="text-lg font-bold text-slate-100">♾️ Infinite practice</h2>
          <p className="mt-1 text-sm text-slate-400">
            Deterministic generation, the original GreyMatter way: the same (category,
            difficulty, seed) always rebuilds the same question — so a wrong answer is never a
            moving target. Correct answers earn +3 XP.
          </p>
        </header>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <label className="text-sm text-slate-300">
          Category
          <select
            className="ml-2 rounded-lg border border-slate-600 bg-slate-900 px-2 py-1.5 text-sm"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value as Category);
              newQuestion();
            }}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="text-sm text-slate-300">
          Difficulty
          <select
            className="ml-2 rounded-lg border border-slate-600 bg-slate-900 px-2 py-1.5 text-sm"
            value={difficulty}
            onChange={(e) => {
              setDifficulty(Number(e.target.value) as Difficulty);
              newQuestion();
            }}
          >
            <option value={1}>{DIFF_LABEL[1]}</option>
            <option value={2}>{DIFF_LABEL[2]}</option>
            <option value={3}>{DIFF_LABEL[3]}</option>
          </select>
        </label>
        <Button variant="ghost" size="sm" onClick={newQuestion}>🎲 New question</Button>
        {streak > 1 && <Badge tone="teal">streak {streak}</Badge>}
        <Badge tone="violet">total {snapshot.math} answered</Badge>
      </div>
      <p className="mt-5 text-xl font-bold text-slate-100">{prob.question}</p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <input
          className="w-56 rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-sm focus:border-violet-400 focus:outline-none"
          placeholder="Your answer (3/4 or 0.75 both fine)"
          value={response}
          onChange={(e) => setResponse(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && doCheck()}
          aria-label="Your answer"
        />
        <Button size="sm" onClick={doCheck}>Check</Button>
        <Button size="sm" variant="ghost" onClick={() => setShowTip(true)}>💡 Show tip</Button>
      </div>
      {last && (
        <p
          role="status"
          className={
            "mt-4 rounded-lg border px-4 py-3 text-sm leading-relaxed " +
            (last.ok
              ? "border-teal-500/40 bg-teal-500/10 text-teal-200"
              : "border-red-500/40 bg-red-500/10 text-red-200")
          }
        >
          {last.ok
            ? `✅ Correct — streak ${streak} · +3 XP`
            : `❌ Not this time. The answer was ${last.answer}. Tip: ${prob.tip}`}
        </p>
      )}
      {!last && showTip && (
        <p role="status" className="mt-4 rounded-lg border border-slate-600 bg-slate-800/60 px-4 py-3 text-sm text-slate-300">
          💡 {prob.tip}
        </p>
      )}
    </section>
  );
}
