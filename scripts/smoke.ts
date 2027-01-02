/**
 * Smoke check (FR-703) — imports everything, asserts the frozen inventory,
 * exercises the progress engine (idempotency, merge, level math, XP identity),
 * the arcade engines (determinism, bank validity), and the math generator's
 * determinism. No DB, no network.
 */
import { COURSES } from "../content";
import { PATHS } from "../content/paths";
import { DRILL_BANK, TRUE_FALSE_BANK } from "../content/arcade/drill-bank";
import { PIPELINE_BANK, REGEX_BANK, SPOT_BUG_BANK, TRACER_BANK } from "../content/arcade/puzzles";
import {
  completeLesson,
  completeQuiz,
  completeDailyDrill,
  addMath,
  addGames,
  earnedBadges,
  emptySnapshot,
  level,
  nextLevel,
  summarize,
  xpIdentityHolds,
  XP,
} from "../lib/progress/engine";
import { planMerge, mergedTotals } from "../lib/progress/merge";
import { FROZEN_INVENTORY, TOTALS, courseById } from "../lib/content/schema";
import { check, generate, CATEGORIES } from "../lib/math/engine";
import {
  binaryQuestion,
  binaryRound,
  drillForDate,
  hashString,
  mulberry32,
  pickN,
  seededShuffle,
} from "../lib/arcade/engine";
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
step(PATHS.every((p) => p.steps.every((s) => COURSES.some((c) => c.id === s))),
  "every path step references a real course");
step(PATHS.length === 14, `14 learning paths (found ${PATHS.length})`);

// 1b. deep-dive completeness: every course carries exactly one -9xx lesson
const diveCounts = COURSES.map((c) => ({
  id: c.id,
  dives: c.units.flatMap((u) => u.lessons).filter((l) => /-\d{3}$/.test(l.id) && Number(l.id.split("-")[1]) >= 900).length,
}));
step(diveCounts.every((d) => d.dives >= 1), `every course has a deep-dive lesson (${diveCounts.filter((d) => !d.dives).map((d) => d.id).join(", ") || "none missing"})`);

// 2. engine: idempotency + XP identity (incl. games)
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
s = addGames(s, 2);
step(xpIdentityHolds(s), "XP identity holds: 15L + 25C + 10Q + 3M + 5G == xp");
const snap1 = { ...s, completed: { ...s.completed }, quizzes: { ...s.quizzes } };
s = completeLesson(s, "py-102");
s = completeLesson(s, "py-101"); // replay of an earlier id — no-op
step(s.xp === snap1.xp + XP.lesson, "replay of earlier completion does not double-award");
step(addGames(s, 0) === s && addGames(s, -3) === s, "addGames ignores non-positive counts");

// 2b. the Daily Drill: once per day, streak mirrors the study streak
const T = "2027-03-10";
let d = emptySnapshot();
d = completeDailyDrill(d, T);
const afterFirst = d.xp;
d = completeDailyDrill(d, T); // same day replay — no-op
step(afterFirst === XP.game && d.xp === afterFirst && d.drill.days === 1, "drill grants +5 once per day");
d = completeDailyDrill(d, "2027-03-11");
step(d.drill.days === 2 && d.xp === XP.game * 2, "consecutive day extends the drill streak");
d = completeDailyDrill(d, "2027-03-15"); // gap — streak resets to 1
step(d.drill.days === 1 && d.drill.last === "2027-03-15", "a missed day resets the drill streak");
step(xpIdentityHolds(d), "XP identity still holds after drill grants");

