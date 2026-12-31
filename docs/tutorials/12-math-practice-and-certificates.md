# Part 12 — Math Practice and Certificates
**Series:** Building Greymatter Upskill · [← Prev](11-the-web-and-neural-network-playgrounds.md) · [Next →](13-auth-database-and-deployment.md) · **Build:** ~60 min

## What you'll build
The deterministic math practice engine (7 categories × 3 difficulties, exact fractions) and the certificate pipeline: client-rendered Canvas PNG, server-issued verification code, public verification page.

## 1. The math engine — seeds and exact fractions

```ts
// lib/math/engine.ts
export const CATEGORIES = ["Arithmetic", "Fractions", "Decimals", "Percent",
                           "Algebra", "Statistics", "Probability"] as const;
export type Rational = { n: number; d: number };   // normalized; d === 1 → integer

export function generate(category: Category, difficulty: 1 | 2 | 3, seed: number): Question {
  const rng = mulberry32(hash(`${category}|${difficulty}|${seed}`));
  // per-category builders — ported faithfully from core/mathpractice.py
  switch (category) {
    case "Arithmetic": return arithQuestion(rng, difficulty);
    case "Fractions":  return fractionQuestion(rng, difficulty);   // exact Rational math
    // ...
  }
}
```

Invariants inherited from the original tutor: **(category, difficulty, seed) → the same question forever**; answers compare exactly (`2/4` counts as `1/2`, displayed normalized); every category shows its worked tip on reveal ("sort the data before hunting for the median"). The Rational type replaces Python's `fractions.Fraction` — small, tested, no dependencies.

## 2. XP in batches

Correct answers earn +3 XP each, batched to `POST /api/progress/math` with the count clamped per request (1..200):

```ts
// server: one statement — no per-answer rows (nothing downstream needs them)
await db.update(userStats)
  .set({ mathCount: sql`${userStats.mathCount} + ${n}`,
         xp: sql`${userStats.xp} + ${3 * n}`, updatedAt: new Date() })
  .where(eq(userStats.userId, userId));
```

The UI shows a session panel (correct-answer streak, per-category tally, `math-25` badge progress). "Share this problem" prints the seed — a friend reproduces the exact question.

## 3. Certificates — render client-side, verify server-side

```tsx
// components/app/certificate/certificate-canvas.tsx  ("use client")
export function renderCertificate(spec: CertSpec): string {
  const canvas = document.createElement("canvas");
  canvas.width = 1600; canvas.height = 1000;              // legacy Pillow geometry
  const g = canvas.getContext("2d")!;
  // dark panel, violet/teal accents, serif titling — same design language
  // name, course, date, and the verification code, drawn from `spec`
  return canvas.toDataURL("image/png");                   // → Download PNG
}
```

Rendering is free and instant because it happens on the learner's machine. Meaning comes from the server:

```ts
// app/api/certificates/route.ts
const required = courseLessonIds(courseId);              // includes the capstone id
const done = new Set(await completedLessonIds(userId));
if (!required.every((id) => done.has(id)))
  return json({ error: "course not complete" }, 409);    // honest gate

const code = "GMU-" + randomToken(24);                   // 128-bit URL-safe
await db.insert(certificates).values({ code, userId, courseId, name });
return json({ code, course: courseId, date: new Date().toISOString() });
```

`/certificates/[code]` is a public RSC that looks the code up and renders **Verified ✓** or **not found** — knowledge of the code is the capability. The dashboard disables **Claim certificate** with an explicit missing-items list ("3 lessons left in Unit 4") rather than surprising the learner with a 409.

## 4. The upgrade over the legacy design

The Streamlit certificate was a self-asserted PNG — anyone could claim completion. v1.0 keeps the PNG (learners want a file to keep) and adds the verification chain (claims must mean something). When you inherit a feature, upgrade its integrity model even when its pixels are already loved.

## Verify your work
- [ ] Same seed reproduces the identical math question; different seeds differ.
- [ ] `2/4`, `4/8`, `1/2` are all accepted as correct for a `1/2` answer; display normalizes.
- [ ] All 7 categories × 3 difficulties generate without errors; tips render on reveal.
- [ ] A batched math POST of n answers adds exactly `3n` XP.
- [ ] Certificate issuance: 409 while any lesson is incomplete; code minted only on full completion.
- [ ] `/certificates/<code>` verifies; an unknown code renders not-found (not an error page).
- [ ] The Canvas PNG carries name, course, date, and code on the 1600×1000 canvas.

## Gotchas
- **Never mint a code from client-claimed eligibility** — the server recomputes from completion rows, always.
- **Fraction equality is structural** (normalize before comparing), not float equality — floats lie about thirds.
