# Release Notes — Greymatter Upskill v1.0.0

## 2027-01-01

Added: Introduction to DevSecOps (4 units, 8 lessons, 24 quiz questions). Totals: 27 courses, 255 lessons, 765 quiz questions.

Added: Introduction to DevOps (4 units, 8 lessons, 24 quiz questions). Totals: 26 courses, 247 lessons, 741 quiz questions.

Added: Introduction to Application Security (4 units, 8 lessons, 24 quiz questions). Totals: 25 courses, 239 lessons, 717 quiz questions.

Added: Introduction to NoSQL (4 units, 8 lessons, 24 quiz questions). Totals: 24 courses, 231 lessons, 693 quiz questions.

Added: Introduction to Data Wrangling (4 units, 8 lessons, 24 quiz questions). Totals: 23 courses, 223 lessons, 669 quiz questions.

Added: Introduction to SQL (4 units, 8 lessons). Reorganised learning paths into seven: Foundations First, Web Development, Python Backend, Data & Machine Learning, AI Explorer, Cybersecurity and The Full Brain. Totals: 22 courses, 215 lessons, 645 quiz questions.

Added: Streamlit (4 units, 8 lessons, 24 quiz questions), in the Data & Machine Learning path. Totals: 21 courses, 84 units, 207 lessons, 621 quiz questions, 119 code blocks, 281 glossary terms.

Added: Django (4 units, 8 lessons, 24 quiz questions). Totals: 20 courses, 80 units, 199 lessons, 597 quiz questions, 119 code blocks, 269 glossary terms.

Added: FastAPI (4 units, 8 lessons, 24 quiz questions) and an author section on the About page. Totals: 19 courses, 76 units, 191 lessons, 573 quiz questions, 119 code blocks, 257 glossary terms.

Added: Flask (4 units, 8 lessons, 24 quiz questions). Fixed: React 19 and Next.js 16 moved from Data & Machine Learning to the Software Developer path. Totals: 18 courses, 72 units, 183 lessons, 549 quiz questions, 119 code blocks, 245 glossary terms.

Added: Next.js 16 (4 units, 8 lessons, 24 quiz questions). Totals: 17 courses, 68 units, 175 lessons, 525 quiz questions, 119 code blocks, 233 glossary terms.

Added: React 19 (4 units, 8 lessons, 24 quiz questions). Totals: 16 courses, 64 units, 167 lessons, 501 quiz questions, 119 code blocks, 221 glossary terms.

Added: Introduction to Command Line (Bash and PowerShell; 4 units, 8 lessons, 24 quiz questions), animated step diagrams on six lessons, and UI polish. Totals: 15 courses, 60 units, 159 lessons, 477 quiz questions, 117 code blocks, 209 glossary terms.

Added: Introduction to Malware Analysis (4 units, 8 lessons, 24 quiz questions). Totals: 14 courses, 56 units, 151 lessons, 453 quiz questions, 117 code blocks, 197 glossary terms.

Added: Introduction to Threat Hunting (4 units, 8 lessons, 24 quiz questions). Totals: 13 courses, 52 units, 143 lessons, 429 quiz questions, 114 code blocks, 185 glossary terms.

Added: Introduction to Databases (4 units, 8 lessons, 24 quiz questions). Totals: 12 courses, 48 units, 135 lessons, 405 quiz questions, 111 code blocks, 173 glossary terms.

Added: Introduction to Networking (4 units, 8 lessons, 24 quiz questions). Totals: 11 courses, 44 units, 127 lessons, 381 quiz questions, 108 code blocks, 161 glossary terms.

Added: How the Web Works (4 units, 8 lessons, 24 quiz questions), one advanced lesson in each earlier course, search, review mode, Clerk Core 3 and playground fixes. Totals: 10 courses, 40 units, 119 lessons, 357 quiz questions, 107 code blocks, 149 glossary terms.
**Release date:** 2026-12-31 · **Codename:** *Second Brain* · **Replaces:** Streamlit v0.x ("Upskill on Streamlit")

---

## 1. Highlights
- 🧠 **Same brain, new body.** The complete 9-course catalog (102 lessons, 306 quiz questions, 101 runnable code blocks, ~17.8k words) migrated from Streamlit to **Next.js 16 / React 19** — programmatically, not re-typed.
- 💾 **Progress that survives.** Guests keep progress in the browser; accounts keep it in Postgres; the guest→account merge is lossless and idempotent.
- 🏅 **Certificates you can verify.** Client-rendered Canvas certificates with server-issued public verification codes at `/certificates/<code>`.
- 🧪 **All three playgrounds, client-side:** Pyodide Python (numpy/pandas/matplotlib/scikit-learn), live web sandbox, hand-written neural-network trainer.
- 🔐 **Real auth** via Clerk (see §5) with strict server-side authorization; XP is derived server-side and idempotent.
- 📚 **A teachable codebase:** 9-doc suite + full book + workbook + 14-part tutorial series, all fact-checked against the implementation.
- ✅ **Mechanical content honesty:** Zod content contract + `npm run validate` lie-catcher + `npm run smoke` engine checks.

