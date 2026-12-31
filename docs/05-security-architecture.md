# Security Architecture Guide — Greymatter Upskill v1.0
**Doc ID:** GMU-SEC-001 · **Status:** Approved (2026-12-31) · **Pairs with:** 03-System Architecture §6, 04-Data Architecture

---

## 1. Scope & the documented auth deviation

This platform holds no secrets a thief would want — lesson content is public, progress is gamification. The security goals are therefore modest and explicit:

1. **Integrity of progress:** a learner's XP/completions change only through their own actions (idempotent, server-derived).
2. **Integrity of certificates:** nobody gets a certificate for an incomplete course; issued certificates verify publicly.
3. **No server-side code execution:** playgrounds run in the learner's browser, sandboxed.
4. **Minimal data:** we hold less PII than a typical contact form.

> **Owner-approved deviation (2026-12-31):** the original brief mandated FOSS auth only ("no Clerk"). The owner chose **Clerk (free tier)** after the conflict was surfaced. Consequences documented here: credential storage, password hashing, MFA, session issuance/rotation, and brute-force protection are **outsourced to Clerk**; what we retain is **authorization** (below) and the guarantee that feature code never touches the provider directly (`lib/auth.ts` + `middleware.ts` are the only Clerk importers). Better Auth (MIT) remains the documented FOSS swap: same tables minus `profiles.id` semantics, same endpoints, contained to two files.

## 2. Authentication vs. authorization — the split

| Concern | Owner | Mechanism |
|---|---|---|
| Credentials, password hashing, MFA, sessions | **Clerk** | `clerkMiddleware()` verifies session cookies/JWTs before requests reach handlers |
| Who may write progress | **Us** | handler resolves `userId` via server-side `auth()`; absent ⇒ 401 |
| Who may issue certificates | **Us** | eligibility check against DB (04 §5) |
| Who may read a profile | **Us** | reads are keyed by caller's own `userId` only |
| Admin functions | **Us** | repo + Vercel + Clerk dashboards are owner-only; the app has **no admin endpoints** |

**Iron rule:** `userId` comes from the verified Clerk session, never from request bodies, headers set by clients, or query strings. A client claiming another user's id is simply ignored — the body field is not read.

## 3. Threat model (STRIDE, honest and bounded)

| # | Threat | Vector | Mitigation | Residual risk |
|---|---|---|---|---|
| T1 | Spoofed progress (XP inflation) | client posts lesson/quiz ids it never earned | ids validated against content; grants idempotent (one award per id, ever); XP derived server-side; client XP fields ignored | **Accepted:** a signed-in user can still call endpoints for content they clicked through without reading. Gamification only; no value beyond vanity. Bounded by one award per id. |
| T2 | Quiz answers leak | answers ship in the content bundle (client-side grading) | **Documented trade-off (PRD N4):** instant offline feedback chosen for v1; abuse ceiling = one +10 XP grant per quiz id | v1.1 option: server-side grading with hidden keys |
| T3 | Fake certificate | forged code guessed or brute-forced | codes are 128-bit URL-safe random, checked against DB; verification page is the single source of truth; codes never shown on other users' pages | negligible |
| T4 | Certificate issued for incomplete course | crafted API call | server recomputes eligibility from completions rows; capstone included | none (server-side truth) |
| T5 | Cross-user data access | manipulated body/query params | all reads/writes keyed to session `userId`; FKs + PK composites make cross-user rows unreferenceable | none |
| T6 | Injection (SQL/XSS) | crafted strings in bodies | Drizzle parameterized queries only; lesson content is build-time authored (not user-generated); React escapes rendered strings; quiz bodies/answers never interpreted as HTML | none known |
| T7 | XSS via playground | learner code runs "elsewhere" | Python: Pyodide worker scope (same-origin but sandboxed execution); Web playground: iframe `srcdoc` + sandbox attributes; NN: fixed demo code, no eval | same-origin Pyodide can touch `localStorage` — accepted: it's the learner's own machine and own storage; no cross-user surface |
| T8 | DoS / abuse of write endpoints | scripted hammering | rate limits (§6); idempotent grants make hammering useless; Neon free tier throttles | acceptable on free tiers |
| T9 | Secret leakage | keys in client bundle | only `NEXT_PUBLIC_*` exposed; `CLERK_SECRET_KEY`/`DATABASE_URL` live in Vercel encrypted env; `server-only` import guard | none known |
| T10 | Supply chain | compromised dependency | pinned lockfile; FOSS deps of small surface; `npm ci` in deploys; periodic `npm audit` in release checklist | standard FOSS risk |
| T11 | Session hijack | cookie theft | Clerk-managed cookie flags/rotation (C-1 deviation scope) | per Clerk's model |

