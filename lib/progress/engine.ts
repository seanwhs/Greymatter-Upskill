/**
 * The progress engine — a pure, 1:1 port of the legacy core/progress.py.
 * No React, no Next, no DB: identical semantics over the guest store
 * (localStorage) and the server store (Postgres). XP values, levels, badges
 * and streak rules are frozen from the legacy app.
 *
 * Invariants (asserted by npm run smoke):
 *   xp == 15·lessons + 25·capstones + 10·quizzes + 3·math + 5·games
 *   completing twice never double-awards
 */

export type Snapshot = {
  xp: number;
  completed: Record<string, { ts: string }>; // lesson ids (capstones: "<courseId>-capstone")
  quizzes: Record<string, true>; // quiz ids: "<lessonId>:quiz"
  math: number;
  playRuns: number;
  games: number; // arcade wins + daily drills (v2.0)
  drill: { last: string; days: number }; // daily-drill streak (v2.0)
  streak: { last: string; days: number };
};

export const XP = { lesson: 15, quiz: 10, math: 3, capstone: 25, game: 5 } as const;

export const LEVELS = [
  { at: 0, name: "Neuron", icon: "🧠" },
  { at: 100, name: "Synapse", icon: "⚡" },
  { at: 250, name: "Axon", icon: "🌀" },
  { at: 500, name: "Cortex", icon: "🧩" },
  { at: 900, name: "Hemisphere", icon: "🚀" },
  { at: 1400, name: "Polymath", icon: "🌟" },
  { at: 2000, name: "Mastermind", icon: "👑" },
  { at: 2800, name: "Oracle", icon: "🔮" },
  { at: 4000, name: "Singularity", icon: "🌌" },
] as const;

export type Level = (typeof LEVELS)[number];

export const BADGES = [
  ["first-lesson", "First Contact", "👣", "Complete your first lesson"],
  ["five-lessons", "Getting Somewhere", "🚶", "Complete 5 lessons"],
  ["fifteen-lessons", "Momentum", "🏃", "Complete 15 lessons"],
  ["thirty-lessons", "Scholar", "🎓", "Complete 30 lessons"],
  ["first-quiz", "Quiz Rookie", "❓", "Ace your first quiz"],
  ["five-quizzes", "Quiz Adept", "🧾", "Ace 5 quizzes"],
  ["math-25", "Math Wrangler", "➗", "Answer 25 math practice problems"],
  ["play-1", "Hello, World", "🧪", "Run code in the Playground"],
  ["streak-3", "On a Roll", "🔥", "Study 3 days in a row"],
  ["level-4", "Cortex Online", "🧩", "Reach level Cortex (500 XP)"],
  // v2.0 — arcade, drill, capstones, breadth
  ["capstone-1", "Finisher", "🏁", "Claim your first course capstone"],
  ["game-1", "Arcade Rookie", "🕹️", "Win your first arcade game"],
  ["game-10", "Arcade Regular", "🎮", "Win 10 arcade games"],
  ["game-40", "Quarters Champion", "👾", "Win 40 arcade games"],
  ["drill-1", "Daily Spark", "⚡", "Complete your first Daily Drill"],
  ["drill-7", "Drill Sergeant", "🔁", "Keep a 7-day drill streak"],
  ["polyglot-4", "Polyglot", "🌍", "Complete lessons in 4 different courses"],
  ["level-7", "Mastermind Online", "👑", "Reach level Mastermind (2000 XP)"],
] as const;

export type BadgeId = (typeof BADGES)[number][0];

export function emptySnapshot(): Snapshot {
  return {
    xp: 0, completed: {}, quizzes: {}, math: 0, playRuns: 0, games: 0,
    drill: { last: "", days: 0 },
    streak: { last: "", days: 0 },
  };
}

// ---------- dates (ISO yyyy-mm-dd, local) ----------

