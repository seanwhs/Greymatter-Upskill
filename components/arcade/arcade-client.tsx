"use client";

/**
 * The Arcade — eight small games, one shared shell, one XP rule: finish a
 * round at ≥60% and you win (+5 XP through the progress engine's games
 * counter). Everything is client-side; banks arrive as serialisable props so
 * the page stays statically exportable.
 */
import Link from "next/link";
import * as React from "react";

import { useProgress } from "@/components/progress/progress-provider";
import { Button } from "@/components/ui/button";
import type { TrueFalseItem } from "@/content/arcade/drill-bank";
import type { PipelinePuzzle, RegexItem, SpotBugPuzzle, TracerItem } from "@/content/arcade/puzzles";
import type { QuizQuestion } from "@/lib/arcade/engine";
import {
  WIN_BAR,
  binaryRound,
  isWin,
  mulberry32,
  pipelineRound,
  seededShuffle,
  termDuelRound,
  type BinaryQuestion,
} from "@/lib/arcade/engine";

export type GlossaryEntry = [term: string, def: string];

const GAMES = [
  { id: "rush", title: "Quiz Rush", icon: "⚡", blurb: "60 seconds. Streak multipliers. How many can you bank?" },
  { id: "tf", title: "True/False Blitz", icon: "⚖️", blurb: "Fast statements, three lives, no mercy." },
  { id: "terms", title: "Term Duel", icon: "🔗", blurb: "Match the glossary terms to their definitions." },
  { id: "bug", title: "Spot the Bug", icon: "🐞", blurb: "Read the code. Find the line that bites." },
  { id: "pipe", title: "Pipeline Puzzle", icon: "🔀", blurb: "Put the steps in the right order." },
  { id: "binary", title: "Binary Blitz", icon: "0️⃣", blurb: "Conversions and bitwise ops against the clock." },
  { id: "regex", title: "Regex Rally", icon: "🧭", blurb: "Which string survives the pattern?" },
  { id: "trace", title: "Code Tracer", icon: "🧠", blurb: "Predict the output before the machine does." },
] as const;

type GameId = (typeof GAMES)[number]["id"];

const freshSeed = () => (Date.now() % 0x7fffffff) | 1;