// 3. merge: union/max/idempotence + hostile xp
console.log("guest merge:");
const serverState = {
  completed: new Set(["py-101"]),
  quizzes: new Set<string>(),
  mathCount: 10,
  playRuns: 0,
  gamesCount: 4,
  drillDays: 2,
  drillLast: "2027-03-09",
  streakDays: 2,
};
const guest: Snapshot = {
  xp: 99999, // hostile — must be ignored
  completed: { "py-101": { ts: "" }, "py-102": { ts: "" }, "py-103": { ts: "" } },
  quizzes: { "py-101:quiz": true, "py-102:quiz": true },
  math: 4,
  playRuns: 3,
  games: 9,
  drill: { last: "2027-03-10", days: 5 },
  streak: { last: "2026-12-31", days: 5 },
};
const plan = planMerge(serverState, guest);
step(plan.lessonsToInsert.length === 2, `merge inserts only missing lessons (${plan.lessonsToInsert.length})`);
step(plan.quizzesToInsert.length === 2, `merge inserts only missing quizzes`);
step(plan.mathDelta === 0, `math takes max(local, server) → delta 0`);
step(plan.gamesDelta === 5, `games takes max(9, 4) → delta 5`);
step(plan.mergedDrillDays === 5 && plan.mergedDrillLast === "2027-03-10", `drill merges to max days / latest day`);
step(plan.mergedStreakDays === 5, `streak takes max days`);
step(plan.report.xpMoved === XP.lesson * 2 + XP.quiz * 2 + XP.game * 5, `xpMoved recomputed from rows (${plan.report.xpMoved})`);
const totals1 = mergedTotals(serverState, guest);
const totals2 = mergedTotals(
  { completed: new Set([...serverState.completed, ...plan.lessonsToInsert]),
    quizzes: new Set([...serverState.quizzes, ...plan.quizzesToInsert]),
    mathCount: serverState.mathCount + plan.mathDelta,
    playRuns: serverState.playRuns + plan.playDelta,
    gamesCount: serverState.gamesCount + plan.gamesDelta,
    drillDays: plan.mergedDrillDays,
    drillLast: plan.mergedDrillLast,
    streakDays: plan.mergedStreakDays },
  guest,
);
step(JSON.stringify(totals1) === JSON.stringify(totals2), "merge is idempotent (fixpoint)");

// 4. levels + badges
console.log("levels & badges:");
step(level(0).name === "Neuron" && level(100).name === "Synapse" && level(500).name === "Cortex"
  && level(2000).name === "Mastermind" && level(2800).name === "Oracle" && level(4000).name === "Singularity",
  "level thresholds map correctly (incl. v2.0 Oracle/Singularity)");
step(nextLevel(3900)?.name === "Singularity" && nextLevel(4000) === null, "nextLevel tops out at Singularity");
let b = emptySnapshot();
for (let i = 0; i < 30; i++) b = completeLesson(b, `x-${i}`);
b = { ...b, math: 30, playRuns: 1 };
const got = earnedBadges(b, { distinctCourses: 5 });
step(got.has("first-lesson") && got.has("five-lessons") && got.has("fifteen-lessons")
  && got.has("thirty-lessons") && got.has("math-25") && got.has("play-1") && got.has("polyglot-4")
  && !got.has("streak-3") && !got.has("level-4") && !got.has("capstone-1") && !got.has("game-1"),
  `badge derivation at 30 lessons/30 math/1 run/5 courses (${got.size} badges)`);
const g1 = addGames(emptySnapshot(), 1);
step(earnedBadges(g1).has("game-1") && !earnedBadges(g1).has("game-10"), "arcade badges gate on win count");
const dr = completeDailyDrill(completeDailyDrill(completeDailyDrill(completeDailyDrill(
  completeDailyDrill(completeDailyDrill(completeDailyDrill(emptySnapshot(), "2027-01-01"), "2027-01-02"),
    "2027-01-03"), "2027-01-04"), "2027-01-05"), "2027-01-06"), "2027-01-07");
step(earnedBadges(dr).has("drill-1") && earnedBadges(dr).has("drill-7"), "7-day drill streak earns Drill Sergeant");
const cap = completeLesson(emptySnapshot(), "sql-capstone");
step(earnedBadges(cap).has("capstone-1"), "first capstone earns Finisher");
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

// 6. arcade engines: determinism, bank validity, drill seeding
console.log("arcade engines:");
const a1 = drillForDate("2027-04-01", DRILL_BANK);
const a2 = drillForDate("2027-04-01", DRILL_BANK);
step(JSON.stringify(a1) === JSON.stringify(a2) && a1.length === 10,
  "same date → the same 10 drill questions for everyone");
const a3 = drillForDate("2027-04-02", DRILL_BANK);
step(JSON.stringify(a1) !== JSON.stringify(a3), "a new day brings a new drill");
step(a1.every((q) => q.options.length === 4 && q.answer >= 0 && q.answer < 4 && q.options[q.answer] !== undefined),
  "drill questions: 4 options, answer in range, placement shuffled");
