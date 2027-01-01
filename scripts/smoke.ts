/**
 * Smoke check (FR-703) — imports everything, asserts the frozen inventory,
 * exercises the progress engine (idempotency, merge, level math, XP identity),
 * and validates the math generator's determinism. No DB, no network.
 */
import { COURSES } from "../content";
import { PATHS } from "../content/paths";
import {
  completeLesson,
  completeQuiz,
  addMath,
  earnedBadges,
  emptySnapshot,
  level,
  summarize,
  xpIdentityHolds,
  XP,
} from "../lib/progress/engine";
import { planMerge, mergedTotals } from "../lib/progress/merge";
import { FROZEN_INVENTORY, TOTALS } from "../lib/content/schema";
import { check, generate, CATEGORIES } from "../lib/math/engine";
import type { Snapshot } from "../lib/progress/engine";

const problems: string[] = [];
const step = (ok: boolean, label: string) => {
  console.log((ok ? "  ✓ " : "  ✗ ") + label);
  if (!ok) problems.push(label);
};

// 1. inventory
console.log("inventory:");
const inv = {
  courses: COURSES.length,
  units: TOTALS.units,
  lessons: TOTALS.lessons,
  quizQuestions: TOTALS.quizQuestions,
  codeBlocks: TOTALS.codeBlocks,
  glossaryTerms: TOTALS.glossaryTerms,
};
step(JSON.stringify(inv) === JSON.stringify(FROZEN_INVENTORY),
  `counts ${JSON.stringify(inv)} match frozen ${JSON.stringify(FROZEN_INVENTORY)}`);
step(PATHS.length === 13, `13 learning paths (found ${PATHS.length})`);
step(PATHS.every((p) => p.steps.every((s) => COURSES.some((c) => c.id === s))),
  "every path step references a real course");

// 2. engine: idempotency + XP identity
console.log("progress engine:");
let s = emptySnapshot();
s = completeLesson(s, "py-101");
const firstXp = s.xp;
s = completeLesson(s, "py-101");
step(firstXp === XP.lesson && s.xp === firstXp, `lesson grant idempotent (15 once)`);
s = completeLesson(s, "python_programming-capstone");
step(s.xp === firstXp + XP.capstone, `capstone grants +${XP.capstone}`);
s = completeQuiz(s, "py-101:quiz");
s = completeQuiz(s, "py-101:quiz");
step(s.xp === firstXp + XP.capstone + XP.quiz, `quiz grant idempotent (10 once)`);
s = addMath(s, 5);
step(xpIdentityHolds(s), "XP identity holds: 15L + 25C + 10Q + 3M == xp");
const snap1 = { ...s, completed: { ...s.completed }, quizzes: { ...s.quizzes } };
s = completeLesson(s, "py-102");
s = completeLesson(s, "py-101"); // replay of an earlier id — no-op
step(s.xp === snap1.xp + XP.lesson, "replay of earlier completion does not double-award");

// 3. merge: union/max/idempotence + hostile xp
console.log("guest merge:");
const serverState = {
  completed: new Set(["py-101"]),
  quizzes: new Set<string>(),
  mathCount: 10,
  playRuns: 0,
  streakDays: 2,
};
const guest: Snapshot = {
  xp: 99999, // hostile — must be ignored
  completed: { "py-101": { ts: "" }, "py-102": { ts: "" }, "py-103": { ts: "" } },
  quizzes: { "py-101:quiz": true, "py-102:quiz": true },
  math: 4,
  playRuns: 3,
  streak: { last: "2026-12-31", days: 5 },
};
const plan = planMerge(serverState, guest);
step(plan.lessonsToInsert.length === 2, `merge inserts only missing lessons (${plan.lessonsToInsert.length})`);
step(plan.quizzesToInsert.length === 2, `merge inserts only missing quizzes`);
step(plan.mathDelta === 0, `math takes max(local, server) → delta 0`);
step(plan.mergedStreakDays === 5, `streak takes max days`);
step(plan.report.xpMoved === XP.lesson * 2 + XP.quiz * 2, `xpMoved recomputed from rows (${plan.report.xpMoved})`);
const totals1 = mergedTotals(serverState, guest);
const totals2 = mergedTotals(
  { completed: new Set([...serverState.completed, ...plan.lessonsToInsert]),
    quizzes: new Set([...serverState.quizzes, ...plan.quizzesToInsert]),
    mathCount: serverState.mathCount + plan.mathDelta,
    playRuns: serverState.playRuns + plan.playDelta,
    streakDays: plan.mergedStreakDays },
  guest,
);
step(JSON.stringify(totals1) === JSON.stringify(totals2), "merge is idempotent (fixpoint)");

// 4. levels + badges
console.log("levels & badges:");
step(level(0).name === "Neuron" && level(100).name === "Synapse" && level(500).name === "Cortex"
  && level(2000).name === "Mastermind", "level thresholds map correctly");
let b = emptySnapshot();
for (let i = 0; i < 30; i++) b = completeLesson(b, `x-${i}`);
b = { ...b, math: 30, playRuns: 1 };
const got = earnedBadges(b);
step(got.has("first-lesson") && got.has("five-lessons") && got.has("fifteen-lessons")
  && got.has("thirty-lessons") && got.has("math-25") && got.has("play-1") && !got.has("streak-3")
  && !got.has("level-4"), `badge derivation at 30 lessons/30 math/1 run (${got.size} badges)`);
const summary = summarize(b);
step(summary.lessonCount === 30, "summary lessonCount correct");

// 5. math engine: determinism + tolerance + all categories
console.log("math engine:");
let deterministic = true;
for (const cat of CATEGORIES) {
  for (const diff of [1, 2, 3] as const) {
    const a = generate(cat, diff, 42);
    const c = generate(cat, diff, 42);
    if (a.question !== c.question || a.answer !== c.answer) deterministic = false;
  }
}
step(deterministic, "same (category, difficulty, seed) → same question forever");
step(check("1 / 2", "1/2") && check(".5", "1/2") && check("0.50", "1/2") && !check("0.4", "1/2"),
  "format-tolerant checking (1 / 2, .5, 0.50 == 1/2)");
step(CATEGORIES.length === 7, "7 categories");

// verdict
if (problems.length) {
  console.error(`\n✗ smoke: ${problems.length} check(s) failed`);
  process.exit(1);
}
console.log("\n✓ smoke: all checks pass");
