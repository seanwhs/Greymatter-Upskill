# Greymatter Upskill v1.0 — Documentation Suite
**Project:** Next.js re-platform of the Streamlit learning platform · **Status:** Approved 2026-12-31

| # | Document | Answers |
|---|---|---|
| — | [PROPOSED-ARCHITECTURE.md](PROPOSED-ARCHITECTURE.md) | Stage-1 ADR & tech stack (approved; incl. Clerk deviation ADR-004) |
| 01 | [01-PRD.md](01-PRD.md) | Why: vision, personas, requirements F1–F13, roadmap |
| 02 | [02-SRD-SRS.md](02-SRD-SRS.md) | What, verifiably: FR-1xx…7xx, quality attributes, API contracts |
| 03 | [03-system-architecture.md](03-system-architecture.md) | How: components, request flows, API reference, repo layout |
| 04 | [04-data-architecture.md](04-data-architecture.md) | Where data lives: ERD, tables, idempotent XP, merge policy |
| 05 | [05-security-architecture.md](05-security-architecture.md) | What can go wrong: threat model, auth split, sandboxing |
| 06 | [06-user-journeys.md](06-user-journeys.md) | What users feel: guest loop, merge moment, streak, certificate |
| 07 | [07-admin-guide.md](07-admin-guide.md) | How to run it: setup, authoring, ops, troubleshooting |
| 08 | [08-user-guide.md](08-user-guide.md) | How to use it: learners' plain-language manual |
| 09 | [09-release-notes.md](09-release-notes.md) | What shipped: v1.0.0 changes, migration from Streamlit |

**Facts frozen across the suite (v1.1, 2027-01-01 refresh; live authority = `FROZEN_INVENTORY` in `lib/content/schema.ts` + `npm run validate`):** 34 courses · 136 units · 311 lessons · 933 quiz questions · 202 code blocks · 493 glossary terms · XP 15/10/3/25 · levels Neuron→Mastermind (0→2000) · 10 badges · 13 learning paths · day/night theme · Clerk auth (documented deviation) · Vercel Hobby + Neon free, or fully static on GitHub Pages.
- [16 — The Arcade and the Daily Drill](tutorials/16-the-arcade-and-the-drill.md)