## 2. What changed from the Streamlit version
| Area | Streamlit v0.x | v1.0 (Next.js) |
|---|---|---|
| Runtime | Streamlit server (Python) | Next.js App Router (TS) + edge/Node functions |
| Progress | `st.session_state` — lost on server restart | localStorage (guest) / Postgres (signed-in) |
| Accounts | none | Clerk (email/password; OAuth optional) |
| Certificates | self-asserted Pillow PNG | Canvas PNG + verifiable code |
| Content | Python dicts + script validator | typed TS modules + Zod validator (same rules) |
| Deploy target | Streamlit Cloud / HF Spaces | Vercel Hobby + Neon (free tiers) |
| Math engine | identical semantics | ported to TypeScript, same seeded determinism |
| XP/levels/badges | identical | identical constants and thresholds |
| Quiz grading | client-side (session) | client-side grading, server-verified XP grant |

**Unchanged on purpose:** course structure, quiz format, math categories/difficulties, XP economy, level ladder, badge set, path definitions, the "Learn. Build. Repeat." ethos, zero-cost hosting.

## 3. Migrating your progress (learners)
1. In the old Streamlit app: **Export JSON** (dashboard) — you get `{"app":"greymatter-upskill","progress":{…}}`.
2. In v1.0: sign up (or stay guest) → Dashboard → **Import JSON** → pick that file.
3. The v1 engine merges it: lessons/quizzes/completions restored, XP recomputed server-side (signed-in) or carried (guest).
   - Note: the legacy export stores raw XP; v1 recomputes XP from completions, so content-only XP (e.g., from math counters restored as counts) may differ slightly from the legacy number. Completions always carry over exactly.

## 4. Migrating the deployment (admins)
The Streamlit deployment (`app.py`, `core/`, `views/`) is **retired**, not upgraded:
1. Deploy v1.0 as a new Vercel project (07-Admin Guide §2).
2. Content: `scripts/convert_content.py` regenerates `content/*.ts` from the legacy archive (byte-reviewable output).
3. Learner data: there is no server-side data to migrate from Streamlit (it had none — that was the point). Learners self-migrate via §3.
4. Certificates issued by the Streamlit version cannot be verified in v1.0 (they carried no codes). Learners re-claim on the new platform — eligibility checks make it honest.

## 5. License & dependency posture
- Application code: MIT (FOSS), following the legacy repo's license.
- Dependencies: FOSS end-to-end **with one documented deviation** — auth is **Clerk** (proprietary, free tier ≤10k MAU), an owner decision recorded 2026-12-31 after the conflict with the original FOSS-only brief was surfaced. Better Auth (MIT) is the documented swap path (contained to two files).
- Full stack: Next.js 16 · React 19 · TypeScript · Tailwind v4 · shadcn/ui · Drizzle ORM · Neon Postgres · Zod · Pyodide.
- The original brief's FOSS-auth recommendation is preserved in the docs as the canonical alternative for forkers who need 100% FOSS.

## 6. Known limitations (v1.0)
| Limitation | Scope | Workaround / path |
|---|---|---|
| Quiz answers ship in the client bundle | gamification integrity only | v1.1 server-side grading option |
| TensorFlow code blocks non-runnable | inherent WASM limit | readable code + scikit-learn equivalents |
| Neon cold start after idle | first signed-in request | content pages unaffected |
| Clerk free tier 10k MAU | scale | paid tier or Better Auth swap |
| Rate limiter is per-instance memory | abuse protection depth | idempotent grants bound damage; shared store if ever needed |
| No analytics | privacy by default | self-hosted option documented for admins |

## 7. Verification summary (release gate)
`npm run validate` ✓ content contract · `npm run smoke` ✓ engine invariants (XP identity, merge fixpoint, level math) · manual E2E ✓ guest→merge→certificate loop (checklist: 07-Admin Guide §7).

## 8. Versioning policy
SemVer. `v1.x` = additive (new lessons, v1.1 features). Anything breaking guest-snapshot compatibility bumps `v2` and ships a migration note. The localStorage envelope is versioned (`v:1`) from day one — future migrations will read it and upgrade in place.