step(DRILL_BANK.every((q) => q.options.length === 4 && q.answer >= 0 && q.answer < 4 && q.options[q.answer] !== undefined && q.explain.length > 0),
  `drill bank valid (${DRILL_BANK.length} questions)`);
step(TRUE_FALSE_BANK.length >= 30 && TRUE_FALSE_BANK.every((t) => typeof t.isTrue === "boolean" && t.explain.length > 0),
  `true/false bank valid (${TRUE_FALSE_BANK.length} statements)`);
step(SPOT_BUG_BANK.every((p) => p.bugLine >= 0 && p.bugLine < p.code.split("\n").length),
  `spot-the-bug bank: every bugLine lands inside its snippet (${SPOT_BUG_BANK.length} puzzles)`);
step(PIPELINE_BANK.every((p) => new Set(p.steps).size === p.steps.length && p.steps.length >= 4),
  `pipeline bank: unique steps, ≥4 of them (${PIPELINE_BANK.length} pipelines)`);
step(REGEX_BANK.length >= 12, `regex bank present (${REGEX_BANK.length} patterns)`);
step(TRACER_BANK.every((t) => t.answer >= 0 && t.answer < 4 && t.options.length === 4),
  `tracer bank valid (${TRACER_BANK.length} snippets)`);
const bq1 = binaryQuestion(12345);
const bq2 = binaryQuestion(12345);
step(JSON.stringify(bq1) === JSON.stringify(bq2), "binary generator deterministic per seed");
const parseNum = (p: string) =>
  /^-?\d+$/.test(p) ? parseInt(p, 10)
  : p.toLowerCase().startsWith("0x") ? parseInt(p.slice(2), 16)
  : p.toLowerCase().startsWith("0b") ? parseInt(p.slice(2), 2)
  : NaN;

const allBinary = [...binaryRound(7, 30), ...binaryRound(99, 30, true)];
step(allBinary.every((q) => q.options.every((o) => !Number.isNaN(parseNum(o)))),
  "binary questions: every option parses as a number");
const binaryCorrect = allBinary.filter((q) => {
  let truth = NaN;
  let m: RegExpMatchArray | null;
  if ((m = q.prompt.match(/Convert 0b(\d+) to decimal/))) truth = parseInt(m[1], 2);
  else if ((m = q.prompt.match(/^Convert (\d+) to hexadecimal/))) truth = parseInt("0x" + q.options[q.answer].slice(2), 16) === parseInt(m[1], 10) ? parseInt(m[1], 10) : NaN;
  else if ((m = q.prompt.match(/Convert 0x([0-9a-fA-F]+) to decimal/))) truth = parseInt(m[1], 16);
  else if ((m = q.prompt.match(/Compute 0b(\d+) & 0b(\d+)/))) truth = parseInt(m[1], 2) & parseInt(m[2], 2);
  else if ((m = q.prompt.match(/Compute (\d+) << (\d+)/))) truth = parseInt(m[1], 10) * 2 ** parseInt(m[2], 10);
  return !Number.isNaN(truth) && parseNum(q.options[q.answer]) === truth;
});
step(binaryCorrect.length === allBinary.length,
  `binary questions: the marked answer is genuinely correct (${binaryCorrect.length}/${allBinary.length})`);
const sh = seededShuffle([1, 2, 3, 4, 5], mulberry32(42));
step(JSON.stringify(sh) === JSON.stringify(seededShuffle([1, 2, 3, 4, 5], mulberry32(42))), "seeded shuffle is stable");
step(pickN([1, 2, 3, 4, 5], 2, 9).length === 2 && new Set(pickN([1, 2, 3, 4, 5], 2, 9)).size === 2, "pickN picks distinct items");
step(hashString("drill:2027-04-01") === hashString("drill:2027-04-01"), "hashString is stable");

// 7. Term Duel's pool: glossary entries must exist across courses
const glossaryTotal = COURSES.reduce((n, c) => n + c.glossary.length, 0);
step(glossaryTotal >= 600 && COURSES.every((c) => c.glossary.every((t) => t.length === 2)),
  `glossary pools well-formed (${glossaryTotal} terms)`);
step(COURSES.every((c) => courseById(c.id) === c), "courseById resolves every course");

// verdict
if (problems.length) {
  console.error(`\n✗ smoke: ${problems.length} check(s) failed`);
  for (const p of problems) console.error("  - " + p);
  process.exit(1);
}
console.log("\n✓ smoke: all checks pass");