export function ArcadeClient({
  bank,
  tfBank,
  spotBug,
  pipelines,
  regex,
  tracer,
  glossary,
}: {
  bank: QuizQuestion[];
  tfBank: TrueFalseItem[];
  spotBug: SpotBugPuzzle[];
  pipelines: PipelinePuzzle[];
  regex: RegexItem[];
  tracer: TracerItem[];
  glossary: GlossaryEntry[];
}) {
  const [game, setGame] = React.useState<GameId | null>(null);

  if (game) {
    const meta = GAMES.find((g) => g.id === game)!;
    return (
      <div className="space-y-4">
        <button onClick={() => setGame(null)} className="text-sm text-violet-300 underline hover:text-violet-200">
          ← all games
        </button>
        <h1 className="text-2xl font-black text-slate-100">
          {meta.icon} {meta.title}
        </h1>
        {game === "rush" && <QuizRush bank={bank} />}
        {game === "tf" && <TrueFalseBlitz bank={tfBank} />}
        {game === "terms" && <TermDuel glossary={glossary} />}
        {game === "bug" && <SpotTheBug bank={spotBug} />}
        {game === "pipe" && <PipelinePuzzleGame bank={pipelines} />}
        {game === "binary" && <BinaryBlitz />}
        {game === "regex" && <RegexRally bank={regex} />}
        {game === "trace" && <CodeTracer bank={tracer} />}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-black text-slate-100">🕹️ The Arcade</h1>
        <p className="mt-2 max-w-2xl text-slate-400">
          Eight tiny games built from the course material. Score {Math.round(WIN_BAR * 100)}% or better
          in a round to win <strong className="text-violet-300">+5 XP</strong> — wins stack, replays are free.
        </p>
      </header>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {GAMES.map((g) => (
          <button
            key={g.id}
            onClick={() => setGame(g.id)}
            className="gm-card gm-hover-lift group p-4 text-left"
          >
            <span className="text-2xl" aria-hidden>{g.icon}</span>
            <span className="mt-1 block font-bold text-slate-100 group-hover:text-violet-300">{g.title}</span>
            <span className="mt-1 block text-sm text-slate-400">{g.blurb}</span>
          </button>
        ))}
      </div>
      <p className="text-sm text-slate-500">
        Want something calmer? Try the <Link className="text-violet-300 underline" href="/drill">Daily Drill ⚡</Link> —
        ten questions a day, the same ten for everyone.
      </p>
    </div>
  );
}

// ---------- shared pieces ----------

function RoundResult({ score, total, onAgain }: { score: number; total: number; onAgain: () => void }) {
  const { addGames, summary } = useProgress();
  const won = isWin(score, total);
  const [claimed, setClaimed] = React.useState(false);

  React.useEffect(() => {
    if (won && !claimed) {
      setClaimed(true);
      addGames(1).catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [won]);

  return (
    <div className="gm-card mx-auto max-w-md p-6 text-center" role="status">
      <p className="text-4xl" aria-hidden>{won ? "🏆" : "🫡"}</p>
      <p className="mt-2 text-xl font-black text-slate-100">
        {score} / {total}
      </p>
      {won ? (
        <p className="mt-1 text-violet-300">Win! +5 XP · games: {summary.games}</p>
      ) : (
        <p className="mt-1 text-slate-400">So close — {Math.round(WIN_BAR * 100)}% takes the win.</p>
      )}
      <Button className="mt-4" onClick={onAgain}>
        Play again
      </Button>
    </div>
  );
}

function Score({ value }: { value: number }) {
  return <span className="tabular-nums text-slate-400">score {value}</span>;
}

const optionButton =
  "block w-full rounded-xl border border-slate-700 bg-slate-900/60 px-4 py-2.5 text-left text-slate-100 transition-colors hover:border-violet-500 hover:bg-violet-500/10";

// ---------- 1. Quiz Rush ----------

function QuizRush({ bank }: { bank: QuizQuestion[] }) {
  const [round, setRound] = React.useState<QuizQuestion[] | null>(null);
  const [at, setAt] = React.useState(0);
  const [picked, setPicked] = React.useState<number | null>(null);
  const [score, setScore] = React.useState(0);
  const [streak, setStreak] = React.useState(0);
  const [best, setBest] = React.useState(0);
  const [left, setLeft] = React.useState(60);
  const [done, setDone] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setInterval> | null>(null);

  function start() {
    const rand = (n: number) => Math.floor(Math.random() * n);
    const qs = [...bank].sort(() => rand(3) - 1).slice(0, 30).map((q, i) => {
      const order = seededShuffle([0, 1, 2, 3], mulberry32(freshSeed() + i * 1013));
      return { ...q, options: order.map((k) => q.options[k]) as QuizQuestion["options"], answer: order.indexOf(q.answer) };
    });
    setRound(qs);
    setAt(0); setPicked(null); setScore(0); setStreak(0); setLeft(60); setDone(false);
    if (timer.current) clearInterval(timer.current);
    timer.current = setInterval(() => {
      setLeft((t) => {
        if (t <= 1) {
          if (timer.current) clearInterval(timer.current);
          setDone(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  }
  React.useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);

  if (!round) {
    return (
      <div className="gm-card mx-auto max-w-md p-6 text-center">
        <p className="text-slate-400">60 seconds on the clock. Right answers bank 1 + streak bonus.</p>
        <Button className="mt-4" onClick={start}>Start</Button>
      </div>
    );
  }
  if (done || at >= round.length) {
    if (timer.current) clearInterval(timer.current);
    return (
      <div>
        <p className="mb-2 text-center text-sm text-slate-400">best streak this run: {best}</p>
        <RoundResult score={score} total={Math.max(at, 1)} onAgain={start} />
      </div>
    );
  }

  const q = round[at];
  function choose(i: number) {
    if (picked !== null) return;
    setPicked(i);
    if (i === q.answer) {
      setStreak((s) => { const n = s + 1; setBest((b) => Math.max(b, n)); return n; });
      setScore((s) => s + 1 + Math.min(streak, 4)); // streak bonus caps at +4
    } else {
      setStreak(0);
    }
    setTimeout(() => { setPicked(null); setAt((a) => a + 1); }, 450);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-center justify-between text-sm">
        <span className="tabular-nums font-bold text-amber-300">⏱ {left}s</span>
        <Score value={score} />
        <span className="text-slate-400">🔥 {streak}</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
        <div className="h-full bg-amber-400 transition-all duration-1000" style={{ width: `${(left / 60) * 100}%` }} />
      </div>
      <p className="text-xs text-slate-500">{q.tag}</p>
      <p className="text-lg font-bold text-slate-100">{q.q}</p>
      <div className="space-y-2">
        {q.options.map((o, i) => (
          <button key={i} onClick={() => choose(i)} className={optionButton + (picked !== null && i === q.answer ? " !border-emerald-500" : picked === i ? " !border-rose-500" : "")}>
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}

// ---------- 2. True/False Blitz ----------

function TrueFalseBlitz({ bank }: { bank: TrueFalseItem[] }) {
  const [round, setRound] = React.useState<TrueFalseItem[] | null>(null);
  const [at, setAt] = React.useState(0);
  const [score, setScore] = React.useState(0);
  const [lives, setLives] = React.useState(3);
  const [flash, setFlash] = React.useState<null | boolean>(null);

  const start = () => {
    const shuffled = [...bank].sort(() => Math.random() - 0.5).slice(0, 16);
    setRound(shuffled); setAt(0); setScore(0); setLives(3); setFlash(null);
  };

  if (!round) {
    return (
      <div className="gm-card mx-auto max-w-md p-6 text-center">
        <p className="text-slate-400">16 statements, 3 lives. One wrong answer costs a life.</p>
        <Button className="mt-4" onClick={start}>Start</Button>
      </div>
    );
  }
  if (at >= round.length || lives <= 0) {
    return <RoundResult score={score} total={Math.max(at, 1)} onAgain={start} />;
  }

  const item = round[at];
  function answer(guess: boolean) {
    if (flash !== null) return;
    const ok = guess === item.isTrue;
    setFlash(ok);
    if (ok) setScore((s) => s + 1);
    else setLives((l) => l - 1);
    setTimeout(() => { setFlash(null); setAt((a) => a + 1); }, 550);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-center justify-between text-sm">
        <span className="text-rose-400">{"❤️".repeat(Math.max(lives, 0))}</span>
        <Score value={score} />
        <span className="text-slate-500">{at + 1}/{round.length}</span>
      </div>
      <p className={`rounded-xl border p-5 text-center text-lg font-bold ${flash === null ? "border-slate-700 text-slate-100" : flash ? "border-emerald-500 text-emerald-300" : "border-rose-500 text-rose-300"}`}>
        {item.statement}
      </p>
      {flash !== null && <p className="text-center text-sm text-slate-400">{item.explain}</p>}
      <div className="flex justify-center gap-3">
        <Button variant="ghost" onClick={() => answer(true)}>👍 True</Button>
        <Button variant="ghost" onClick={() => answer(false)}>👎 False</Button>
      </div>
    </div>
  );
}

// ---------- 3. Term Duel ----------

function TermDuel({ glossary }: { glossary: GlossaryEntry[] }) {
  const [round, setRound] = React.useState<{ pairs: { term: string; def: string }[]; defsShuffled: string[] } | null>(null);
  const [selTerm, setSelTerm] = React.useState<string | null>(null);
  const [matched, setMatched] = React.useState<Record<string, string>>({});
  const [wrong, setWrong] = React.useState<string | null>(null);
  const [misses, setMisses] = React.useState(0);
  const [roundNo, setRoundNo] = React.useState(0);
  const [wins, setWins] = React.useState(0);
  const [score, setScore] = React.useState(0);

  const start = () => {
    setRound(termDuelRound(glossary, freshSeed(), 5));
    setSelTerm(null); setMatched({}); setWrong(null); setMisses(0); setRoundNo(1); setScore(0); setWins(0);
  };

  if (!round) {
    return (
      <div className="gm-card mx-auto max-w-md p-6 text-center">
        <p className="text-slate-400">Three rounds of five pairs. Match a term to its definition — fewest slips wins.</p>
        <Button className="mt-4" onClick={start}>Start</Button>
      </div>
    );
  }

  const done = Object.keys(matched).length === round.pairs.length;

  function pickDef(def: string) {
    if (!selTerm || matched[selTerm]) return;
    const pair = round!.pairs.find((p) => p.term === selTerm)!;
    if (pair.def === def) {
      setMatched((m) => ({ ...m, [selTerm]: def }));
      setSelTerm(null); setWrong(null);
    } else {
      setWrong(def); setMisses((m) => m + 1);
      setTimeout(() => setWrong(null), 500);
    }
  }

  if (done) {
    const clean = misses === 0;
    const newScore = score + (clean ? 5 : Math.max(0, 3 - misses));
    const finished = roundNo >= 3;
    if (finished) {
      return <RoundResult score={newScore} total={15} onAgain={start} />;
    }
    return (
      <div className="gm-card mx-auto max-w-md p-6 text-center" role="status">
        <p className="font-bold text-slate-100">Round {roundNo} cleared — {misses} miss{misses === 1 ? "" : "es"}</p>
        <Button
          className="mt-4"
          onClick={() => {
            setScore(newScore);
            setWins((w) => w + 1);
            setRound(termDuelRound(glossary, freshSeed(), 5));
            setMatched({}); setSelTerm(null); setMisses(0); setRoundNo((r) => r + 1);
          }}
        >
          Round {roundNo + 1} →
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-center justify-between text-sm">
        <span className="text-slate-400">round {roundNo}/3</span>
        <Score value={score} />
        <span className="text-slate-500">misses {misses}</span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          {round.pairs.map((p) => {
            const matchedNow = Boolean(matched[p.term]);
            return (
              <button
                key={p.term}
                onClick={() => !matchedNow && setSelTerm(p.term)}
                disabled={matchedNow}
                className={
                  "block w-full rounded-xl border px-4 py-2 text-left font-semibold " +
                  (matchedNow
                    ? "border-emerald-600/60 bg-emerald-500/10 text-emerald-300"
                    : selTerm === p.term
                      ? "border-violet-400 bg-violet-500/15 text-violet-200"
                      : "border-slate-700 text-slate-100 hover:border-violet-500")
                }
              >
                {p.term}
              </button>
            );
          })}
        </div>
        <div className="space-y-2">
          {round.defsShuffled.map((def) => {
            const used = Object.values(matched).includes(def);
            return (
              <button
                key={def}
                onClick={() => pickDef(def)}
                disabled={used}
                className={
                  "block w-full rounded-xl border px-4 py-2 text-left text-sm " +
                  (used
                    ? "border-emerald-600/60 bg-emerald-500/10 text-emerald-300"
                    : wrong === def
                      ? "border-rose-500 bg-rose-500/10 text-rose-200"
                      : "border-slate-700 text-slate-300 hover:border-violet-500")
                }
              >
                {def}
              </button>
            );
          })}
        </div>
      </div>
      <p className="text-center text-xs text-slate-500">tap a term, then its definition</p>
    </div>
  );
}

// ---------- 4. Spot the Bug ----------

function SpotTheBug({ bank }: { bank: SpotBugPuzzle[] }) {
  const [round, setRound] = React.useState<SpotBugPuzzle[] | null>(null);
  const [at, setAt] = React.useState(0);
  const [score, setScore] = React.useState(0);
  const [picked, setPicked] = React.useState<number | null>(null);

  const start = () => {
    setRound([...bank].sort(() => Math.random() - 0.5).slice(0, 8));
    setAt(0); setScore(0); setPicked(null);
  };

  if (!round) {
    return (
      <div className="gm-card mx-auto max-w-md p-6 text-center">
        <p className="text-slate-400">Eight snippets, one bug each. Click the line you'd fix.</p>
        <Button className="mt-4" onClick={start}>Start</Button>
      </div>
    );
  }
  if (at >= round.length) {
    return <RoundResult score={score} total={round.length} onAgain={start} />;
  }

  const p = round[at];
  const lines = p.code.split("\n");

  function choose(i: number) {
    if (picked !== null) return;
    setPicked(i);
    if (i === p.bugLine) setScore((s) => s + 1);
    setTimeout(() => { setPicked(null); setAt((a) => a + 1); }, 1600);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-center justify-between text-sm">
        <span className="font-bold text-slate-200">{p.title}</span>
        <Score value={score} />
        <span className="text-slate-500">{at + 1}/{round.length}</span>
      </div>
      <pre className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/80 p-4 text-sm leading-6">
        {lines.map((line, i) => (
          <div
            key={i}
            onClick={() => choose(i)}
            className={
              "cursor-pointer rounded px-2 " +
              (picked === null
                ? "hover:bg-violet-500/15"
                : i === p.bugLine
                  ? "bg-emerald-500/15 text-emerald-300"
                  : picked === i
                    ? "bg-rose-500/15 text-rose-300"
                    : "opacity-70")
            }
          >
            <span className="mr-3 inline-block w-6 select-none text-right text-slate-600">{i + 1}</span>
            <code className="text-slate-200">{line || " "}</code>
          </div>
        ))}
      </pre>
      {picked !== null && <p className="rounded-lg border border-slate-700 bg-slate-900/60 p-3 text-sm text-slate-300">{p.explain}</p>}
    </div>
  );
}

// ---------- 5. Pipeline Puzzle ----------

function PipelinePuzzleGame({ bank }: { bank: PipelinePuzzle[] }) {
  const [puzzle, setPuzzle] = React.useState<PipelinePuzzle | null>(null);
  const [shown, setShown] = React.useState<string[]>([]);
  const [placed, setPlaced] = React.useState<string[]>([]);
  const [wrong, setWrong] = React.useState(false);
  const [score, setScore] = React.useState(0);
  const [done, setDone] = React.useState(false);
  const [count, setCount] = React.useState(0);

  const load = (n: number, sc: string[]) => {
    const p = bank[Math.floor(Math.random() * bank.length)];
    setPuzzle(p);
    setShown(pipelineRound(p.steps, freshSeed()).shown.filter((s) => !sc.includes(s)));
    setPlaced(sc);
    setWrong(false);
    setCount(n);
    setDone(false);
  };
  const start = () => load(0, []);

  if (!puzzle) {
    return (
      <div className="gm-card mx-auto max-w-md p-6 text-center">
        <p className="text-slate-400">Four pipelines per round. Rebuild each one, step by step.</p>
        <Button className="mt-4" onClick={start}>Start</Button>
      </div>
    );
  }

  function place(step: string) {
    if (wrong) return;
    const next = [...placed, step];
    const ok = puzzle!.steps[next.length - 1] === step;
    setPlaced(next);
    setShown((s) => s.filter((x) => x !== step));
    if (!ok) {
      setWrong(true);
      setTimeout(() => {
        setPlaced(next.slice(0, -1));
        setShown((s) => [...s, step]);
        setWrong(false);
      }, 700);
      return;
    }
    if (next.length === puzzle!.steps.length) {
      const newScore = score + 1;
      const n = count + 1;
      setScore(newScore);
      if (n >= 4) {
        setDone(true);
        setCount(n);
      } else {
        setTimeout(() => load(n, []), 650);
      }
    }
  }

  if (done) {
    return <RoundResult score={score} total={4} onAgain={start} />;
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-center justify-between text-sm">
        <span className="font-bold text-slate-200">{puzzle.title}</span>
        <Score value={score} />
        <span className="text-slate-500">{count + 1}/4</span>
      </div>
      <ol className="space-y-2">
        {puzzle.steps.map((_, i) => {
          const s = placed[i];
          return (
            <li key={i} className={`rounded-xl border px-4 py-2 text-sm ${s ? (wrong && i === placed.length - 1 ? "border-rose-500 text-rose-300" : "border-emerald-600/60 bg-emerald-500/10 text-emerald-300") : "border-dashed border-slate-700 text-slate-600"}`}>
              {i + 1}. {s ?? "…"}
            </li>
          );
        })}
      </ol>
      <div className="flex flex-wrap gap-2">
        {shown.map((s) => (
          <button key={s} onClick={() => place(s)} className="rounded-lg border border-slate-700 px-3 py-1.5 text-sm text-slate-200 hover:border-violet-500 hover:bg-violet-500/10">
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}

// ---------- 6. Binary Blitz ----------

function BinaryBlitz() {
  const [round, setRound] = React.useState<BinaryQuestion[] | null>(null);
  const [at, setAt] = React.useState(0);
  const [score, setScore] = React.useState(0);
  const [picked, setPicked] = React.useState<number | null>(null);
  const [left, setLeft] = React.useState(75);
  const [done, setDone] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setInterval> | null>(null);

  const start = () => {
    setRound(binaryRound(freshSeed(), 10));
    setAt(0); setScore(0); setPicked(null); setLeft(75);
    if (timer.current) clearInterval(timer.current);
    timer.current = setInterval(() => {
      setLeft((t) => {
        if (t <= 1) { if (timer.current) clearInterval(timer.current); setDone(true); return 0; }
        return t - 1;
      });
    }, 1000);
  };
  React.useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);

  if (!round) {
    return (
      <div className="gm-card mx-auto max-w-md p-6 text-center">
        <p className="text-slate-400">Ten conversions and bitwise ops in 75 seconds. The last few get harder.</p>
        <Button className="mt-4" onClick={start}>Start</Button>
      </div>
    );
  }
  if (done || at >= round.length) {
    if (timer.current) clearInterval(timer.current);
    return <RoundResult score={score} total={Math.max(at, 1)} onAgain={start} />;
  }

  const q = round[at];
  function choose(i: number) {
    if (picked !== null) return;
    setPicked(i);
    if (i === q.answer) setScore((s) => s + 1);
    setTimeout(() => { setPicked(null); setAt((a) => a + 1); }, 500);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-center justify-between text-sm">
        <span className="tabular-nums font-bold text-amber-300">⏱ {left}s</span>
        <Score value={score} />
        <span className="text-slate-500">{at + 1}/{round.length}</span>
      </div>
      <p className="text-center text-xl font-black text-slate-100">{q.prompt}</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {q.options.map((o, i) => (
          <button key={i} onClick={() => choose(i)} className={optionButton + (picked !== null && i === q.answer ? " !border-emerald-500" : picked === i ? " !border-rose-500" : "")}>
            {o}
          </button>
        ))}
      </div>
      {picked !== null && <p className="text-center text-sm text-slate-400">{q.explain}</p>}
    </div>
  );
}

// ---------- 7. Regex Rally ----------

function RegexRally({ bank }: { bank: RegexItem[] }) {
  const [round, setRound] = React.useState<RegexItem[] | null>(null);
  const [at, setAt] = React.useState(0);
  const [score, setScore] = React.useState(0);
  const [picked, setPicked] = React.useState<number | null>(null);

  const start = () => {
    setRound([...bank].sort(() => Math.random() - 0.5).slice(0, 8));
    setAt(0); setScore(0); setPicked(null);
  };

  if (!round) {
    return (
      <div className="gm-card mx-auto max-w-md p-6 text-center">
        <p className="text-slate-400">Eight patterns. Pick the one string each pattern accepts.</p>
        <Button className="mt-4" onClick={start}>Start</Button>
      </div>
    );
  }
  if (at >= round.length) {
    return <RoundResult score={score} total={round.length} onAgain={start} />;
  }

  const item = round[at];
  const options = [item.matches, item.noMatch1, item.noMatch2, item.noMatch3];
  const order = React.useMemo(() => seededShuffle([0, 1, 2, 3], () => Math.random()), [at]);

  function choose(i: number) {
    if (picked !== null) return;
    setPicked(i);
    if (options[order[i]] === item.matches) setScore((s) => s + 1);
    setTimeout(() => { setPicked(null); setAt((a) => a + 1); }, 1400);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-center justify-between text-sm">
        <span className="text-slate-500">{at + 1}/{round.length}</span>
        <Score value={score} />
      </div>
      <p className="text-center text-2xl font-black tracking-tight text-violet-300">/{item.pattern}/</p>
      <div className="space-y-2">
        {order.map((oi, i) => (
          <button key={i} onClick={() => choose(i)} className={optionButton + (picked !== null && options[oi] === item.matches ? " !border-emerald-500" : picked === i ? " !border-rose-500" : "")}>
            <code>{JSON.stringify(options[oi])}</code>
          </button>
        ))}
      </div>
      {picked !== null && <p className="text-center text-sm text-slate-400">{item.explain}</p>}
    </div>
  );
}

// ---------- 8. Code Tracer ----------

function CodeTracer({ bank }: { bank: TracerItem[] }) {
  const [round, setRound] = React.useState<TracerItem[] | null>(null);
  const [at, setAt] = React.useState(0);
  const [score, setScore] = React.useState(0);
  const [picked, setPicked] = React.useState<number | null>(null);

  const start = () => {
    setRound([...bank].sort(() => Math.random() - 0.5).slice(0, 8));
    setAt(0); setScore(0); setPicked(null);
  };

  if (!round) {
    return (
      <div className="gm-card mx-auto max-w-md p-6 text-center">
        <p className="text-slate-400">Eight snippets. Say what the machine prints — before it does.</p>
        <Button className="mt-4" onClick={start}>Start</Button>
      </div>
    );
  }
  if (at >= round.length) {
    return <RoundResult score={score} total={round.length} onAgain={start} />;
  }

  const item = round[at];
  function choose(i: number) {
    if (picked !== null) return;
    setPicked(i);
    if (i === item.answer) setScore((s) => s + 1);
    setTimeout(() => { setPicked(null); setAt((a) => a + 1); }, 1700);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-center justify-between text-sm">
        <span className="text-xs font-bold uppercase tracking-widest text-slate-500">{item.lang}</span>
        <Score value={score} />
        <span className="text-slate-500">{at + 1}/{round.length}</span>
      </div>
      <pre className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/80 p-4 text-sm"><code className="text-slate-200">{item.code}</code></pre>
      <div className="space-y-2">
        {item.options.map((o, i) => (
          <button key={i} onClick={() => choose(i)} className={optionButton + (picked !== null && i === item.answer ? " !border-emerald-500" : picked === i ? " !border-rose-500" : "")}>
            <code>{o}</code>
          </button>
        ))}
      </div>
      {picked !== null && <p className="text-center text-sm text-slate-400">{item.explain}</p>}
    </div>
  );
}
