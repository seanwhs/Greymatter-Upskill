/**
 * The math practice engine — faithful port of legacy core/mathpractice.py.
 * Same contract: (category, difficulty, seed) → the same question forever.
 * Same 7 categories × 3 difficulties, the Statistics backward-construction
 * trick, exact rational arithmetic (a small Rational type replaces Python's
 * fractions.Fraction), and format-tolerant checking.
 *
 * Note: v1's RNG differs from Python's random.Random (different stream), so a
 * seed does NOT reproduce the legacy app's question — determinism within v1 is
 * the contract (docs 12 §1), and sharing a seed shares the question.
 */

export const CATEGORIES = [
  "Arithmetic",
  "Fractions",
  "Decimals",
  "Percent",
  "Algebra",
  "Statistics",
  "Probability",
] as const;
export type Category = (typeof CATEGORIES)[number];
export type Difficulty = 1 | 2 | 3;

const TIPS: Record<Category, string> = {
  Arithmetic: "Order of operations: brackets first, then × ÷, then + −.",
  Fractions: "To add fractions, make the denominators match first.",
  Decimals: "Line up the decimal points when adding.",
  Percent: "‘per cent’ means ‘out of 100’.",
  Algebra: "Do the same thing to both sides to keep the balance.",
  Statistics: "Sort the data before hunting for the median.",
  Probability: "Probability = favourable ÷ total outcomes.",
};

export type Question = {
  question: string;
  answer: string;
  category: Category;
  difficulty: Difficulty;
  tip: string;
};

// ---------- deterministic RNG (seed → identical stream) ----------

