# Greymatter Upskill — Next.js Rebuild
## Stage 1 Deliverable: Architecture Decision Record & Proposed Tech Stack
**Status: APPROVED — 2026-12-31** (with one documented deviation: auth = Clerk, see ADR-004) · Date: 2026-12-31 · Author: z.ai AI assistant

---

## 1. Context — what exists today

The current Greymatter Upskill is a Streamlit application (built earlier today, from the
GreyMatter Math Tutor lineage). Inventory of what must be preserved and improved:

| Asset | Current form | Disposition |
|---|---|---|
| 20 courses (Python, JS, HTML/CSS, Data Science, ML, AI, scikit-learn, TensorFlow, Math Foundations) | Python dicts in `content/*.py`, ~8,000 lines | **Migrate programmatically** → typed TypeScript modules |
| Authoring contract | `content/SCHEMA.md` + `scripts/validate_content.py` lie-catcher | Port to Zod schema + `npm run validate` |
| Progress engine | Session-local: XP (lesson +15 / quiz +10 / math +3 / capstone +25), 7 levels, 10 badges, streaks, JSON export/import | **Durable**: guest = localStorage, signed-in = Postgres, one shared engine |
| Quiz engine | 3 MCQs/lesson, instant feedback, +10 XP on first perfect score | Port unchanged (client-side grading) |
| Math practice | Deterministic seeded generator (7 categories × 3 difficulties, `Fraction` exact answers) | Port to TypeScript, same seed philosophy |
| Playgrounds | Pyodide 0.26.4 (numpy/pandas/matplotlib/sklearn), web sandbox (iframe srcdoc + console shim), hand-written JS neural network trainer | Port to React client components; TF lessons stay non-runnable |
| Certificates | Pillow server-side PNG (1600×1000) | **Client-side Canvas**, add server-issued verification code |
| Views | home, dashboard, paths, course, playground, resources, about | App Router route map (below) |
| Book / Workbook / 12 tutorials | docx + md, fact-checked against Streamlit code | **Rewritten** for the Next.js platform (code wins) |

**Non-negotiable constraints (from the brief):** FOSS-only dependencies · free Vercel Hobby
+ free Postgres tier · guest mode with localStorage · signed-in mode with durable Postgres sync ·
all playgrounds client-side · pleasant authoring model.

---

## 2. Architecture Decision Records

### ADR-001 · Framework — Next.js 16 (App Router) + React 19 + TypeScript
- **Decision:** Next.js 16.x (Active LTS; v16.5.2 as of Dec 2026) with the App Router, React 19, strict TypeScript.
- **Rationale:** the brief's preferred stack; Server Components let course pages render content with **zero database queries** (content ships as compiled TS, not DB rows — keeping Neon free-tier usage minimal); first-class Vercel support; React 19 concurrency (optimistic progress UI).
- **Alternatives rejected:** SvelteKit / Nuxt (equally good, but the brief and its ecosystem assumptions — shadcn/ui, Drizzle, Better Auth — are React-native); CRA/Vite SPA (no server components, weaker SEO for a learning site).
- **Trade-off:** RSC + client interactivity boundary discipline required — every playground must be a `"use client"` island; documented in the architecture guide.

### ADR-002 · UI system — Tailwind CSS v4 + shadcn/ui
- **Decision:** Tailwind v4, shadcn/ui components (copied into the repo — owned code, Radix a11y primitives), one dark-first theme matching the Streamlit build's palette (violet `#8B7CF6` / teal `#2DD4BF` accents carried over).
- **Rationale:** FOSS, no closed-source UI library, accessible by default, and the copied-in model means no lock-in and full styling control.
- **Trade-off:** more checked-in component code than a component-npm alternative — accepted deliberately (ownership > brevity).

