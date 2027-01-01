# Software Requirements Specification — Greymatter Upskill v1.0
**Doc ID:** GMU-SRS-001 · **Status:** Approved (2026-12-31) · **Standard:** IEEE-830-adapted
**Read with:** 01-PRD (why) · 03-System Architecture (how) · 04-Data Architecture (where data lives)

---

## 1. Introduction

### 1.1 Purpose
Specify, verifiably, the behavior of Greymatter Upskill v1.0 — a Next.js re-platforming of the Streamlit application — so that implementation, testing, and future maintenance share one contract. Every FR below is traceable to a component in 03-System Architecture §4.

### 1.2 Scope
**In:** course delivery, client-side playgrounds, quiz engine, math practice, durable progress (guest + signed-in), accounts, certificates with public verification, authoring/validation toolchain, deployment on free tiers.
**Out:** payments, video, social features, server-side code execution, i18n framework, teacher dashboards (v2).

### 1.3 Definitions
| Term | Meaning |
|---|---|
| Guest | Unauthenticated visitor whose progress lives in `localStorage` under `gm.progress.v1` |
| Completion | First durable record of lesson/quiz/capstone completion; XP awarded once |
| Idempotent grant | A write that awards XP only when its row was actually inserted (`ON CONFLICT DO NOTHING RETURNING`) |
| Derived stat | Level, badge set, streak, per-course % — computed on read, never stored as truth |
| Contract | The Zod schema in `lib/content/schema.ts` enforced by `npm run validate` |
| Deviation | The owner-approved auth exception: Clerk (free tier) replaces the brief's FOSS-auth mandate (2026-12-31) |

### 1.4 References
Legacy: `content/SCHEMA.md`, `core/progress.py`, `core/quiz.py`, `core/mathpractice.py`, `core/certificate.py` (Streamlit v0.x archive).
New: PROPOSED-ARCHITECTURE.md (Stage-1 ADR, approved), docs 03–09 of this suite.

## 2. Overall description

### 2.1 Product perspective
Replaces the Streamlit application. What changes: durable progress (was `st.session_state`), real auth (was none), verifiable certificates (was self-asserted PNG), typed content pipeline (was Python dicts validated by script), same catalog and gamification semantics.

### 2.2 User classes
Guest (read/write localStorage only) · Signed-in learner (Postgres-backed progress) · Author/Admin (repo + Clerk dashboard access). Privilege escalation between classes is impossible by construction: guests own only their browser storage; learners own only rows keyed to their Clerk `userId`.

### 2.3 Environment
Modern evergreen browsers (Chrome/Edge/Firefox/Safari, last 2 major versions), Node 20+ runtime on Vercel, WASM support required for Pyodide.

### 2.4 Constraints
| ID | Constraint |
|---|---|
| C-1 | All dependencies FOSS **except** `@clerk/nextjs` (proprietary, free tier ≤10k MAU) — owner-approved deviation, 2026-12-31; Better Auth documented as swap path |
| C-2 | Vercel Hobby plan only: no long-running processes, 12 fn execution limit s.t. content pages are static/edge-cacheable |
| C-3 | Neon free tier: pooled connection string required; DB stores progress/auth-profiles/certificates only |
| C-4 | No server-side code execution, ever (playgrounds are client-side) |
| C-5 | XP values, levels, badge thresholds identical to legacy (`core/progress.py`) |
| C-6 | Certificates render client-side (Canvas); server only verifies eligibility and issues codes |

### 2.5 Assumptions
Single-author content workflow; Git + GitHub (or any Vercel-connected repo); learners allow first-party cookies when signed in (guest mode needs none beyond `localStorage`).

## 3. Specific requirements

Priority: **M** = must (v1.0 gate) · **S** = should · **C** = could.

### 3.1 Content & catalog (FR-1xx)
| ID | Requirement | Pri |
|---|---|:--:|
| FR-101 | The system renders 26 courses / 104 units / 247 lessons / 741 quiz questions from `content/*.ts`, with zero DB queries on course, lesson, path, and resources pages | M |
| FR-247 | Every lesson page shows: unit position, title, minutes, objectives, markdown body (h2 sections, tables, lists; no h1), 0–2 code blocks with run affordance, key points, practice challenges, and its 3-question quiz | M |
| FR-103 | Lesson ids are globally unique and prefixed per course; navigation (prev/next) never crosses course boundaries | M |
| FR-104 | A lesson's completion state is visible in its unit list before and after completion | M |
| FR-105 | Course pages expose capstone (brief + ≥5-item checklist) and glossary (≥12 terms); `/resources` aggregates all glossaries + cheatsheets with term search | M |
| FR-106 | `/paths` renders the 5 curated paths with per-step progress derived from completions | M |
| FR-107 | `npm run validate` fails (non-zero exit, listed violations) on any contract breach: unique ids, ≥3 quiz Qs/lesson, exactly 4 options each, 0 ≤ answer < 4, ≥4 units, valid langs (`python`, `python-data`, `html`, `css`, `js`), glossary ≥12, capstone checklist ≥5, non-empty bodies/blurbs | M |
| FR-108 | TensorFlow lesson code blocks are flagged non-runnable and display explanatory copy instead of a run button | M |

