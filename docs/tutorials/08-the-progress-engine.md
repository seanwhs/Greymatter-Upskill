# Part 08 — The Progress Engine
**Series:** Building Greymatter Upskill · [← Prev](07-the-quiz-engine.md) · [Next →](09-guest-and-server-sync.md) · **Build:** ~60 min

## What you'll build
The pure progress engine — a 1:1 TypeScript port of the legacy `core/progress.py` — and the store interface that lets one engine serve guests and signed-in users identically.

## 1. The snapshot shape

```ts
// lib/progress/engine.ts — pure: no React, no Next, no DB
export type Snapshot = {
  xp: number;
  completed: Record<string, { ts: string }>;  // lesson ids (capstones included)
  quizzes: Record<string, true>;              // quiz ids
  math: number;
  playRuns: number;
  streak: { last: string; days: number };
};

export const XP = { lesson: 15, quiz: 10, math: 3, capstone: 25 };

export const LEVELS = [
  { at: 0,    name: "Neuron",      icon: "🧠" },
  { at: 100,  name: "Synapse",     icon: "⚡" },
  { at: 250,  name: "Axon",        icon: "🌀" },
  { at: 500,  name: "Cortex",      icon: "🧩" },
  { at: 900,  name: "Hemisphere",  icon: "🚀" },
  { at: 1400, name: "Polymath",    icon: "🌟" },
  { at: 2000, name: "Mastermind",  icon: "👑" },
] as const;

export const BADGES = [
  ["first-lesson", "First Contact", "👣"], ["five-lessons", "Getting Somewhere", "🚶"],
  ["fifteen-lessons", "Momentum", "🏃"], ["thirty-lessons", "Scholar", "🎓"],
  ["first-quiz", "Quiz Rookie", "❓"], ["five-quizzes", "Quiz Adept", "🧾"],
  ["math-25", "Math Wrangler", "➗"], ["play-1", "Hello, World", "🧪"],
  ["streak-3", "On a Roll", "🔥"], ["level-4", "Cortex Online", "🧩"],
] as const;
```

## 2. Pure functions — port the semantics, not the framework

```ts
export function level(xp: number) {                    // threshold walk
  return [...LEVELS].reverse().find((l) => xp >= l.at) ?? LEVELS[0];
}

export function earnedBadges(s: Snapshot): Set<string> {
  const nL = Object.keys(s.completed).length;
  const nQ = Object.keys(s.quizzes).length;
  const checks: Record<string, boolean> = {
    "first-lesson": nL >= 1, "five-lessons": nL >= 5,
    "fifteen-lessons": nL >= 15, "thirty-lessons": nL >= 30,
    "first-quiz": nQ >= 1, "five-quizzes": nQ >= 5,
    "math-25": s.math >= 25, "play-1": s.playRuns >= 1,
    "streak-3": s.streak.days >= 3, "level-4": s.xp >= 500,
  };
  return new Set(BADGES.filter(([id]) => checks[id]).map(([id]) => id));
}

export function touchStreak(s: Snapshot, today: string): Snapshot["streak"] {
  if (s.streak.last === today) return s.streak;               // same local day
  const yesterday = shiftISO(today, -1);
  return { last: today, days: s.streak.last === yesterday ? s.streak.days + 1 : 1 };
}

export function completeLesson(s: Snapshot, lessonId: string, ts: string): Snapshot {
  if (s.completed[lessonId]) return s;                        // idempotent by shape
  const isCapstone = lessonId.endsWith("-capstone");
  return { ...s, completed: { ...s.completed, [lessonId]: { ts } },
           xp: s.xp + (isCapstone ? XP.capstone : XP.lesson) };
}
```

Nothing here touches React or fetch — which is why one test suite covers both stores.

## 3. The store interface

```ts
// lib/progress/store.ts
export interface ProgressStore {
  get(): Snapshot;
  completeLesson(lessonId: string): { xpAwarded: number };
  completeQuiz(quizId: string): { xpAwarded: number };
  addMath(n: number): { xpAwarded: number };
  addPlayRun(): void;
  summary(): { xp; level; badges; streak; perCourse };
}
```

- `lib/progress/local-store.ts` — guest implementation over `localStorage` (Part 09).
- The signed-in implementation wraps the `/api/progress/*` endpoints and reconciles from responses (Part 13).
- `ProgressProvider` picks the store once (`useAuth()` → signed-in or guest) and exposes hooks; feature components never know which store is behind them.

## 4. Derived, not stored

Levels, badges, streaks, and per-course percentages are computed on read from the snapshot. There is no badges table and no levels table — the alternative creates consistency bugs you cannot afford as a solo maintainer. Per-course % is `completed ∩ courseLessonIds / courseLessonIds`.

## 5. The XP identity (test it now)

```ts
// tests/engine.test.ts
expect(summary.xp).toBe(
  15 * lessons + 10 * quizzes + 3 * mathCount + 25 * capstones
);
```

This identity holds for every snapshot, in both stores, forever. Part 14 turns it into a property test and wires it into `npm run smoke`.

## Verify your work
- [ ] Constants match the legacy engine exactly (15/10/3/25; thresholds 0/100/250/500/900/1400/2000; all 10 badges).
- [ ] Double-completing a lesson returns `xpAwarded: 0` the second time.
- [ ] Streak: same-day touch = no change; next-day = +1; gap = reset to 1.
- [ ] Badge set for a fabricated snapshot matches the legacy `earned_badges()` output.
- [ ] The engine module has **zero** imports of React/Next/db (grep the file).

## Gotchas
- **Capstones are lesson ids** (`<courseId>-capstone`) in the same `completed` map — matching the legacy engine, and making the certificate eligibility check (Part 12) a set lookup.
- **Dates:** the guest store uses the client's local ISO date; the server store uses the server's clock. Never mix them in one comparison.
