# 🧠 Greymatter Upskill

**Learn. Build. Repeat.** A free learning platform: **40 courses** (math → Python → algorithms →
web → system design → containers → Kubernetes → Linux → data → ML → AI → LLM engineering →
security) with runnable code in every lesson, browser playgrounds, deterministic math practice,
durable progress, a day/night reading theme, **14 curated learning paths** with click-through
syllabuses, an **8-game arcade**, a date-seeded **daily drill**, a **⌘K command palette**, and
verifiable certificates.

The Next.js re-platform of the original Streamlit app — now expanded to **396 lessons,
1,188 quiz questions, 269 code blocks, 625 glossary terms** — XP economy now
**15/10/3/25/5** (lesson/quiz/math/capstone/game-win) with nine levels up to Singularity and
18 badges — durable progress (guest localStorage / member Postgres), real accounts,
server-verified certificate codes, **and a one-command static build for GitHub Pages**.

New in v2.0: six new courses (🧮 Algorithms, 🏗️ System Design, 🐳 Docker, ☸️ Kubernetes,
🐧 Linux Administration, 🦜 LLM Engineering), a deep-dive lesson closing **every** course, the
🕹️ Arcade, the ⚡ Daily Drill (the same 10 questions for everyone, each day), the ⌘K palette,
the 📖 Glossary hub, and a fully extended validator/smoke/test contract.

> **Documentation:** see `docs/INDEX.md` (PRD, SRS, architecture guides, admin/user
> guides, release notes), `docs/tutorials/` (15-part build series), and
> `docs/book-workbook/` (the book + companion workbook, docx).

## Stack (and one documented deviation)

Next.js 16 (App Router) · React 19 · TypeScript strict · Tailwind v4 · owned
shadcn-style components on Radix primitives · Drizzle ORM · Neon Postgres · Zod ·
Pyodide 314.0.8 (jsDelivr) · Canvas certificates · **Clerk** for auth — an
owner-approved deviation from the original FOSS-only brief (ADR-004, 2026-12-31;
Better Auth is the documented two-file swap).

## The three invariants

1. **Content never touches the DB** — courses render from typed TS modules; lesson
   routes are statically prerendered.
2. **XP is never client-supplied** — completion endpoints are idempotent
   (`ON CONFLICT DO NOTHING RETURNING`); XP increments only when a row lands.
3. **Derived stats are computed on read** — levels, badges, streaks, per-course %.

## Quickstart (local)

```bash
npm ci
cp .env.example .env.local     # fill in Neon + Clerk keys (free tiers)
npm run db:migrate             # applies db/migrations/*.sql
npm run check                  # validate + smoke + tests
npm run dev                    # http://localhost:3000
```

For a keys-free tour: the platform works fully as a guest without `DATABASE_URL`
errors? No — the app builds and serves content without Neon, but progress routes
need it. Content pages and guest mode only need Clerk keys (any `pk_test_…` format
key works locally).

## Deploy free (Vercel Hobby + Neon + Clerk, ~15 minutes)

1. **Neon**: create a project → copy the **pooled** connection string.
2. **Clerk**: create an application → email/password on → set sign-in/up URLs to
   `/sign-in`, `/sign-up`.
3. **Repo**: `npm ci` → `.env.local` with `DATABASE_URL` + Clerk keys →
   `npm run db:migrate` → `npm run check` → `npm run dev` and complete one guest
   lesson + one signup merge.
4. **Vercel**: connect the repo, add the same env vars, deploy. Rollback is one
   click; keep migrations forward-compatible.

Full runbook: `docs/07-admin-guide.md`.

## Publish free on GitHub Pages (static, guest-first)

No Neon, no Clerk, no server — just a static site you can hand to anyone:

```bash
npm ci
npm run build:pages            # writes ./out (server auth/APIs auto-stashed for the build)
```

- **Auto**: push to `main` and the `Deploy to GitHub Pages` workflow (`.github/workflows/deploy-pages.yml`)
  builds `out/` and publishes it. In repo **Settings → Pages**, set **Source = GitHub Actions**.
- Set the site's base path (a project site lives at `/<repo>/`) via `NEXT_PUBLIC_BASE_PATH`
  — the workflow computes it for you. For a root domain site, leave it empty.
- Everything works in the browser: courses, lessons, quizzes, all playgrounds, math practice,
  learning-path syllabuses, day/night, JSON export/import, and **locally-issued certificates**
  (downloaded as PNG; the account/server verification flow lives in the full-stack deploy).

## Scripts

| Script | Job |
|---|---|
| `npm run validate` | content lie-catcher — contract + frozen inventory; fails CI on violation |
| `npm run smoke` | engine self-check: XP identity, merge fixpoint, levels, math determinism |
| `npm test` | vitest property tests (engine, merge, math) |
| `npm run db:migrate` | applies forward-only SQL migrations |
| `npm run lesson-ids` | regenerates `content/lesson-ids.ts` from the catalog |
| `npm run build:pages` | one-command static export to `./out` for GitHub Pages (guest mode) |
| `npm run content:convert` | regenerates `content/*.ts` from `_legacy-streamlit/` (idempotent) |
| `npm run index` | regenerates `public/gm-index.json` — the palette's lazy lesson index |
| `npm run build` | production build (436 statically prerendered lesson + capstone routes) |

## Repository layout

```
app/           routes + API handlers        components/   ui primitives + islands
content/       40 typed course modules + deep dives + arcade banks + contract doc
lib/           schema · progress engine/stores · math engine · playground docs · auth boundary
db/            drizzle schema + forward-only SQL migrations
scripts/       convert_content.py · validate-content.ts · smoke.ts · migrate.ts
docs/          documentation suite + tutorials + book/workbook
tests/         vitest property tests
```

## Privacy

No analytics. No ads. No tracking. Guest mode stores progress only in your browser.
Deleting your account (Clerk) cascades all progress and certificates.

## License

MIT — free to fork, free to teach with. The legacy Streamlit lineage is credited in
`/about` and the book.