### ADR-003 · Database & ORM — Neon Postgres + Drizzle ORM
- **Decision:** Neon serverless Postgres (free tier) as primary; Drizzle ORM for typed schema, `drizzle-kit` migrations, and driver-agnostic connection. Use `postgres.js` against Neon's **pooled** connection string (the Node runtime route handlers run long-lived-ish functions; HTTP-driver complexity is not needed at this scale).
- **Rationale:** pure Postgres, FOSS tooling, typed SQL, tiny bundle; Neon free tier comfortably serves progress + auth writes only (content is not in the DB).
- **Alternatives:** Turso/SQLite (less natural fit for relational progress), Supabase (bundles auth/storage we don't need and drifts toward platform lock-in).
- **Trade-off:** Neon free tier pauses idle databases (first request cold-starts) — acceptable for a learning platform; documented.

### ADR-004 · Authentication — Clerk (documented deviation from the FOSS-only rule)
- **Decision:** Clerk (`@clerk/nextjs`, free tier — 10,000 monthly active users) with prebuilt sign-in/sign-up components, `clerkMiddleware()`, and `auth()` server helpers in every protected route handler.
- **⚠ Deviation (owner decision, 2026-12-31):** the original brief mandates FOSS auth only ("no Clerk, no proprietary auth"). The owner explicitly chose Clerk after this conflict was surfaced and offered the alternatives. The deviation is recorded here and in the PRD, Security Architecture Guide, and Release Notes. Consequence: exactly one proprietary dependency; every other dependency remains FOSS.
- **Rationale:** credential handling, session security, MFA-ready accounts, and account UI are outsourced to a hardened provider at zero cost. We retain full ownership of **authorization**: every progress/certificate endpoint derives `userId` from the verified Clerk session server-side — never from request bodies or client components.
- **Alternatives (documented fallback):** Better Auth (MIT, Drizzle adapter) — the brief's original recommendation — and Auth.js. Swapping is contained to `lib/auth.ts` + `middleware.ts` because feature code never touches the provider directly.

### ADR-005 · Content authoring — typed TypeScript content modules + Zod validator
- **Decision:** one `content/<course>.ts` per course exporting `SUBJECT: Subject` typed against a strict Zod schema in `lib/content/schema.ts` (the contract). `npm run validate` re-implements every rule of the Python lie-catcher: unique prefixed lesson ids, ≥3 quiz questions with exactly 4 options and 0 ≤ answer < 4, ≥4 units, valid code languages, glossary 12–16 pairs, capstone ≥5 checklist items — and fails the build on violation.
- **Migration:** `scripts/convert_content.py` imports each legacy `SUBJECT` dict and emits the equivalent TS module — all ~8,000 lines of vetted content carry over automatically, no hand re-typing.
- **Alternatives rejected:** JSON files (markdown bodies with backticks/fences become an escaping nightmare); MDX per lesson (parsing + build complexity for metadata that is already structured; worst of both worlds for a schema-driven course model).
- **Trade-off:** content in the bundle (not a CMS) — deliberate: versioned in git, diff-able, type-checked, zero DB reads, and the brief explicitly prefers it.

### ADR-006 · Progress model — one engine, two stores, derived XP
- **Decision:** a single `lib/progress/engine.ts` (pure functions, ported 1:1 from `core/progress.py` — same XP constants, levels, badges, streak logic) over two interchangeable stores:
  - **Guest:** localStorage key `gm.progress.v1` (drop-in replacement for session_state).
  - **Signed-in:** Postgres. Completion endpoints are **idempotent**: `INSERT … ON CONFLICT DO NOTHING RETURNING` — XP (+15 lesson / +10 quiz) is incremented **only when the row was actually inserted**, inside one transaction. XP is always **derived server-side**; the client never sends XP numbers.
- **Sync (guest → signed-in):** on first sign-in the client posts its snapshot to `/api/progress/import`; server merges = union of completions (each new id awards its XP), counters (math, play runs) take max, XP recomputed from rows, streak continues from server state.
- **Quiz grading stays client-side** (instant feedback, offline-capable). Accepted trade-off, documented in the security guide: quiz answers ship in the bundle and a determined user can spoof a "perfect score" report — the abuse ceiling is one +10 XP grant per quiz id, gamification is low-stakes. Server-side grading with hidden answer keys is listed as the v2 alternative.

### ADR-007 · Playgrounds — unchanged client-side trio, ported to React islands
- **Decision:** the three playgrounds port with minimal logic changes, all in `"use client"` components:
  1. **Python:** Pyodide loaded from jsDelivr into the page (data stack: numpy/pandas/matplotlib/scikit-learn via micropip), pin latest stable and verify package availability at implementation time (legacy build pinned 0.26.4).
  2. **Web:** iframe `srcdoc` sandbox + console shim, wrapping bare HTML (no head/body in lesson pages — unchanged rule).
  3. **Neural network:** the hand-written backprop trainer as-is; TensorFlow lesson code blocks stay marked non-runnable (WASM limitation).

### ADR-008 · Certificates — client-side Canvas + verifiable server-issued code
- **Decision:** the Pillow design (1600×1000, dark panel, violet/teal accents) re-implemented on `<canvas>`, exported as PNG download. On issue, `POST /api/certificates` verifies server-side that all course lesson ids (incl. capstone) are completed, inserts `certificates` with a random code, and returns it. Public page `/certificates/[code]` verifies any certificate.
- **Rationale:** Canvas is FOSS, zero-latency, zero server cost; the code keeps the certificate *meaningful* (the old version's was self-asserted).

### ADR-009 · Math practice — deterministic seeded generator in TypeScript
- **Decision:** port `core/mathpractice.py` to `lib/math/engine.ts` with the same `(category, difficulty, seed) → same question forever` philosophy and exact `Fraction` arithmetic (a small rational-number type replaces Python's `fractions.Fraction`). Same 7 categories × 3 difficulties, same XP (+3/answer).

### ADR-010 · Deployment — Vercel Hobby + Neon free tier, nothing paid
- **Decision:** deploy on Vercel Hobby; Neon free tier for Postgres; all client libraries from public CDNs (Pyodide/jsDelivr); no paid analytics, auth, or DB services. FOSS analytics omitted (or self-hostable later).

---

## 3. High-level architecture

```mermaid
flowchart LR
    subgraph Browser
        RSC[Server-rendered pages<br/>content from TS modules]
        G1[Python playground<br/>Pyodide via jsDelivr]
        G2[Web playground<br/>iframe srcdoc sandbox]
        G3[NN playground<br/>hand-written JS backprop]
        C[Canvas certificate renderer]
        LS[Guest progress<br/>localStorage gm.progress.v1]
    end

    subgraph Vercel["Vercel (Hobby)"]
        MW[Middleware<br/>locale/redirects only]
        AUTH["<ClerkProvider> + clerkMiddleware<br/>/sign-in · /sign-up (prebuilt)"]
        PROG["/api/progress/*<br/>idempotent XP endpoints"]
        CERT["/api/certificates<br/>issue + verify"]
    end

    DB[(Neon Postgres<br/>free tier · pooled conn)]

    RSC --> LS
    LS -- "sign-in: snapshot merge" --> PROG
    G1 & G2 & G3 --> LS
    PROG -- "derive XP server-side" --> DB
    AUTH -. "manages users & sessions<br/>(no app DB tables)" .-> CLERK[["Clerk Cloud (SaaS)"]]
    PROG -- "lazy-create profile" --> DB
    CERT --> DB
```

**Data flow invariants:**
1. Content never touches the DB — course pages are server-rendered from typed TS modules.
2. XP is never client-supplied — completions are idempotent inserts; XP increments only on actual inserts; counters take max on merge.
3. Badges, levels, streaks, per-course % are **derived** on read (no inconsistency, no badge-sync jobs) — exactly the current app's semantics, now backed by durable rows.
4. Guest and signed-in users see identical UI; the store behind the `ProgressProvider` is the only difference.

---

## 4. Route map

| Route | Type | Purpose |
|---|---|---|
| `/` | RSC | Landing + course grid |
| `/courses` | RSC | All courses + path tags filter |
| `/courses/[courseId]` | RSC | Course detail: units, outcomes, capstone, glossary |
| `/courses/[courseId]/[lessonId]` | RSC + client islands | Lesson body, code blocks → playground handoff, quiz engine |
| `/courses/[courseId]/capstone` | RSC + client | Capstone brief + checklist (+25 XP) |
| `/dashboard` | Client + API | XP, level, badges, streak, per-course progress, certificates |
| `/paths` | RSC | code / data / ai / math learning paths |
| `/playground` | Client | 3 tabs: Python · Web · Neural network |
| `/math` | Client | Math practice engine |
| `/resources` | RSC | Glossaries + cheatsheets across courses |
| `/about` | RSC | Project, FOSS ethos, credits |
| `/certificates/[code]` | RSC + DB | Public certificate verification |
| `/signin`, `/signup` | Client | Better Auth pages |
| `/api/auth/*`, `/api/progress/*`, `/api/certificates` | Route handlers | See architecture guide |

## 5. Data model sketch (full ERD in the Data Architecture Guide)

- `profiles` — PK id = **Clerk userId**; display_name, email (synced from verified session claims on first write; optional `user.created` webhook hardens this), created_at/updated_at. Clerk owns identity; we own everything course-related.
- `lesson_completions` — PK (user_id, lesson_id), completed_at
- `quiz_completions` — PK (user_id, quiz_id), completed_at
- `user_stats` — PK user_id: math_count, play_runs, streak_days, streak_last_date, updated_at (xp lives in derived/aggregate form; authoritative XP = Σ inserts + 3·math)
- `certificates` — PK id, UNIQUE code, user_id, course_id, issued_at

Indexing: composite PKs above already cover every hot query (per-user lookup); one index on `certificates.code` (unique) for the verification page; nothing else needed at this scale — deliberate minimalism.

## 6. Repository layout (target)

```
greymatter-upskill-next/
├─ app/                    # App Router routes (§4)
├─ components/             # shadcn/ui + app components (playground islands, quiz, progress UI)
├─ content/                # 9 × SUBJECT.ts modules (migrated from Python) + SCHEMA.md
├─ lib/                    # content schema (Zod), progress engine, math engine, auth, db
├─ scripts/                # convert_content.py (migration), validate-content.ts, smoke checks
├─ docs/                   # 9-doc suite (§7) + tutorials/
└─ db/                     # drizzle schema + migrations
```

## 7. Stage plan (per the brief's output order)

| Stage | Deliverables | Format |
|---|---|---|
| 1 (this) | ADR + tech stack | this file |
| 2 | PRD · SRD/SRS · System Architecture · Data Architecture · Security Architecture · User Journeys · Admin Guide · User Guide · Release Notes (v1.0 + Streamlit migration notes) | 9 markdown docs in `docs/` |
| 3 | Book outline → full book · Workbook outline → full workbook | 2 docx (docx skill) |
| 4 | Tutorial series, 14 parts | markdown in `docs/tutorials/` |
| 5 | Full application code + migration script + validators + README | repo in `greymatter-upskill-next/` |

**Tutorial series (14 parts):** 1 vision & architecture · 2 repo tour & setup · 3 the content contract & converter · 4 App Router shell & navigation · 5 design system (Tailwind + shadcn) · 6 course & lesson pages · 7 quiz engine · 8 progress engine (guest ↔ server sync) · 9 Python playground (Pyodide) · 10 web playground · 11 neural network playground · 12 math practice & certificates · 13 auth, database & deployment · 14 testing, validation & release.

## 8. Risks & trade-offs (summary)

| Risk / trade-off | Mitigation / stance |
|---|---|
| Quiz answers ship to client | Accepted for v1 (low-stakes gamification); server-side grading listed as v2 option |
| XP reports unverifiable from client | Idempotent grants bound the abuse ceiling (one award per id); documented |
| Neon free tier cold starts | Acceptable; content pages unaffected (no DB) |
| Content bundle size (~8k lines × 20 courses) | Per-course dynamic import; content is static and cacheable |
| Sandbox 10 GB disk + 6 h process limit (build environment) | Lean dependency set, staged installs, build via scripts (per prior project's workarounds) |
| Lucia excluded | Deprecated March 2025 — Clerk chosen by owner decision (documented deviation, ADR-004); Better Auth documented as FOSS fallback |

## 9. Sources
- Lucia deprecation: [lucia-auth.com](https://lucia-auth.com) · [Future plans discussion #1707](https://github.com/lucia-auth/lucia/discussions/1707) · [Lucia-auth is Deprecated: Meet the Better Alternative](https://kamleshpaul.com/posts/lucia-auth-is-deprecated-meet-the-better-alternative-better-auth)
- Next.js version status: [nextjs.org/blog](https://nextjs.org/blog) · [December 2026 Security Release (16.5.2 Active LTS)](https://nextjs.org/blog/december-2026-security-release) · [endoflife.date/nextjs](https://endoflife.date/nextjs)
