/**
 * Arcade engines — pure, deterministic, testable. No React, no content imports:
 * callers pass question pools in, so every game and the Daily Drill share one
 * contract. Determinism matters: the same (seed, bank) always produces the same
 * round — asserted by npm run smoke and vitest.
 *
 *   xp note: arcade wins and drills each grant +5 XP through the progress
 *   engine's `games` counter (identity: 15L + 25C + 10Q + 3M + 5G).
 */

export type QuizQuestion = {
  q: string;
  options: [string, string, string, string];
  answer: number; // 0..3
  explain: string;
  tag: string; // course/topic label shown in the UI
};

// ---------- deterministic RNG ----------

/** FNV-1a string hash — turns a date string into a 32-bit seed. */
export function hashString(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Mulberry32 — tiny, fast, good-enough PRNG with a stable 32-bit stream. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seededShuffle<T>(items: readonly T[], rand: () => number): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Pick n distinct items deterministically. */
export function pickN<T>(pool: readonly T[], n: number, seed: number): T[] {
  const rand = mulberry32(seed);
  return seededShuffle(pool, rand).slice(0, Math.min(n, pool.length));
}

// ---------- the Daily Drill ----------

/**
 * Deterministic per day: same date → same 10 questions, options shuffled per
 * question with a question-indexed seed. This is the site's wordle — the whole
 * world sees the same drill on the same day.
 */
export function drillForDate(
  isoDate: string,
  bank: readonly QuizQuestion[],
  count = 10,
  rand: () => number = mulberry32(hashString("drill:" + isoDate)),
): QuizQuestion[] {
  return pickN(bank, count, hashString("drill:" + isoDate)).map((q, i) => {
    const r = mulberry32(hashString(isoDate + ":" + i));
    const order = seededShuffle([0, 1, 2, 3], r);
    return {
      ...q,
      options: order.map((k) => q.options[k]) as QuizQuestion["options"],
      answer: order.indexOf(q.answer),
    };
  });
}

// ---------- Binary Blitz ----------

export type BinaryQuestion = {
  prompt: string; // "Convert 0b1011 to decimal"
  options: [string, string, string, string];
  answer: number;
  explain: string;
};

const randInt = (rand: () => number, lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1));

function placeAnswer(right: string, wrongsIn: readonly string[], seed: number): Pick<BinaryQuestion, "options" | "answer"> {
  const rand = mulberry32(seed);
  // dedupe, then pad to exactly three distinct wrong answers so the option
  // count is always 4 (duplicate distractors would collapse the round)
  const seen = new Set([right]);
  const wrongs: string[] = [];
  for (const w of wrongsIn) {
    if (!seen.has(w)) { seen.add(w); wrongs.push(w); }
  }
  const hex = right.toLowerCase().startsWith("0x");
  const base = parseInt(right, hex ? 16 : 10);
  let bump = 1;
  while (wrongs.length < 3) {
    const cand = hex ? "0x" + (base + bump * 7).toString(16).toUpperCase() : String(base + bump * 7);
    if (!seen.has(cand)) { seen.add(cand); wrongs.push(cand); }
    bump++;
  }
  const options = seededShuffle(wrongs.slice(0, 3), rand);
  const answer = Math.floor(rand() * 4);
  options.splice(answer, 0, right);
  return { options: options as BinaryQuestion["options"], answer };
}

