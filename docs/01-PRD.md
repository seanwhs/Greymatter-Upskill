# Product Requirements Document — Greymatter Upskill v1.0
**Doc ID:** GMU-PRD-001 · **Status:** Approved (2026-12-31) · **Supersedes:** Streamlit v0.x product concept
**Companion documents:** 02-SRD-SRS · 03-System Architecture · 04-Data Architecture · 05-Security Architecture · 06-User Journeys · 07-Admin Guide · 08-User Guide · 09-Release Notes

---

## 1. Executive summary

Greymatter Upskill is a free, self-serve learning platform that teaches programming,
data, AI, and mathematics through **interactive courses with runnable code in every
lesson**. This version re-platforms the original Streamlit application onto **Next.js
(App Router)** so that progress is **durable** (guests keep progress in the browser;
signed-in learners keep it in Postgres), deployable **entirely on free tiers** (Vercel
Hobby + Neon Postgres + Clerk auth), and maintainable by a single author.

The catalog is carried over from the Streamlit build in full: **27 courses · 108 units ·
255 lessons · 765 quiz questions · 131 code blocks · ~17,800 words of lesson body ·
353 glossary terms**, migrated programmatically from Python dicts into typed TypeScript
modules validated by a Zod contract.

> **Documented deviation.** The original brief mandates FOSS auth ("no Clerk"). After
> the conflict was surfaced, the owner explicitly chose **Clerk (free tier)** on
> 2026-12-31. This is the only proprietary dependency in the system; everything else is
> FOSS. The deviation is recorded in the SRD (§2.4), Security Architecture (§1), and
> Release Notes (§5), with Better Auth retained as a documented swap path.

## 2. Problem & vision

**Problem.** Self-learners in programming and data/AI bounce between static tutorials
(no feedback) and heavy platforms (accounts, paywalls, tracking). The prior Streamlit
version solved the interactivity half — instant-feedback quizzes, browser playgrounds,
deterministic math drills — but lost all progress between sessions and could not scale
past one concurrent user's session state.

**Vision.** *Learn. Build. Repeat.* — the whole gym, in one tab:

1. Every concept is **immediately runnable** (Python, web, or neural-network playground).
2. Progress is **durable and portable** — XP, streaks, badges, certificates survive
   restarts and devices, and guests never hit a signup wall.
3. Content is **data, not code**: a validated authoring contract that one person can
   maintain and that reviewers can verify mechanically.
4. The platform runs on **free tiers forever** for a typical classroom-scale audience,
   with a license and cost posture that lets anyone fork it.

## 3. Goals & non-goals

**Goals (v1.0)**
- G1 Preserve 100% of the Streamlit catalog and gamification semantics (XP constants, levels, badges, streak rules).
- G2 Durable progress: guest progress in `localStorage`; signed-in progress in Postgres; lossless one-click merge at sign-up.
- G3 All three playgrounds working client-side (Pyodide, web sandbox, neural-network trainer) with no server compute.
- G4 Certificates upgraded from self-asserted to **verifiable** (server-issued codes, public verification page).
- G5 Content authoring via typed TS modules + Zod validator that catches schema lies at build time.
- G6 Deployable on Vercel Hobby with a documented 15-minute setup (Neon + Clerk + `vercel deploy`).
- G7 WCAG 2.1 AA accessibility baseline and full keyboard operability.

**Non-goals (v1.0)**
- N1 No video hosting, no live classes, no payment/subscription flow.
- N2 No server-side code execution (by design — security posture, §5 Security Architecture).
- N3 No social features (comments, leaderboards) beyond personal dashboards.
- N4 No anti-cheat guarantees on quiz XP (documented trade-off; low-stakes gamification).
- N5 No i18n framework in v1.0 (content is English; strings centralized to enable it later).
- N6 No teacher/class-mode dashboards (v2 candidate).

## 4. Personas

| Persona | Context | Needs | Success looks like |
|---|---|---|---|
| **Dana, the guest** (16, first code class behind her) | Lands from a search result; wary of signups | Try a lesson + playground instantly; lose nothing if she leaves | Completes 5 lessons, keeps progress in the browser, migrates it when she finally signs up |
| **Ravi, the returning learner** (24, commuting) | Signed-in on two devices | Same progress on phone and laptop; streak motivation | XP/streak/certificates identical across devices; can export a JSON backup |
| **Sam, the author** (owner; also the admin) | Maintains 27 courses solo | Safe content edits; catches mistakes before deploy; zero-cost ops | `npm run validate` blocks bad schema; deploy is `git push`; user admin lives in Clerk's dashboard |

## 5. Product pillars