## 4. Data protection
- **PII held:** display name + email copy in `profiles` (mirrored from Clerk); nothing else. No analytics, no tracking, no third-party scripts beyond jsDelivr (Pyodide) and Clerk.
- **Guest mode:** requires no cookies at all; progress never leaves the browser unless the learner exports or signs up.
- **At rest:** Neon encrypts volumes; Vercel encrypts env secrets. Learner progress is not sensitive — threat is corruption, not confidentiality.
- **In transit:** HTTPS everywhere (Vercel default), TLS to Neon, Clerk-managed session transport.
- **Deletion:** deleting a Clerk account → FK `ON DELETE CASCADE` removes completions, stats, certificates. Certificate verification for deleted users returns not-found (documented behavior).
- **Right to export:** JSON export (08 §7) doubles as data portability.

## 5. Client-side execution sandboxing
| Playground | Isolation | Boundary |
|---|---|---|
| Python (Pyodide) | WebAssembly VM in page context (worker-scope preferred) | no filesystem beyond Pyodide's virtual FS; network only via explicitly loaded packages from jsDelivr |
| Web sandbox | `<iframe sandbox srcdoc>` (no `allow-same-origin`+scripts combo), console shim via `postMessage` | rendered HTML cannot touch app cookies/storage |
| NN trainer | fixed self-contained JS module | no eval, no user-supplied code path |

Lesson sources are HTML fragments or full documents — the sandbox composer injects CSS/JS into either form (verified against the migrated catalog; earlier 'bare fragments only' wording contradicted the code).

## 6. Rate limiting & abuse posture
- `POST /api/progress/*`: ≤ 30 writes/min/user (in-memory sliding window per function instance; free-tier-appropriate; Redis-free).
- `POST /api/certificates`: ≤ 5/hour/user.
- Impact of bypassing limits: idempotency caps damage anyway (T1). Limits protect Neon free-tier compute, not correctness.

## 7. Build & deploy integrity
- `npm run validate` must pass in CI before deploy (contract lie-catcher, FR-107).
- `npm run smoke` verifies engine invariants incl. the XP identity (04 §5) and merge fixpoint (02 §7).
- Vercel deploys from the connected repo; preview deployments per branch; production requires the owner's Git push. No manual prod uploads.

## 8. Known trade-offs register (living)
| # | Trade-off | Status |
|---|---|---|
| 1 | Quiz answers ship in bundle (T2) | accepted for v1; server grading = v1.1 candidate |
| 2 | XP grant trusts "user did the thing" (T1) | accepted; bounded + idempotent |
| 3 | Clerk is proprietary (C-1) | owner decision 2026-12-31; Better Auth swap documented |
| 4 | In-memory rate limiter (per-instance) | accepted on free tiers; upgrade to shared store if ever needed |
| 5 | Pyodide shares page origin (T7) | accepted; no cross-user surface; worker isolation = v1.1 hardening |

## 9. Incident basics (for the solo operator)
1. **Suspected DB compromise:** rotate `DATABASE_URL` in Neon + Vercel; assess rows; certificates table is the integrity-critical one.
2. **Clerk key leak:** rotate `CLERK_SECRET_KEY`; Clerk dashboard → sessions revoke.
3. **Bad deploy:** Vercel instant rollback to previous deployment.
4. **Abusive accounts:** Clerk dashboard block/delete (cascades app data).