### 3.2 Playgrounds (FR-2xx)
| ID | Requirement | Pri |
|---|---|:--:|
| FR-201 | Python playground executes code in Pyodide (WASM, jsDelivr CDN) with numpy/pandas/matplotlib/scikit-learn importable; shows stdout and uncaught errors distinctly; reset returns to initial source | M |
| FR-202 | Web playground renders HTML/CSS/JS (fragments or full documents) in a sandboxed iframe via `srcdoc` with a console shim (log/warn/error mirrored to the UI); no network round-trip | M |
| FR-203 | NN playground trains the demo network in-browser (hand-written backprop), shows live loss/accuracy, and is deterministic per seed | M |
| FR-204 | Every lesson code block can hand off its source to the matching playground (pre-filled editor) | M |
| FR-205 | First successful run in any playground increments `play_runs`; UI reflects `play-1` badge eligibility | M |
| FR-206 | Playground state (editor source) survives in-page navigation within the session (ref/useState, not server) | S |

### 3.3 Progress & gamification (FR-3xx)
| ID | Requirement | Pri |
|---|---|:--:|
| FR-301 | XP constants: lesson +15, quiz +10 (first perfect score), math +3/correct, capstone +25 — identical to legacy | M |
| FR-302 | Levels derived from XP: Neuron 0 · Synapse 100 · Axon 250 · Cortex 500 · Hemisphere 900 · Polymath 1400 · Mastermind 2000; UI shows current level, next threshold, ring progress | M |
| FR-303 | The 10 legacy badges derive on read from stats (lesson counts 1/5/15/30, quiz counts 1/5, math ≥25, play_runs ≥1, streak ≥3 days, XP ≥500) | M |
| FR-304 | Guest progress persists across reloads in `localStorage` key `gm.progress.v1`; versioned envelope `{app:"greymatter-upskill",v:1,progress:{…}}` | M |
| FR-305 | Signed-in progress persists server-side; writes go only through `POST /api/progress/{lesson,quiz,math,play}` | M |
| FR-306 | Lesson/quiz grants are idempotent: XP awarded only on actual row insert; duplicate requests (double-click, replay, offline retry) never double-award | M |
| FR-307 | Server derives XP from stored rows + counters; client-supplied XP numbers are ignored by every endpoint | M |
| FR-308 | Streak increments once per local day on any progress-writing activity; gap resets to 1; stored as (streak_days, streak_last_date) | M |
| FR-309 | Per-course progress % = completed lesson ids ∩ course lesson ids over total; capstone completion included in dashboard summary | M |
| FR-310 | `GET /api/progress/summary` returns the full derived state (xp, level, badges, streak, per-course %, counters) in one call | M |
| FR-311 | Dashboard offers JSON export and import; import accepts both the v1 envelope and the legacy Streamlit format `{"app":"greymatter-upskill","progress":{…}}`; invalid input is rejected with a readable error, never applied | M |
| FR-312 | Reset clears progress; guests re-confirm twice; signed-in reset deletes server rows via `POST /api/progress/reset` | S |

### 3.4 Accounts & sync (FR-4xx)
| ID | Requirement | Pri |
|---|---|:--:|
| FR-401 | Sign-up/sign-in via Clerk prebuilt components on `/sign-in`, `/sign-up`; protected routes redirect unauthenticated users to `/sign-in?redirect_url=…` | M |
| FR-402 | Every progress/certificate route handler resolves `userId` from the Clerk session server-side (`auth()`); user id in a request body is never trusted | M |
| FR-403 | A learner profile row is lazily created (id = Clerk userId) on first progress write; display name defaults to Clerk-provided name and is editable | M |
| FR-404 | On first sign-in with a non-empty guest snapshot, the client calls `POST /api/progress/import`; merge policy: union of completions (each new row awards its XP), counters max(local, server), XP recomputed, streak = max(days) with server date logic | M |
| FR-741 | Merge is idempotent: re-importing the same snapshot changes nothing | M |
| FR-406 | Signed-out guests never transmit progress unless the learner triggers export or sign-up | M |

### 3.5 Certificates (FR-5xx)
| ID | Requirement | Pri |
|---|---|:--:|
| FR-741 | Eligibility = all course lesson ids complete AND capstone complete, verified server-side on `POST /api/certificates` | M |
| FR-502 | Issue returns {code, course, name, date}; code is a random URL-safe token stored in `certificates` | M |
| FR-503 | `/certificates/[code]` renders a public verification page (valid / not-found) from DB lookup | M |
| FR-504 | The Canvas renderer produces a 1600×1000 PNG download carrying name, course, date, code, and brand styling consistent with the legacy Pillow design | M |
| FR-505 | Dashboard lists issued certificates with links to verify pages | S |

