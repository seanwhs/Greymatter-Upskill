import { describe, expect, it } from "vitest";

import {
  addMath,
  completeLesson,
  completeQuiz,
  emptySnapshot,
  earnedBadges,
  level,
  touchStreak,
  xpIdentityHolds,
  XP,
} from "@/lib/progress/engine";
import { mergedTotals, planMerge } from "@/lib/progress/merge";
import type { Snapshot } from "@/lib/progress/engine";
import { check, generate } from "@/lib/math/engine";

describe("progress engine", () => {
  it("awards XP exactly once per completion", () => {
    let s = emptySnapshot();
    s = completeLesson(s, "py-101");
    s = completeLesson(s, "py-101");
    expect(s.xp).toBe(XP.lesson);
  });

  it("capstones award +25", () => {
    let s = emptySnapshot();
    s = completeLesson(s, "python_programming-capstone");
    expect(s.xp).toBe(XP.capstone);
  });

  it("XP identity holds under arbitrary operations", () => {
    let s = emptySnapshot();
    s = completeLesson(s, "py-101");
    s = completeQuiz(s, "py-101:quiz");
    s = addMath(s, 7);
    s = completeLesson(s, "data_science-capstone");
    expect(xpIdentityHolds(s)).toBe(true);
  });

  it("streak: same day no change, +1 next day, reset after gap", () => {
    let s = emptySnapshot();
    s = { ...s, streak: touchStreak(s, "2026-01-01") };
    expect(s.streak).toEqual({ last: "2026-01-01", days: 1 });
    s = { ...s, streak: touchStreak(s, "2026-01-01") };
    expect(s.streak.days).toBe(1);
    s = { ...s, streak: touchStreak(s, "2026-01-02") };
    expect(s.streak.days).toBe(2);
    s = { ...s, streak: touchStreak(s, "2026-01-09") };
    expect(s.streak.days).toBe(1);
  });

  it("levels map at every threshold", () => {
    expect(level(0).name).toBe("Neuron");
    expect(level(99).name).toBe("Neuron");
    expect(level(100).name).toBe("Synapse");
    expect(level(500).name).toBe("Cortex");
    expect(level(2001).name).toBe("Mastermind");
  });
});

describe("guest merge", () => {
  const server = {
    completed: new Set(["py-101"]),
    quizzes: new Set<string>(),
    mathCount: 10,
    playRuns: 0,
    gamesCount: 4,
    drillDays: 2,
    drillLast: "2026-12-30",
    streakDays: 2,
  };

  it("unions completions and maxes counters", () => {
    const plan = planMerge(server, {
      xp: 99999, // hostile client xp — never trusted
      completed: { "py-101": { ts: "" }, "py-102": { ts: "" } },
      quizzes: { "py-101:quiz": true },
      math: 4,
      playRuns: 3,
      games: 9,
      drill: { last: "2026-12-31", days: 4 },
      streak: { last: "2026-12-31", days: 5 },
    });
    expect(plan.lessonsToInsert).toEqual(["py-102"]);
    expect(plan.mathDelta).toBe(0);
    expect(plan.playDelta).toBe(3);
    expect(plan.gamesDelta).toBe(5); // max(9, 4) − 4
    expect(plan.mergedDrillDays).toBe(4);
    expect(plan.mergedDrillLast).toBe("2026-12-31");
    expect(plan.mergedStreakDays).toBe(5);
    expect(plan.report.xpMoved).toBe(XP.lesson + XP.quiz + XP.game * 5);
  });

  it("merge is idempotent (fixpoint)", () => {
    const guest: Snapshot = {
      xp: 55,
      completed: { "py-102": { ts: "" } },
      quizzes: { "py-102:quiz": true },
      math: 3,
      playRuns: 2,
      games: 6,
      drill: { last: "2027-01-01", days: 3 },
      streak: { last: "", days: 1 },
    };
    const once = mergedTotals(server, guest);
    const mergedServer = {
      completed: new Set([...server.completed, "py-102"]),
      quizzes: new Set(["py-102:quiz"]),
      mathCount: 10,
      playRuns: 2,
      gamesCount: 6,
      drillDays: 3,
      drillLast: "2027-01-01",
      streakDays: 2,
    };
    const twice = mergedTotals(mergedServer, guest);
    expect(twice).toEqual(once);
  });
});

describe("math engine", () => {
  it("is deterministic per (category, difficulty, seed)", () => {
    const a = generate("Fractions", 2, 123);
    const b = generate("Fractions", 2, 123);
    expect(a).toEqual(b);
  });

  it("checks answers format-tolerantly", () => {
    expect(check("1 / 2", "1/2")).toBe(true);
    expect(check(".5", "1/2")).toBe(true);
    expect(check("2/4", "1/2")).toBe(true);
    expect(check("0.4", "1/2")).toBe(false);
  });
});

describe("badges", () => {
  it("derive on read", () => {
    let s = emptySnapshot();
    for (let i = 0; i < 5; i++) s = completeLesson(s, `zz-${i}`);
    const badges = earnedBadges(s);
    expect(badges.has("first-lesson")).toBe(true);
    expect(badges.has("five-lessons")).toBe(true);
    expect(badges.has("fifteen-lessons")).toBe(false);
  });
});