function hashSeed(key: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(a: number): () => number {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Rng = {
  int: (lo: number, hi: number) => number;
  pick: <T>(xs: readonly T[]) => T;
};

function makeRng(key: string): Rng {
  const rand = mulberry32(hashSeed(key));
  return {
    int: (lo, hi) => lo + Math.floor(rand() * (hi - lo + 1)),
    pick: (xs) => xs[Math.floor(rand() * xs.length)] as (typeof xs)[number],
  };
}

// ---------- exact rational arithmetic ----------

export type Rational = { n: number; d: number }; // d > 0, gcd(n, d) = 1

function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a || 1;
}

function frac(n: number, d: number): Rational {
  if (d === 0) throw new Error("division by zero");
  if (d < 0) [n, d] = [-n, -d];
  const g = gcd(n, d);
  return { n: n / g, d: d / g };
}

const rAdd = (a: Rational, b: Rational) => frac(a.n * b.d + b.n * a.d, a.d * b.d);
const rMul = (a: Rational, b: Rational) => frac(a.n * b.n, a.d * b.d);

function fmt(f: Rational): string {
  return f.d === 1 ? String(f.n) : `${f.n}/${f.d}`;
}

// ---------- the generator ----------

export function generate(category: Category, difficulty: Difficulty, seed: number): Question {
  const rng = makeRng(`${category}|${difficulty}|${seed}`);
  let q = "";
  let ans = "";

  if (category === "Arithmetic") {
    const [lo, hi] = { 1: [2, 20], 2: [5, 60], 3: [11, 199] }[difficulty] as [number, number];
    let a = rng.int(lo, hi);
    let b = rng.int(lo, hi);
    const c = rng.int(lo, hi);
    const style = difficulty > 1 ? rng.pick(["+", "×", "mix"] as const) : rng.pick(["+", "−"] as const);
    if (style === "+") {
      q = `${a} + ${b} = ?`;
      ans = String(a + b);
    } else if (style === "−") {
      if (b > a) [a, b] = [b, a];
      q = `${a} − ${b} = ?`;
      ans = String(a - b);
    } else if (style === "×") {
      q = `${a} × ${b} = ?`;
      ans = String(a * b);
    } else {
      q = `${a} + ${b} × ${c} = ?`;
      ans = String(a + b * c);
    }
  } else if (category === "Fractions") {
    const d = rng.pick([2, 3, 4, 5, 6, 8] as const);
    const n = rng.int(1, d - 1);
    const f = frac(n, d);
    if (difficulty === 1) {
      const total = d * 2;
      q = `A bar has ${total} equal parts; ${d} are shaded. What fraction (lowest terms) is shaded?`;
      ans = fmt(frac(d, total));
    } else if (difficulty === 2) {
      const d2 = rng.pick(([2, 3, 4, 6, 8, 12] as const).filter((x) => x !== d));
      const f2 = frac(rng.int(1, d2 - 1), d2);
      q = `${fmt(f)} + ${fmt(f2)} = ?  (lowest terms)`;
      ans = fmt(rAdd(f, f2));
    } else {
      q = `${fmt(f)} × ${d + 1} = ?  (as a fraction)`;
      ans = fmt(rMul(f, frac(d + 1, 1)));
    }
  } else if (category === "Decimals") {
    if (difficulty === 1) {
      const a = rng.int(2, 40) / 10;
      const b = rng.int(2, 40) / 10;
      q = `${a.toFixed(1)} + ${b.toFixed(1)} = ?`;
      ans = (a + b).toFixed(1);
    } else if (difficulty === 2) {
      const a = rng.int(11, 99) / 10;
      const b = rng.int(2, 9) / 10;
      q = `${a.toFixed(1)} − ${b.toFixed(1)} = ?`;
      ans = (a - b).toFixed(1);
    } else {
      const a = rng.int(2, 30) / 10;
      const b = rng.int(2, 9);
      q = `${a.toFixed(1)} × ${b} = ?`;
      ans = (a * b).toFixed(1).replace(/0$/, "").replace(/\.$/, "");
    }
  } else if (category === "Percent") {
    const base = rng.pick([20, 40, 50, 60, 80, 120, 200, 250] as const);
    const pct = { 1: rng.pick([10, 25, 50] as const), 2: rng.pick([15, 30, 75] as const), 3: rng.pick([12, 35, 85] as const) }[difficulty];
    q = `What is ${pct}% of ${base}?`;
    ans = (base * pct) % 100 === 0 ? String((base * pct) / 100) : String(Math.round((base * pct) / 100 * 100) / 100);
  } else if (category === "Algebra") {
    const x = rng.int(2, 12);
    const a = rng.int(2, 9);
    const b = rng.int(1, 20);
    if (difficulty === 1) {
      q = `x + ${b} = ${x + b}.  Find x.`;
      ans = String(x);
    } else if (difficulty === 2) {
      q = `${a}x = ${a * x}.  Find x.`;
      ans = String(x);
    } else {
      q = `${a}x + ${b} = ${a * x + b}.  Find x.`;
      ans = String(x);
    }
  } else if (category === "Statistics") {
    const n = { 1: 5, 2: 6, 3: 7 }[difficulty];
    if (difficulty === 1) {
      // Backward construction (the original engine's trick): pick the mean
      // first, then force the sum to match so the answer is always whole.
      const m = rng.int(4, 20);
      const data: number[] = [];
      for (let i = 0; i < n - 1; i++) data.push(rng.int(1, 30));
      data.push(m * n - data.reduce((s, v) => s + v, 0));
      q = `Find the mean of: ${data.join(", ")}`;
      ans = String(m);
    } else {
      const data: number[] = [];
      for (let i = 0; i < n; i++) data.push(rng.int(1, 30));
      const s = [...data].sort((p, r) => p - r);
      const mid = n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
      q = `Find the median of: ${data.join(", ")}`;
      ans = Number.isInteger(mid) ? String(mid) : String(mid);
    }
  } else {
    // Probability
    const red = rng.int(2, 6);
    const blue = rng.int(2, 6);
    const green = rng.int(1, 5);
    const total = red + blue + green;
    if (difficulty === 1) {
      q = `A bag holds ${red} red, ${blue} blue and ${green} green marbles. P(red) = ?`;
      ans = fmt(frac(red, total));
    } else if (difficulty === 2) {
      q = `A bag holds ${red} red and ${blue} blue marbles. You draw one, replace it, draw again. P(both red) = ?`;
      ans = fmt(rMul(frac(red, total), frac(red, total)));
    } else {
      q = `A bag holds ${red} red and ${blue} blue marbles. Two drawn WITHOUT replacement. P(both red) = ?`;
      ans = fmt(rMul(frac(red, total), frac(red - 1, total - 1)));
    }
  }

  return { question: q, answer: ans, category, difficulty, tip: TIPS[category] };
}

/**
 * Format-tolerant checking (ported from legacy check()):
 * '0.5', '.5', '1/2' and '1 / 2' all match 1/2.
 */
export function check(response: string, answer: string): boolean {
  const clean = (s: string) => s.trim().toLowerCase().replace(/\s+/g, "").replace(/,/g, "");
  const r = clean(response);
  const a = clean(answer);
  if (!r || !a) return false;
  if (r === a) return true;

  const val = (s: string): number | null => {
    const asFloat = Number(s);
    if (!Number.isNaN(asFloat)) return asFloat;
    const m = /^(-?\d+)\/(-?\d+)$/.exec(s);
    if (m) {
      const d = Number(m[2]);
      if (d === 0) return null;
      return Number(m[1]) / d;
    }
    return null;
  };

  const rv = val(r);
  const av = val(a);
  return rv !== null && av !== null && Math.abs(rv - av) < 1e-9;
}