### 3.6 Math practice (FR-6xx)
| ID | Requirement | Pri |
|---|---|:--:|
| FR-601 | Deterministic generator: `(category, difficulty, seed)` reproduces the identical question forever; 7 categories × 3 difficulties | M |
| FR-602 | Fractional answers accepted as exact normalized fractions (`a/b`) or integers; string formatting tolerant to whitespace | M |
| FR-603 | Correct answers batch-report to `POST /api/progress/math` (count, clamped per request); +3 XP each, server-side | M |
| FR-604 | Each category shows its worked tip on answer reveal | M |

### 3.7 Platform & toolchain (FR-7xx)
| ID | Requirement | Pri |
|---|---|:--:|
| FR-701 | Repo layout per 03-System Architecture §7; `README.md` documents 15-minute free-tier setup (Neon, Clerk, Vercel) | M |
| FR-702 | Content conversion from the legacy archive is scripted (`scripts/convert_content.py`), producing byte-reviewable TS modules; no manual re-typing | M |
| FR-703 | `npm run smoke` imports all content, checks counts against the published inventory (9/36/102/306/101/137), and exercises the progress engine (idempotency, merge, level math) | S |
| FR-704 | All env vars documented: `DATABASE_URL`, `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `NEXT_PUBLIC_CLERK_SIGN_IN_URL` etc. | M |
| FR-705 | Drizzle migrations are files in `db/migrations`; `npm run db:migrate` applies them; fresh-clone → running app in ≤15 min | M |

## 4. Data requirements (summary — full spec in 04-Data Architecture)
- DR-1: tables `profiles`, `lesson_completions`, `quiz_completions`, `user_stats`, `certificates` per 04 §3.
- DR-2: no PII beyond what Clerk already holds: profile stores display name + email copy + ids.
- DR-3: guest data never leaves the browser except via explicit export or sign-up merge.
- DR-4: timestamps are server-generated (`completed_at`, `issued_at`); client clocks never trusted.

## 5. Interface requirements
| Interface | Contract |
|---|---|
| `POST /api/progress/lesson` | `{lessonId}` → `{xpAwarded: 0|15}`; 401 if unauthenticated; idempotent |
| `POST /api/progress/quiz` | `{quizId}` → `{xpAwarded: 0|10}`; idempotent |
| `POST /api/progress/math` | `{count: 1..200}` → `{xpAwarded: 3n}` |
| `POST /api/progress/play` | `{}` → `{xpAwarded: 0, playRuns}` (play runs award badge credit, no XP) |
| `POST /api/progress/import` | guest snapshot → merged summary; idempotent |
| `GET  /api/progress/summary` | derived state (xp, level, badges[], streak, perCourse{}, counters) |
| `POST /api/progress/reset` | deletes the caller's progress rows |
| `POST /api/certificates` | `{courseId, name}` → `{code}` or 409 not-eligible |
| `GET  /certificates/[code]` | public verification (page, not API) |
| Errors | `{error: string}` + proper status (401/403/404/409/422/741); never stack traces |

## 6. Quality attributes
| ID | Attribute | Requirement |
|---|---|---|
| QA-1 | Performance | Lesson pages: static/ISR, LCP < 2.5 s on a mid-tier phone; playgrounds lazy-load; Pyodide loads only when used |
| QA-2 | Accessibility | WCAG 2.1 AA; keyboard-complete quiz/playground/dashboard flows |
| QA-3 | Security | Threat model per 05-Security Architecture; no server code exec; server-derived XP; Clerk session authz on all writes |
| QA-4 | Reliability | Idempotent progress writes; merge idempotent; `npm run validate` gates deploys |
| QA-5 | Maintainability | Content = typed data; strict TS; single shared progress engine; no duplicated gamification logic client/server |
| QA-6 | Portability | Auth confined to `lib/auth.ts` + `middleware.ts`; DB access via Drizzle only |
| QA-7 | Privacy | No analytics; progress data minimal; guest mode requires no cookies |

## 7. Verification approach
1. **Contract:** `npm run validate` (FR-107) — content lie-catcher.
2. **Engine:** `npm run smoke` (FR-703) — idempotency, merge policy, level/badge/streak math vs. legacy values.
3. **Manual E2E checklist** (release gate, in 07-Admin Guide §7): guest→signup merge on two devices, certificate gating, quiz replay no-double-XP, offline reload persistence, keyboard-only lesson completion.
4. **Property tests (dev):** for random snapshots, `import → import` is a fixpoint; `xp == 15·lessons + 10·quizzes + 3·math + 25·capstones` holds for every summary.

## 8. Traceability (FR → component)
| Area | FRs | Component (03 §4) |
|---|---|---|
| Catalog/lessons | FR-101…108 | course pages, content modules, validator |
| Playgrounds | FR-201…206 | playground islands |
| Progress | FR-301…312 | `lib/progress/engine.ts`, `/api/progress/*`, dashboard |
| Accounts | FR-401…406 | Clerk integration, `lib/auth.ts`, import endpoint |
| Certificates | FR-741…505 | Canvas renderer, `/api/certificates`, verify page |
| Math | FR-601…604 | `lib/math/engine.ts`, `/math` |
| Toolchain | FR-701…705 | scripts, migrations, README |
