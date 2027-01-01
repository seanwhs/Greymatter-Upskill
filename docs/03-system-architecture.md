# System Architecture Guide — Greymatter Upskill v1.0
**Doc ID:** GMU-ARCH-001 · **Status:** Approved (2026-12-31) · **Read with:** 04-Data Architecture · 05-Security Architecture

---

## 1. Architecture at a glance

Three storage realms, one engine:

1. **Content realm — compiled TypeScript.** The 16 courses (~17.8k words, 501 quiz questions, 119 code blocks) live in `content/*.ts` and render as Server Components. They never touch the database, which is why course pages are fast, cacheable, and free.
2. **Progress realm — Postgres for the signed-in, `localStorage` for the guest.** One pure engine (`lib/progress/engine.ts`) computes XP/levels/badges/streaks identically over either store.
3. **Identity realm — Clerk (SaaS).** Clerk authenticates; **we authorize**. Feature code never calls Clerk directly — only `lib/auth.ts` and `middleware.ts` do.

## 2. Context diagram

```mermaid
flowchart LR
    L((Learner<br/>guest or signed-in)) -- browser --> A
    M((Author/Admin)) -- repo push --> V
    subgraph A["Greymatter Upskill (Vercel)"]
        P[Next.js App Router<br/>RSC pages + route handlers]
    end
    A -- "progress / certificates" --> DB[(Neon Postgres)]
    A -. "session verification" .-> C[["Clerk Cloud"]]
    B[["jsDelivr CDN"]] -. "Pyodide + data packages" .-> L
```

**Trust boundaries:** learner ↔ app (untrusted requests; every write authenticated + validated); app ↔ Neon (authenticated service connection, pooled); app ↔ Clerk (session token verification); learner ↔ jsDelivr (untrusted CDN — loaded only into playground sandboxes/worker scope).

## 3. Container & component map

| Layer | Component | Responsibility |
|---|---|---|
| Pages (RSC) | `app/(site)/page.tsx`, `/courses`, `/courses/[courseId]`, `/courses/[courseId]/[lessonId]`, `/courses/[courseId]/capstone`, `/paths`, `/resources`, `/about` | Server-rendered content; zero DB queries |
| Pages (client-heavy) | `/dashboard`, `/playground`, `/math`, `/certificates/[code]` (RSC + DB read) | Progress UI over `ProgressProvider`; playground islands |
| Auth pages | `/sign-in`, `/sign-up` | Clerk prebuilt components |
| Client islands | `components/playground/python-island.tsx`, `web-island.tsx`, `nn-island.tsx`, `components/quiz/quiz-engine.tsx`, `components/progress/*` | All interactivity; `ProgressProvider` context drives optimistic XP UI |
| Content modules | `content/*.ts` + `lib/content/schema.ts` | Typed `SUBJECT` records; Zod contract |
| Progress engine | `lib/progress/engine.ts` | Pure functions: XP constants, 7 levels, 10 badges, streak, per-course %; operates on a `ProgressSnapshot` shape shared by both stores |
| Stores | `lib/progress/local-store.ts` (guest) · `/api/progress/*` + `db/` (signed-in) | Same engine, two backends |
| API | `app/api/progress/*`, `app/api/certificates/route.ts` | Idempotent grants, derived XP, certificate issue |
| Auth boundary | `lib/auth.ts`, `middleware.ts` (`clerkMiddleware`) | The only files that import `@clerk/nextjs` |
| DB layer | `db/schema.ts` (Drizzle), `db/migrations/` | Tables per 04 §3 |
| Toolchain | `scripts/convert_content.py`, `scripts/validate-content.ts` (`npm run validate`), `npm run smoke` | Migration + contract enforcement |

## 4. Request flows

### 4.1 Lesson page render (static path)
```mermaid
sequenceDiagram
    participant B as Browser
    participant N as Next.js (Vercel)
    B->>N: GET /courses/python/py-101
    N->>N: RSC render from content/python.ts (no DB)
    N-->>B: HTML + RSC payload (lesson, quiz, code blocks)
    B->>B: hydrate quiz + playground islands only
```
No database connection is opened for any content page. Deployment target: statically prerendered where params allow, ISR otherwise.

### 4.2 Progress write (the only hot path)
```mermaid
sequenceDiagram
    participant UI as Quiz engine (client)
    participant A as POST /api/progress/quiz
    participant DB as Neon Postgres
    UI->>UI: client-side grading → perfect score
    UI->>A: {quizId} (Clerk session cookie)
    A->>A: auth() → userId (reject if absent)
    A->>DB: BEGIN; INSERT quiz_completions … ON CONFLICT DO NOTHING RETURNING
    alt row returned (first completion)
        A->>DB: UPDATE user_stats SET xp = xp + 10, touch streak
        A->>DB: COMMIT → {xpAwarded: 10}
    else no row (repeat/replay)
        A->>DB: COMMIT (no stats write) → {xpAwarded: 0}
    end
    UI->>UI: optimistic XP ring already updated; reconcile with response
```
The lesson endpoint is identical with `+15`; `math` increments a counter (`3·n`, count clamped); `play` only bumps `play_runs` (badge credit, no XP).

### 4.3 Guest → signed-in merge
```mermaid
sequenceDiagram
    participant B as Browser
    participant A as POST /api/progress/import
    participant DB as Neon
    B->>A: guest snapshot (localStorage) at first sign-in
    A->>DB: read server rows for userId
    A->>DB: insert missing completions (each awards XP), counters = max, xp recomputed
    A->>DB: streak = max(days) via date logic
    A-->>B: merged summary → localStorage snapshot cleared (now server-backed)
```
Merge is idempotent (union/max), so retries and re-imports are harmless. Field-by-field policy table: 04 §6.

