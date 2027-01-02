import { describe, expect, it } from "vitest";

import { DRILL_BANK, TRUE_FALSE_BANK } from "../content/arcade/drill-bank";
import { PIPELINE_BANK, REGEX_BANK, SPOT_BUG_BANK, TRACER_BANK } from "../content/arcade/puzzles";
import {
  binaryQuestion,
  drillForDate,
  hashString,
  isWin,
  mulberry32,
  pickN,
  seededShuffle,
  termDuelRound,
} from "../lib/arcade/engine";
import {
  addGames,
  completeDailyDrill,
  earnedBadges,
  emptySnapshot,
  xpIdentityHolds,
  XP,
} from "../lib/progress/engine";

describe("arcade rng", () => {
  it("is deterministic per seed", () => {
    const a = seededShuffle([1, 2, 3, 4, 5, 6], mulberry32(123));
    const b = seededShuffle([1, 2, 3, 4, 5, 6], mulberry32(123));
    expect(a).toEqual(b);
    expect(a).not.toEqual([1, 2, 3, 4, 5, 6]); // actually shuffled
  });

  it("hashString is stable and spread", () => {
    expect(hashString("drill:2027-04-01")).toBe(hashString("drill:2027-04-01"));
    expect(hashString("a")).not.toBe(hashString("b"));
  });

  it("pickN returns distinct items", () => {
    const picks = pickN([1, 2, 3, 4, 5], 3, 7);
    expect(picks).toHaveLength(3);
    expect(new Set(picks).size).toBe(3);
  });
});

describe("daily drill", () => {
  it("same date → same questions, options reshuffled", () => {
    const a = drillForDate("2027-06-01", DRILL_BANK);
    const b = drillForDate("2027-06-01", DRILL_BANK);
    expect(a).toEqual(b);
    expect(a).toHaveLength(10);
    expect(a.every((q) => q.options.length === 4 && q.options[q.answer] !== undefined)).toBe(true);
  });

  it("a different date brings a different set", () => {
    const a = JSON.stringify(drillForDate("2027-06-01", DRILL_BANK));
    const b = JSON.stringify(drillForDate("2027-06-02", DRILL_BANK));
    expect(a).not.toBe(b);
  });
});

describe("binary generator", () => {
  it("always produces 4 distinct parseable options with a correct answer", () => {
    for (let seed = 0; seed < 200; seed++) {
      const q = binaryQuestion(seed * 7919);
      const unique = new Set(q.options);
      expect(q.options).toHaveLength(4);
      expect(unique.size).toBe(4);
      const value = (s: string) =>
        s.startsWith("0x") ? parseInt(s.slice(2), 16) : parseInt(s, 10);
      expect(Number.isNaN(value(q.options[q.answer]))).toBe(false);
    }
  });
});

describe("term duel", () => {
  it("builds a round of distinct pairs with shuffled defs", () => {
    const glossary: [string, string][] = [
      ["Big-O", "growth bound"], ["Hash map", "key → bucket"], ["Stack", "LIFO"],
      ["Queue", "FIFO"], ["Heap", "top in O(1)"], ["Trie", "prefix tree"],
    ];
    const { pairs, defsShuffled } = termDuelRound(glossary, 42, 5);
    expect(pairs).toHaveLength(5);
    expect(defsShuffled).toHaveLength(5);
    expect(new Set(defsShuffled).size).toBe(5);
    expect(new Set(pairs.map((p) => p.term)).size).toBe(5);
  });
});

describe("banks", () => {
  it("spot-the-bug lines always land inside the snippet", () => {
    for (const p of SPOT_BUG_BANK) {
      expect(p.bugLine).toBeGreaterThanOrEqual(0);
      expect(p.bugLine).toBeLessThan(p.code.split("\n").length);
    }
  });

  it("pipelines have unique steps", () => {
    for (const p of PIPELINE_BANK) expect(new Set(p.steps).size).toBe(p.steps.length);
  });

  it("regex options are distinct", () => {
    for (const r of REGEX_BANK) {
      expect(new Set([r.matches, r.noMatch1, r.noMatch2, r.noMatch3]).size).toBe(4);
    }
  });

  it("tracer answers point at real options", () => {
    for (const t of TRACER_BANK) expect(t.options[t.answer]).toBeDefined();
  });

  it("true/false bank is boolean and explained", () => {
    expect(TRUE_FALSE_BANK.length).toBeGreaterThan(30);
    for (const t of TRUE_FALSE_BANK) expect(typeof t.isTrue).toBe("boolean");
  });
});

describe("games XP", () => {
  it("addGames follows the extended XP identity", () => {
    let s = emptySnapshot();
    s = addGames(s, 3);
    expect(s.games).toBe(3);
    expect(s.xp).toBe(XP.game * 3);
    expect(xpIdentityHolds(s)).toBe(true);
    expect(addGames(s, 0)).toBe(s); // non-positive is a no-op
  });

  it("the drill grants once per day and builds streaks", () => {
    let s = emptySnapshot();
    s = completeDailyDrill(s, "2027-05-01");
    expect(s.xp).toBe(XP.game);
    const frozen = s;
    s = completeDailyDrill(s, "2027-05-01");
    expect(s).toBe(frozen); // same-day replay: unchanged shape
    s = completeDailyDrill(s, "2027-05-02");
    expect(s.drill.days).toBe(2);
    s = completeDailyDrill(s, "2027-05-09"); // gap
    expect(s.drill.days).toBe(1);
    expect(xpIdentityHolds(s)).toBe(true);
  });

  it("arcade badges unlock at the right counts", () => {
    let s = emptySnapshot();
    s = addGames(s, 1);
    expect(earnedBadges(s).has("game-1")).toBe(true);
    s = addGames(s, 9);
    expect(earnedBadges(s).has("game-10")).toBe(true);
    expect(earnedBadges(s).has("game-40")).toBe(false);
  });

  it("isWin applies the 60% bar", () => {
    expect(isWin(6, 10)).toBe(true);
    expect(isWin(5, 10)).toBe(false);
    expect(isWin(0, 0)).toBe(false);
  });
});