1. **Run everything.** Every code block is one click from running; nothing requires an install.
2. **Progress that persists.** Session state was the old app's ceiling; durability is this version's spine.
3. **Mechanical honesty.** The content contract is enforced by a validator, not by hope; XP is derived server-side, never claimed by the client.
4. **Free forever.** Vercel Hobby + Neon free + Clerk free; documented upgrade paths when scale demands.

## 6. Content inventory (migrated as-is)

| Course | Units | Lessons | Quiz Qs | Code blocks | Glossary | Body words |
|---|--:|--:|--:|--:|--:|--:|
| Math Foundations | 4 | 11 | 33 | 11 | 18 | 1,765 |
| Python Programming | 4 | 12 | 36 | 12 | 18 | 1,530 |
| HTML & CSS: Building the Web | 4 | 11 | 33 | 12 | 14 | 1,571 |
| JavaScript: Making the Web Move | 4 | 12 | 36 | 15 | 14 | 1,742 |
| Introduction to Data Science | 4 | 11 | 33 | 12 | 14 | 2,157 |
| Introduction to Machine Learning | 4 | 12 | 36 | 12 | 15 | 2,444 |
| Introduction to AI | 4 | 10 | 30 | 4 | 15 | 2,255 |
| Introduction to SciKit-Learn | 4 | 11 | 33 | 11 | 14 | 2,181 |
| Introduction to TensorFlow | 4 | 12 | 36 | 12 | 15 | 2,233 |
| **Total** | **36** | **102** | **306** | **101** | **137** | **~17,800** |


## 7. Functional requirements

### F1 · Course catalog & lesson experience
Course grid with difficulty/duration/tagline cards; course page (description, prereqs, outcomes, unit list, capstone, glossary, cheatsheet); lesson page with objectives, markdown body (`##` sections, tables, lists), 0–2 code blocks, key points, practice challenges, inline quiz.
- Lessons render server-side from TS content modules; **zero DB reads** for content.
- Code blocks carry per-language run/hint affordances and hand off to the matching playground.
- Lesson navigation: previous/next within course; per-lesson completion state visible in unit list.

### F2 · Quiz engine
3 multiple-choice questions per lesson (exactly 4 options, one correct, per-question explanation); client-side instant grading; score summary; first perfect score awards +10 XP (server-verified, idempotent); re-takable, XP never double-awarded.

### F3 · Playgrounds (client-side only)
- **Python** — Pyodide (loaded from jsDelivr) with numpy/pandas/matplotlib/scikit-learn available; editor, run/reset, stdout capture, error surface.
- **Web** — HTML/CSS/JS live sandbox (iframe `srcdoc`, no server round-trip) with console shim; wraps bare fragments or full documents.
- **Neural network** — hand-written JS backprop trainer; live loss/accuracy visualization; fixed seed for reproducibility.
- TensorFlow lesson code blocks are marked non-runnable (WASM limitation) with explanatory copy.
- Any first playground run counts toward the `play-1` badge (+1 play-run counter).

### F4 · Math practice engine
Deterministic seeded generator: `(category, difficulty, seed) → same question forever`; 7 categories (Arithmetic, Fractions, Decimals, Percent, Algebra, Statistics, Probability) × 3 difficulties; exact rational answers (fraction strings normalized); instant checking with worked tip per category; +3 XP per correct answer.

### F5 · Progress engine — XP, levels, badges, streaks
- XP: lesson +15 · quiz +10 · math +3/answer · capstone +25. Identical constants to the Streamlit build.
- 7 levels: Neuron 0 🧠 · Synapse 100 ⚡ · Axon 250 🌀 · Cortex 500 🧩 · Hemisphere 900 🚀 · Polymath 1400 🌟 · Mastermind 2000 👑.
- 10 badges (see 08-User Guide §5) derived on read from stats — no badge-sync jobs.
- Streak: consecutive-day study counter, incremented on any progress-writing activity.
- Full content XP ceiling: 102×15 + 102×10 + 9×25 = **2,775 XP** plus unlimited math practice.

### F6 · Accounts (Clerk — documented deviation)
Sign-up/sign-in via Clerk's prebuilt components (email/password; Google/GitHub OAuth at owner's discretion); session cookies managed by Clerk; **all authorization decisions made in our route handlers** from the server-side `auth()` helper.

### F7 · Guest → signed-in sync
On first sign-in, the client posts its localStorage snapshot to `/api/progress/import`; server merges with union-of-completions, max-of-counters, XP recomputed server-side. Guests can also export/import JSON manually (format compatible with the legacy Streamlit export: `{"app":"greymatter-upskill","progress":{…}}`).

### F8 · Certificates
Client-side Canvas rendering (1600×1000 PNG, same design language as the legacy Pillow certificate) with the learner's chosen display name; issued only when all course lessons + capstone are complete (verified server-side); each issue records a random verification code; public `/certificates/[code]` page verifies authenticity.

