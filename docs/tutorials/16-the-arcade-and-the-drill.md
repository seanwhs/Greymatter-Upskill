# 16 — The Arcade and the Daily Drill

*How the v2.0 practice loop is built: eight games, one date-seeded drill, and the
engine plumbing that pays XP for both.*

## The design idea

Revision sticks when it costs a decision. Quizzes already do this per lesson; the
Arcade and Drill add a **habit layer**: short, replayable, XP-paying rounds that pull
from the whole catalog. Two constraints shaped everything:

1. **One XP rule everywhere.** Wins and drills each grant `XP.game = 5` through the
   same snapshot/merge/server machinery as lessons and quizzes. The identity —
   `xp == 15L + 25C + 10Q + 3M + 5G` — is asserted by smoke and vitest.
2. **Guest-first, static-safe.** Games are pure client components over serialisable
   banks; the drill is seeded by the *client's* date. No API is required to play.

## Content banks (`content/arcade/`)

- `drill-bank.ts` — 104 rapid MCQs (tuple authoring: `[q, right, w1, w2, w3,
  explain, tag]`; answer slot derived per question via `hashString`).
- `puzzles.ts` — Spot-the-Bug snippets (with the 0-based `bugLine`), Pipeline
  step-sequences, Regex pattern items, and Code Tracer output questions.

The validator applies the lesson-quiz bar to all of it: 4 options, answer in range,
explanations present, bug lines inside the snippet, pipeline steps unique, regex
options distinct.

## The engines (`lib/arcade/engine.ts`)

Pure and testable — no React, no content imports (callers pass pools in):

- `mulberry32` + `hashString` (FNV-1a) — a stable 32-bit RNG stream.
- `drillForDate(iso, bank)` — deterministic pick-10 with per-question option
  shuffling. Same day, same questions, for everyone.
- `binaryQuestion(seed)` — generates conversion/bitwise questions and *pads
  distractors to exactly four distinct options* (a smoke check caught the original
  generator producing three options on duplicate-distractor days).
- `termDuelRound`, `pipelineRound`, `isWin` — shared round shapes.

## The XP plumbing

- `lib/progress/engine.ts` — `addGames(n)` (+5n XP) and `completeDailyDrill(today)`
  (once per day, drill streak mirrors the study-streak rule, +5 XP and +1 game).
- `lib/progress/merge.ts` — `gamesDelta = max(local, server)`, drill streak merges
  to max days / latest day (ISO strings compare lexicographically).
- `lib/progress/server.ts` — `addGamesServer` (counter update like math) and
  `completeDailyDrillServer` (server-clock authoritative; row locked `FOR UPDATE`,
  returns 0 when already done today).
- `db/migrations/0001_games_drill.sql` — additive columns on `user_stats`.
- `POST /api/progress/game` — `{kind: "game", wins: 1..10}` or `{kind: "drill"}`.
- The client provider exposes `addGames` / `completeDailyDrill` with the same
  optimistic-then-reconcile pattern as `addMath`.

## The Daily Drill page

`app/drill/page.tsx` renders `components/arcade/drill-client.tsx` — a client
component that computes `todayISO()` locally (a static export has no server
"today"), derives the round with `drillForDate`, plays 10 questions with instant
explanations, then calls `completeDailyDrill()` once. If `summary.drill.last ===
today` the page says so and switches to practice mode.

## The Arcade shell

`components/arcade/arcade-client.tsx` is the hub + all eight games. Shared pieces:
`RoundResult` (claims `+1` game when `isWin(score, total)` — once, via an effect
guard) and the bank props flowing from the server page. Games are deliberately
small: one screen, one decision at a time, instant explanations.

## The palette index

The ⌘K palette needs all 396 lesson titles without shipping the catalog into the
client bundle. `npm run index` writes `public/gm-index.json` (~54 KB); the palette
fetches it lazily on first open and caches it. Works identically on Vercel and the
GitHub Pages export (`NEXT_PUBLIC_BASE_PATH` respected).

## Checklist when adding a game

1. Bank data in `content/arcade/` (tuple-first, validator-covered).
2. Pure round logic in `lib/arcade/engine.ts` if it needs determinism.
3. Game component + hub entry in `components/arcade/arcade-client.tsx`.
4. Smoke assertions for the bank; vitest for the engine.
5. XP flows through `RoundResult` — don't invent a new grant path.
