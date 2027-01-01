# Part 01 — The Vision and the Architecture
**Series:** Building Greymatter Upskill · [Next →](02-repo-tour-and-setup.md) · **Read:** ~10 min

## What you'll do
No code in this part. You will freeze the decisions that every later part assumes — the same discipline the real project went through in its Architecture Decision Record (ADR). If you skip this, Part 13 will hurt.

## 1. The three-realm architecture

Greymatter Upskill separates storage into three realms with different owners:

| Realm | Lives in | Lifetime | DB reads |
|---|---|---|---|
| **Content** (26 courses, 247 lessons, 741 quiz questions, 130 code blocks) | Compiled TypeScript modules in `content/` | Git history | **Zero** |
| **Progress** (completions, counters, streaks, certificates) | Neon Postgres (signed-in) · `localStorage` (guest) | As long as the learner exists | The only hot path |
| **Identity** | Clerk Cloud (SaaS, free tier) | Clerk's | None (mirrored lazily) |

The payoff is economic as much as architectural: course pages are static and cacheable, so the free-tier database only ever serves auth-profile creation, progress writes, and certificate lookups.

## 2. The three invariants

Write these somewhere you will re-read them:

1. **Content never touches the database.** Course, lesson, path, and resources pages render from TS modules. The DB is not opened.
2. **XP is never client-supplied.** Completion endpoints insert idempotently and award XP only when a row was actually inserted. Client XP numbers are ignored everywhere.
3. **Derived stats are computed on read.** Levels, badges, streaks, per-course % are functions of stored rows. No badge-sync jobs, no consistency workers — nothing to debug at 2 a.m.

## 3. The decision set (your ADR-0001)

| Layer | Decision | Rejected alternative and why |
|---|---|---|
| Framework | Next.js 16 App Router, React 19, TS strict | Vite SPA — no server components; weaker SEO |
| UI | Tailwind v4 + shadcn/ui (copied in, owned) | Component-npm libraries — lock-in, styling fights |
| DB/ORM | Neon Postgres + Drizzle | SQLite/Turso — relational progress fits Postgres naturally |
| Auth | **Clerk (free tier) — documented deviation** | Better Auth is the FOSS fallback; swap = 2 files |
| Content | TS modules + Zod validator | JSON (markdown escaping hell), MDX (structured data in prose clothing) |
| Certificates | Client Canvas + server-issued codes | Server-rendered images — cost, latency |

**On the deviation:** the original brief said FOSS auth only, "no Clerk". The owner chose Clerk anyway after the conflict was surfaced. The honest move is not to hide it: record the owner decision, its date (2026-12-31), its consequence (one proprietary dependency), and the exit path (Better Auth, contained to `lib/auth.ts` + `middleware.ts`). If you fork this with a strict FOSS mandate, that swap is your first pull request.

## 4. What must not change

The re-platform preserves the Streamlit product exactly where it was right: the full catalog, the XP economy (lesson +15, quiz +10, math +3, capstone +25), the seven levels (Neuron 0 → Mastermind 2000), the ten badges, the seven learning paths, the deterministic math engine, and the client-side-only doctrine for playgrounds (the server never executes learner code — a security posture, not a limitation).

## 5. Non-goals (write yours down)

v1.0 has no payments, no video, no social features, no server-side code execution, no i18n framework, no teacher dashboards, and no anti-cheat guarantees on quiz XP. Non-goals are what let one maintainer ship.

## Verify your understanding
- [ ] You can name the three realms and where each lives without looking.
- [ ] You can recite the three invariants.
- [ ] You know which two files are the only ones allowed to import Clerk.
- [ ] You know the XP constants and the content XP ceiling (102×15 + 102×10 + 9×25 = 2,775 + math).