### F9 · Learning paths
Eight curated orderings (§6) rendered with per-step progress; each path answers "what next" for its persona.

### F10 · Resources hub
Per-course glossaries and cheatsheets in one browsable place, with search-by-term.

### F11 · Dashboard
XP ring + level, streak, badges earned/pending, per-course progress bars, certificate list, XP export/import, reset (double-confirmed).

### F12 · Content authoring & validation toolchain
`content/<course>.ts` modules typed against the Zod contract (`lib/content/schema.ts`); `npm run validate` enforces: unique prefixed lesson ids; ≥3 quiz questions/lesson; exactly 4 options; 0 ≤ answer < 4; ≥4 units; valid code langs; glossary ≥12 terms; capstone ≥5 checklist items; non-empty bodies. Fails CI/deploy on violation.

### F13 · About & ethos
The FOSS story (and the auth deviation), credits to the open-source stack, license note.

## 8. UX & accessibility requirements

- Dark-first design; violet/teal accent palette carried over from the Streamlit build (`#8B7CF6` / `#2DD4BF`).
- shadcn/ui component system on Tailwind v4; consistent focus rings; prefers-reduced-motion respected.
- WCAG 2.1 AA: contrast-checked palette, full keyboard operability (quiz options, playgrounds, dialogs), visible focus, semantic landmarks, accessible names on all controls.
- Optimistic UI for progress writes (XP ring updates immediately; server reconciles; failure surfaces a toast with retry).
- Mobile-first responsive layout: playgrounds and quizzes usable at 360 px.
- Empty/skeleton states for dashboard, first-visit course cards, certificate gating.

## 9. Platform & cost constraints

| Concern | v1.0 stance |
|---|---|
| Hosting | Vercel Hobby (functions on Node runtime, static asset CDN) |
| Database | Neon Postgres free tier (pooled connection string) |
| Auth | Clerk free tier (10k MAU) — **documented deviation from FOSS-only rule** |
| Client libraries | Pyodide, Pyodide data packages via jsDelivr CDN |
| Certificates | Client Canvas — zero server rendering cost |
| Server compute for content | Zero (content ships as compiled TS) |
| Analytics | None (privacy posture); optional self-hosted later |

## 10. Success metrics

- **Durability:** signed-in users' XP identical across devices (manual QA matrix).
- **Activation:** ≥50% of new visitors complete ≥1 lesson without signing up (product judgment, not instrumented in v1.0 — no analytics by default).
- **Reliability:** `npm run validate` + smoke checks green on every deploy; certificate issuance never succeeds for incomplete courses (property test).
- **Cost:** $0 infrastructure for ≤10k MAU and free-tier DB limits.

## 11. Roadmap

- **v1.0 (this suite):** everything in §7.
- **v1.1 candidates:** optional Clerk webhook for profile sync; Open Graph/social images; per-lesson notes; answer-key hiding with server-side quiz grading (removes the §5 trade-off).
- **v2 candidates:** teacher/class mode (rosters, assignments), spaced-repetition review queue, i18n, self-hosted FOSS analytics, Better Auth swap shipped as an alternative template.

## 12. Stakeholders & approval

| Role | Owner | Decision |
|---|---|---|
| Product owner | Sam (site author) | Approved 2026-12-31, incl. Clerk deviation |
| Architecture | Stage-1 ADR (PROPOSED-ARCHITECTURE.md) | Approved 2026-12-31 |
| Content QA | `npm run validate` contract | Ported from legacy validator, rule-for-rule |

## Learning paths

- **Foundations First**: Math Foundations → Introduction to Command Line → How the Web Works → Python Programming
- **Web Development**: How the Web Works → HTML & CSS: Building the Web → JavaScript: Making the Web Move → React 19 → Next.js 16
- **Python Backend**: Python Programming → Introduction to SQL → Introduction to Databases → Introduction to NoSQL → Flask → FastAPI → Django
- **Data & Machine Learning**: Python Programming → Introduction to SQL → Introduction to Data Wrangling → Introduction to Data Science → Streamlit → Introduction to Machine Learning → Introduction to SciKit-Learn → Introduction to TensorFlow
- **AI Explorer**: Introduction to AI → Introduction to Machine Learning → Introduction to SciKit-Learn
- **Cybersecurity**: Introduction to Command Line → How the Web Works → Introduction to Application Security → Introduction to Networking → Introduction to Threat Hunting → Introduction to Malware Analysis → Introduction to DevSecOps
- **DevOps**: Introduction to Command Line → How the Web Works → Python Programming → Introduction to DevOps → Introduction to DevSecOps
- **The Full Brain**: every course.