### 4.4 Certificate issue
```mermaid
sequenceDiagram
    participant B as Dashboard
    participant A as POST /api/certificates
    participant DB as Neon
    B->>A: {courseId, name}
    A->>DB: verify: every course lesson id in lesson_completions AND capstone complete
    alt eligible
        A->>DB: INSERT certificates (code = random URL-safe token)
        A-->>B: {code, course, date} → Canvas renders PNG download
    else not eligible
        A-->>B: 409 {error:"course not complete"}
    end
    Note over B: /certificates/[code] verifies publicly (RSC DB read)
```

## 5. Server/client boundary rules

| Rule | Consequence |
|---|---|
| Content pages are RSC by default | No bundle bloat from lesson bodies; DB never opened |
| `"use client"` only on: quiz engine, playground islands, progress UI, math engine UI, export/import | The interactive surface stays small and auditable |
| Feature code never imports Clerk | Swapping auth (Better Auth fallback) touches 2 files |
| Server-only modules (`db/`, `lib/auth.ts`) import-guarded via `server-only` package | Accidental client import fails the build |
| Secrets only in route handlers / RSC; only `NEXT_PUBLIC_*` reach the browser | Key leakage surface minimized (05 §4) |

## 6. API reference

Common rules: auth = Clerk session (401 without); body ≤ 16 KB; JSON errors `{error}`; write endpoints idempotent as described in §4.2; rate-limited (05 §6).

| Endpoint | Body | Success | Notes |
|---|---|---|---|
| `POST /api/progress/lesson` | `{lessonId}` | `{xpAwarded:0\|15}` | `lessonId` must exist in content (validated server-side) |
| `POST /api/progress/quiz` | `{quizId}` | `{xpAwarded:0\|10}` | same |
| `POST /api/progress/math` | `{count:1..200}` | `{xpAwarded:3·count}` | counter clamp per request |
| `POST /api/progress/play` | `{}` | `{playRuns:n}` | no XP; badge credit only |
| `POST /api/progress/import` | guest snapshot | merged summary | idempotent merge (04 §6) |
| `GET /api/progress/summary` | — | full derived state | one call powers the dashboard |
| `POST /api/progress/reset` | — | `{ok:true}` | deletes caller's rows |
| `POST /api/certificates` | `{courseId, name}` | `{code, course, date}` | 409 if ineligible |
| `GET /certificates/[code]` | — | verification page | public, cached short |

## 7. Error handling & observability

- Route handlers: validate → authorize → act, returning typed errors; unknown ids = 404 (not 500); eligibility failures = 409; malformed bodies = 422; Clerk failures propagate as 401.
- Client: optimistic updates reconcile from endpoint responses; on failure, a toast offers retry (idempotency makes retry safe).
- Observability on free tiers: Vercel request logs + Neon dashboard metrics; no third-party analytics (privacy posture). Structured `console` logs only in handlers.

## 8. Caching strategy
| Surface | Policy |
|---|---|
| Content pages | Static prerender / ISR (content changes only on deploy) |
| `/api/progress/summary` | No cache (per-user, mutable) |
| `/certificates/[code]` | Short cache (immutable once issued) |
| Static assets | Immutable, hashed by Next |
| Pyodide runtime | jsDelivr CDN caches; page loads it lazily on first playground open |

## 9. Deployment topology & environment

| Env var | Scope | Purpose |
|---|---|---|
| `DATABASE_URL` | server | Neon pooled connection string |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | client | Clerk publishable key |
| `CLERK_SECRET_KEY` | server | Clerk secret |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` / `SIGN_UP_URL` | client | `/sign-in`, `/sign-up` |
| `NEXT_PUBLIC_APP_URL` | client | absolute URL for certificate sharing |

Topology: Vercel (Edge middleware: Clerk session middleware only — no app logic there) → Node-runtime route handlers → Neon (pooled). Playgrounds fetch Pyodide from jsDelivr at runtime; nothing else leaves the app.

## 10. Scaling limits & honest trade-offs
| Limit | Reality on free tiers | Mitigation path |
|---|---|---|
| Clerk 10k MAU | hard ceiling on free tier | paid tier or Better Auth swap (2 files) |
| Neon free compute | cold starts; connection ceiling | pooled URL; upgrade tier when classrooms hit it |
| Vercel Hobby | non-commercial terms; fn limits | Pro when needed; app is portable (Next.js standard) |
| Content in bundle | per-course code-splitting keeps lesson chunks small | if catalog grows 10×, split content per-unit |
| Quiz XP trust | client reports perfect scores (bounded, idempotent) | v1.1 server-side grading option (05 §8) |

## 11. Repository layout
```
greymatter-upskill-next/
├─ app/                    # routes; api/ subrouters for handlers
├─ components/             # shadcn/ui + app components (islands, quiz, progress UI)
├─ content/                # 9 SUBJECT.ts modules + SCHEMA.md (contract prose)
├─ lib/                    # content/schema.ts · progress/{engine,local-store}.ts · math/engine.ts · auth.ts
├─ db/                     # drizzle schema.ts + migrations/
├─ scripts/                # convert_content.py · validate-content.ts · smoke.ts
├─ docs/                   # this suite + tutorials/
└─ tests/                  # engine property tests (vitest)
```