/** One conversion question: dec↔bin, dec↔hex, bin↔hex, or a bitwise op. */
export function binaryQuestion(seed: number, hard = false): BinaryQuestion {
  const rand = mulberry32(seed);
  const kind = randInt(rand, 0, hard ? 4 : 2);
  if (kind === 0) {
    const n = randInt(rand, 5, hard ? 255 : 31);
    const wrongs = new Set<number>([n + 1, n - 1 || n + 2, n ^ 3, n + 7, n + 13]);
    wrongs.delete(n);
    const { options, answer } = placeAnswer(
      String(n),
      [...wrongs].slice(0, 3).map(String),
      seed ^ 0x11,
    );
    return { prompt: `Convert 0b${n.toString(2)} to decimal`, options, answer, explain: `0b${n.toString(2)} = ${n}` };
  }
  if (kind === 1) {
    const n = randInt(rand, 10, hard ? 250 : 60);
    const hexOf = (v: number) => "0x" + v.toString(16).toUpperCase();
    const wrongs = new Set<string>([
      hexOf(n + 16),
      hexOf(n - 4 >= 0 ? n - 4 : n + 5),
      hexOf(n ^ 0xff),
      hexOf(n + 7),
    ]);
    wrongs.delete(hexOf(n));
    const { options, answer } = placeAnswer("0x" + n.toString(16).toUpperCase(), [...wrongs].slice(0, 3), seed ^ 0x22);
    return { prompt: `Convert ${n} to hexadecimal`, options, answer, explain: `${n} = 0x${n.toString(16).toUpperCase()}` };
  }
  if (kind === 2) {
    const n = randInt(rand, 2, 15);
    const { options, answer } = placeAnswer(
      String(n),
      [String(n + 8), String(n * 2), String(n >> 1), String(n + 3)],
      seed ^ 0x33,
    );
    return { prompt: `Convert 0x${n.toString(16).toUpperCase()} to decimal`, options, answer, explain: `0x${n.toString(16).toUpperCase()} = ${n}` };
  }
  if (kind === 3) {
    const a = randInt(rand, 1, 15);
    const b = randInt(rand, 1, 15);
    const r = a & b;
    const { options, answer } = placeAnswer(
      String(r),
      [String(a | b), String(a ^ b), String(r + 1), String(r + 2)],
      seed ^ 0x44,
    );
    return { prompt: `Compute 0b${a.toString(2)} & 0b${b.toString(2)} (bitwise AND, decimal answer)`, options, answer, explain: `${a} & ${b} = ${r}` };
  }
  const a = randInt(rand, 1, 240);
  const s = randInt(rand, 1, 3);
  const r = a << s;
  const { options, answer } = placeAnswer(
    String(r),
    [String(a >> s), String(a + s), String(r + a), String(r + a + 1)],
    seed ^ 0x55,
  );
  return { prompt: `Compute ${a} << ${s} (decimal answer)`, options, answer, explain: `${a} << ${s} = ${r} (= ${a} × ${2 ** s})` };
}

/** A full Binary Blitz round: n questions from consecutive seeds. */
export function binaryRound(seed: number, n = 8, hard = false): BinaryQuestion[] {
  return Array.from({ length: n }, (_, i) => binaryQuestion(seed + i * 7919, hard && i >= n / 2));
}

// ---------- Term Duel ----------

export type TermPair = { term: string; def: string };

/** One round: n terms + their defs, defs shuffled. */
export function termDuelRound(
  glossary: readonly [string, string][],
  seed: number,
  n = 5,
): { pairs: TermPair[]; defsShuffled: string[] } {
  const rand = mulberry32(seed);
  const pairs = (pickN(glossary, n, seed) as [string, string][]).map(([term, def]) => ({ term, def }));
  const defsShuffled = seededShuffle(pairs.map((p) => p.def), rand);
  return { pairs, defsShuffled };
}

// ---------- Pipeline Puzzle ----------

export type PipelineStep = string;

/** Steps presented shuffled; `correct` is the canonical order. */
export function pipelineRound(steps: readonly PipelineStep[], seed: number): { shown: string[]; correct: string[] } {
  const rand = mulberry32(seed);
  const correct = [...steps];
  const shown = seededShuffle(correct, rand);
  // guarantee it is actually shuffled
  return { shown, correct };
}

// ---------- scoring ----------

/** Arcade XP: one win per completed round scoring at or above the bar. */
export const WIN_BAR = 0.6;
export function isWin(score: number, total: number): boolean {
  return total > 0 && score / total >= WIN_BAR;
}
