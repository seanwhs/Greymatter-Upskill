# User Journey Guide — Greymatter Upskill v1.0
**Doc ID:** GMU-JOURNEY-001 · **Status:** Approved (2026-12-31) · **Audience:** product/UX reviewers, implementers writing UI copy

---

## 1. The one journey that defines the product

```mermaid
flowchart TD
    A[Arrives from search / link] --> B{Sign up?}
    B -- "No (the default)" --> C[Guest: browse courses<br/>progress → localStorage]
    C --> D[Lesson: read → run code → quiz]
    D --> E{Perfect score?}
    E -- yes --> F[+10 XP · confetti state]
    E -- no --> G[Read explanations · retake]
    G --> D
    D --> H[XP ring grows · level up at thresholds]
    C --> I[Returns tomorrow<br/>streak +1 · progress intact]
    I --> J{Ready to commit?}
    J -- sign up --> K[Snapshot merge:<br/>guest progress → account, lossless]
    J -- stays guest --> C
    K --> L[100% course + capstone<br/>→ certificate code]
    L --> M[Public verification page<br/>share the proof]
```

The guest path is the product's spine: **nothing is gated** before signup, and the merge is lossless. Signup is offered, never demanded.

## 2. Journey: first visit (guest, Dana)

| Step | Screen | What happens | Copy notes |
|---|---|---|---|
| 1 | `/` | Hero: "Learn. Build. Repeat." + course grid; sidebar-less clean header with Dashboard + Sign in | No signup modal. Ever. |
| 2 | Course card | difficulty, duration, tagline, progress % (0%) | progress bar appears even for guests |
| 3 | `/courses/python` | course header, prereqs, outcomes, unit list | first lesson prominent |
| 4 | `/courses/python/py-101` | objectives → body → code block with **Run** → key points → quiz | Run hands source to Python playground pre-filled |
| 5 | Playground opens | Pyodide boots (first load ~seconds, skel­eton + "Loading Python…" honest copy) | stdout/error surfaces distinctly |
| 6 | Quiz | 3 radio questions → **Check answers** → per-question verdicts + explanations | perfect = success banner "+10 XP" |
| 7 | Return tomorrow | localStorage replays: ring, streak 🔥 2-day, badges `first-lesson` | empty-state never shames guests |

**Failure modes handled:** localStorage disabled → read-only banner "progress can't be saved in this browser"; JSON corrupt → validation message, progress reset offered, never silently wiped.

## 3. Journey: lesson completion loop (the core loop)

```mermaid
stateDiagram-v2
    [*] --> Reading
    Reading --> Running : Run a code block
    Running --> Reading : observe output
    Reading --> Quiz : scroll to quiz
    Quiz --> Passed : all correct → +10 XP (first time)
    Quiz --> Failed : some wrong → explanations
    Failed --> Quiz : retake (no XP)
    Passed --> Completed : "Mark lesson complete" (+15 XP)
    Completed --> Next : next lesson highlighted
```

XP events in order of likelihood: lesson +15 · quiz +10 · math +3 · capstone +25. The XP ring updates **optimistically**; the server reconciles; a failed write toasts with retry (idempotent ⇒ safe).

## 4. Journey: guest → signed-in merge (the conversion moment)

| Step | Screen | Behavior |
|---|---|---|
| 1 | Any page → **Sign up** | Clerk prebuilt flow (email/password) |
| 2 | Post-signup redirect | banner: "We found 14 saved lessons on this device — bring them into your account?" (one button: **Merge**) |
| 3 | `POST /api/progress/import` | union of completions, max of counters, XP recomputed server-side |
| 4 | Merge report | "Moved: 14 lessons, 11 quizzes, 210 XP. Nothing lost." |
| 5 | Dashboard | now server-backed; same UI; export/import still available |

**Conflict handling (from 04 §6):** there are no destructive conflicts — union/max everywhere. Even signing in on two devices with divergent guest progress merges without loss. XP is recomputed from rows, so a tampered local snapshot cannot inflate server XP beyond the real row union.

## 5. Journey: returning learner (Ravi, two devices)

- Device A completes py-101 offline-ish (guest) → signs in → merges.
- Device B: signs in directly → summary from server (FR-310) → identical ring/streak/badges.
- Streak rules surfaced honestly: any progress-writing activity (lesson complete, quiz perfect, math correct, capstone) keeps the streak; a calendar day missed resets to 1.
- Multi-device quiz replays award nothing extra (idempotent by quiz id).

## 6. Journey: streak & motivation

```mermaid
stateDiagram-v2
    [*] --> Day1 : first progress event
    Day1 --> Day2 : event on next calendar day (+1)
    Day2 --> Day2 : event same day (no change)
    Day2 --> Day1 : a day missed (reset)
    Day2 --> Streak3 : day 3 → badge "On a Roll 🔥"
```
Threshold badges at 1/5/15/30 lessons and 1/5 quizzes give a rhythm of wins inside the first hour and across the first weeks; level names (Neuron → Mastermind) give the long arc.

## 7. Journey: certificate

1. Course page shows completion meter; capstone checklist itemized (≥5 items).
2. Last lesson + capstone done → **Claim certificate** enabled.
3. Learner confirms display name (defaults to profile name) → `POST /api/certificates` → server verifies eligibility → code returned.
4. Canvas renders the 1600×1000 certificate → **Download PNG**.
5. `/certificates/[code]` — public page with "Verified ✓ Greymatter Upskill" — the shareable proof.
6. If ineligible: button disabled with explicit missing-items list ("3 lessons left in Unit 4"), never a surprise 409.

## 8. Journey: math practice (Math Foundations + `/math`)
1. Pick category (7) × difficulty (3) → question generated from seed (deterministic: same seed, same question — a feature we surface: "Share this problem" reproduces it exactly).
2. Answer inline; exact fractions normalized (`2/4` accepted as `1/2`, displayed normalized); wrong → worked tip + retry; correct → +3 XP batched to server.
3. Session panel: streak of correct answers, per-category tally, `math-25` badge progress.

## 9. Journey: playground explorer
- `/playground` three tabs: Python · Web · Neural network.
- Each opens instantly on its own island; Pyodide loads lazily **once** per session, then cached.
- "Back to lesson" affordance when arrived via a lesson's Run button.
- First successful run anywhere → `play-1` badge ("Hello, World 🧪").

## 10. Journey: author/admin (Sam) — condensed
Edit `content/*.ts` → `npm run validate` (lie-catcher) → `npm run smoke` → push → Vercel preview → merge → production. Content mistakes physically cannot ship past the validator. Full runbook: 07-Admin Guide.

## 11. Cross-cutting UX states
| State | Rule |
|---|---|
| Empty (guest, fresh) | dashboard shows guided "Start with Math Foundations or Python" — no guilt copy |
| Loading | skeletons for dashboard summary; honest "Loading Python…" in playground |
| Offline | guest progress unaffected; signed-in writes queue-and-retry via idempotency |
| Error | toasts with retry, never silent failure, never raw errors |
| Reduced motion | celebrations collapse to static state changes |
| Keyboard-only | full loop completable: lesson → run → quiz → complete → next |
