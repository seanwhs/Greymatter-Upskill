/**
 * Guest → server merge policy (docs 04 §6). Pure and testable:
 *   - completions: union; each NEW id awards its XP
 *   - counters:    max(local, server)
 *   - xp:          recomputed server-side (client numbers NEVER trusted)
 *   - streak:      server clock logic, max(days)
 *   - certificates: untouched (verified artifact, never faked)
 * Idempotent by construction: merging the same snapshot twice is a no-op.
 */
import {
  XP,
  type Snapshot,
  lessonCount,
  quizCount,
  capstoneCount,
} from "./engine";

export type ServerProgressState = {
  completed: Set<string>; // lesson ids (incl. capstones)
  quizzes: Set<string>; // quiz ids
  mathCount: number;
  playRuns: number;
  gamesCount: number; // v2.0
  drillDays: number; // v2.0
  drillLast: string; // v2.0 — ISO date, "" when never
  streakDays: number;
};

export type MergePlan = {
  lessonsToInsert: string[]; // guest ids missing server-side (capstones incl.)
  quizzesToInsert: string[];
  mathDelta: number; // max(local, server) − server (≥ 0)
  playDelta: number;
  gamesDelta: number; // v2.0
  mergedDrillDays: number; // v2.0
  mergedDrillLast: string; // v2.0 — ISO date
  mergedStreakDays: number;
  report: {
    lessonsMoved: number;
    quizzesMoved: number;
    mathMoved: number;
    gamesMoved: number;
    xpMoved: number;
  };
};

export function planMerge(server: ServerProgressState, guest: Snapshot): MergePlan {
  const lessonsToInsert = Object.keys(guest.completed).filter(
    (id) => id.length <= 96 && !server.completed.has(id),
  );
  const quizzesToInsert = Object.keys(guest.quizzes).filter(
    (id) => id.length <= 96 && !server.quizzes.has(id),
  );

  const nLessons = lessonsToInsert.filter((id) => !id.endsWith("-capstone")).length;
  const nCapstones = lessonsToInsert.filter((id) => id.endsWith("-capstone")).length;

  const mathDelta = Math.max(0, guest.math - server.mathCount);
  const playDelta = Math.max(0, guest.playRuns - server.playRuns);
  const gamesDelta = Math.max(0, guest.games - server.gamesCount);
  const mergedStreakDays = Math.max(server.streakDays, guest.streak.days);
  // ISO yyyy-mm-dd strings compare lexicographically — max = the more recent day
  const mergedDrillLast = guest.drill.last > server.drillLast ? guest.drill.last : server.drillLast;
  const mergedDrillDays = Math.max(server.drillDays, guest.drill.days);
  const xpMoved =
    XP.lesson * nLessons +
    XP.capstone * nCapstones +
    XP.quiz * quizzesToInsert.length +
    XP.game * gamesDelta;

  return {
    lessonsToInsert,
    quizzesToInsert,
    mathDelta,
    playDelta,
    gamesDelta,
    mergedDrillDays,
    mergedDrillLast,
    mergedStreakDays,
    report: {
      lessonsMoved: lessonsToInsert.length,
      quizzesMoved: quizzesToInsert.length,
      mathMoved: mathDelta,
      gamesMoved: gamesDelta,
      xpMoved,
    },
  };
}

/** Post-merge invariant helpers used by tests and the smoke pass. */
export function mergedTotals(server: ServerProgressState, guest: Snapshot) {
  const completed = new Set([...server.completed, ...Object.keys(guest.completed)]);
  const quizzes = new Set([...server.quizzes, ...Object.keys(guest.quizzes)]);
  return {
    lessons: [...completed].filter((id) => !id.endsWith("-capstone")).length,
    capstones: [...completed].filter((id) => id.endsWith("-capstone")).length,
    quizzes: quizzes.size,
    math: Math.max(server.mathCount, guest.math),
    playRuns: Math.max(server.playRuns, guest.playRuns),
  };
}

// re-exports for convenience
export { lessonCount, quizCount, capstoneCount };