export function todayISO(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function shiftISO(iso: string, days: number): string {
  const [y, m, dd] = iso.split("-").map(Number);
  const d = new Date(y, (m ?? 1) - 1, dd ?? 1);
  d.setDate(d.getDate() + days);
  return todayISO(d);
}

// ---------- pure operations ----------

export function level(xp: number): Level {
  let cur: Level = LEVELS[0];
  for (const l of LEVELS) if (xp >= l.at) cur = l;
  return cur;
}

export function nextLevel(xp: number): Level | null {
  return LEVELS.find((l) => l.at > xp) ?? null;
}

/** Streak rule (frozen from legacy): same day = no change, yesterday = +1, else reset to 1. */
export function touchStreak(s: Snapshot, today = todayISO()): Snapshot["streak"] {
  if (s.streak.last === today) return s.streak;
  const days = s.streak.last === shiftISO(today, -1) ? s.streak.days + 1 : 1;
  return { last: today, days };
}

function withStreak(s: Snapshot, today = todayISO()): Snapshot {
  return { ...s, streak: touchStreak(s, today) };
}

export function completeLesson(s: Snapshot, lessonId: string, ts = new Date().toISOString()): Snapshot {
  if (s.completed[lessonId]) return s; // idempotent by shape
  const isCapstone = lessonId.endsWith("-capstone");
  return withStreak({
    ...s,
    completed: { ...s.completed, [lessonId]: { ts } },
    xp: s.xp + (isCapstone ? XP.capstone : XP.lesson),
  });
}

export function completeQuiz(s: Snapshot, quizId: string): Snapshot {
  if (s.quizzes[quizId]) return s;
  return withStreak({ ...s, quizzes: { ...s.quizzes, [quizId]: true }, xp: s.xp + XP.quiz });
}

export function addMath(s: Snapshot, n: number): Snapshot {
  if (n <= 0) return s;
  return withStreak({ ...s, math: s.math + n, xp: s.xp + XP.math * n });
}

export function addPlayRun(s: Snapshot): Snapshot {
  return { ...s, playRuns: s.playRuns + 1 };
}

/** Arcade wins (+ drill completions) — v2.0. One grant per win, idempotent by count. */
export function addGames(s: Snapshot, n: number): Snapshot {
  if (n <= 0) return s;
  return withStreak({ ...s, games: s.games + n, xp: s.xp + XP.game * n });
}

/**
 * The Daily Drill — +5 XP once per calendar day (drill streak mirrors the study
 * streak rule). Idempotent within a day by shape.
 */
export function completeDailyDrill(s: Snapshot, today = todayISO()): Snapshot {
  if (s.drill.last === today) return s;
  const days = s.drill.last === shiftISO(today, -1) ? s.drill.days + 1 : 1;
  return withStreak({
    ...s,
    drill: { last: today, days },
    games: s.games + 1,
    xp: s.xp + XP.game,
  });
}

// ---------- derived (never stored) ----------

export function lessonCount(s: Snapshot): number {
  return Object.keys(s.completed).filter((id) => !id.endsWith("-capstone")).length;
}

export function capstoneCount(s: Snapshot): number {
  return Object.keys(s.completed).filter((id) => id.endsWith("-capstone")).length;
}

export function quizCount(s: Snapshot): number {
  return Object.keys(s.quizzes).length;
}

export type BadgeContext = { distinctCourses?: number };

export function earnedBadges(s: Snapshot, ctx: BadgeContext = {}): Set<string> {
  const nL = lessonCount(s);
  const nQ = quizCount(s);
  const checks: Record<string, boolean> = {
    "first-lesson": nL >= 1,
    "five-lessons": nL >= 5,
    "fifteen-lessons": nL >= 15,
    "thirty-lessons": nL >= 30,
    "first-quiz": nQ >= 1,
    "five-quizzes": nQ >= 5,
    "math-25": s.math >= 25,
    "play-1": s.playRuns >= 1,
    "streak-3": s.streak.days >= 3,
    "level-4": s.xp >= 500,
    // v2.0
    "capstone-1": capstoneCount(s) >= 1,
    "game-1": s.games >= 1,
    "game-10": s.games >= 10,
    "game-40": s.games >= 40,
    "drill-1": s.drill.days >= 1,
    "drill-7": s.drill.days >= 7,
    "polyglot-4": (ctx.distinctCourses ?? 0) >= 4,
    "level-7": s.xp >= 2000,
  };
  return new Set(BADGES.filter(([id]) => checks[id]).map(([id]) => id));
}

export function subjectProgress(
  s: Snapshot,
  courseLessonIds: string[],
): number {
  const done = courseLessonIds.filter((id) => s.completed[id]).length;
  if (courseLessonIds.length === 0) return 0;
  return Math.round((100 * done) / courseLessonIds.length);
}

export type Summary = {
  xp: number;
  level: Level;
  nextLevel: Level | null;
  levelProgress: number; // 0..100 within the current level
  badges: string[];
  streak: Snapshot["streak"];
  math: number;
  playRuns: number;
  games: number;
  drill: Snapshot["drill"];
  lessonCount: number;
  quizCount: number;
};

export function summarize(s: Snapshot): Summary {
  const lv = level(s.xp);
  const nxt = nextLevel(s.xp);
  const levelProgress = nxt
    ? Math.round((100 * (s.xp - lv.at)) / (nxt.at - lv.at))
    : 100;
  return {
    xp: s.xp,
    level: lv,
    nextLevel: nxt,
    levelProgress,
    badges: [...earnedBadges(s)],
    streak: s.streak,
    math: s.math,
    playRuns: s.playRuns,
    games: s.games,
    drill: s.drill,
    lessonCount: lessonCount(s),
    quizCount: quizCount(s),
  };
}

/**
 * XP identity — must hold for every snapshot in every store:
 *   xp == 15·lessons + 25·capstones + 10·quizzes + 3·math + 5·games
 */
export function xpIdentityHolds(s: Snapshot): boolean {
  return (
    s.xp ===
    XP.lesson * lessonCount(s) +
      XP.capstone * capstoneCount(s) +
      XP.quiz * quizCount(s) +
      XP.math * s.math +
      XP.game * s.games
  );
}

// ---------- normalization (import/merge paths) ----------

export function normalizeSnapshot(raw: unknown): Snapshot {
  const base = emptySnapshot();
  if (!raw || typeof raw !== "object") return base;
  const r = raw as Record<string, unknown>;
  const out: Snapshot = {
    xp: Number.isFinite(r.xp) ? Number(r.xp) : 0,
    // normalized from untrusted JSON: entries validated as {ts} objects or true
    completed: plainRecord(r.completed) as Record<string, { ts: string }>,
    quizzes: plainRecord(r.quizzes) as Record<string, true>,
    math: Number.isFinite(r.math) ? Number(r.math) : 0,
    playRuns: Number.isFinite(r.play_runs) ? Number(r.play_runs) : Number.isFinite(r.playRuns) ? Number(r.playRuns) : 0,
    games: Number.isFinite(r.games) ? Number(r.games) : 0,
    drill:
      r.drill && typeof r.drill === "object"
        ? {
            last: typeof (r.drill as Record<string, unknown>).last === "string" ? String((r.drill as Record<string, unknown>).last) : "",
            days: Number.isFinite((r.drill as Record<string, unknown>).days) ? Number((r.drill as Record<string, unknown>).days) : 0,
          }
        : { last: "", days: 0 },
    streak:
      r.streak && typeof r.streak === "object"
        ? {
            last: typeof (r.streak as Record<string, unknown>).last === "string" ? String((r.streak as Record<string, unknown>).last) : "",
            days: Number.isFinite((r.streak as Record<string, unknown>).days) ? Number((r.streak as Record<string, unknown>).days) : 0,
          }
        : { last: "", days: 0 },
  };
  void base;
  return out;
}

function plainRecord(v: unknown): Record<string, { ts: string } | true> {
  const out: Record<string, { ts: string } | true> = {};
  if (v && typeof v === "object") {
    for (const [k, val] of Object.entries(v as Record<string, unknown>)) {
      if (typeof k !== "string" || k.length > 96) continue;
      if (val && typeof val === "object") {
        const ts = (val as Record<string, unknown>).ts;
        out[k] = { ts: typeof ts === "string" ? ts : new Date().toISOString() };
      } else {
        out[k] = true;
      }
    }
  }
  return out;
}
