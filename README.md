# 🧠 Greymatter Upskill

**Learn. Build. Repeat.** A free, FOSS learning platform: 13 courses (math → Python →
web → data → ML → AI → TensorFlow) with runnable code in every lesson, browser
playgrounds, deterministic math practice, durable progress, and verifiable certificates.

The Next.js re-platform of the original Streamlit app — same catalog (143 lessons,
429 quiz questions, 114 code blocks, ~17.8k words), same XP economy (15/10/3/25),
same levels and badges — now with durable progress (guest localStorage / member
Postgres), real accounts, and server-verified certificate codes.

> **Documentation:** see `docs/INDEX.md` (PRD, SRS, architecture guides, admin/user
> guides, release notes), `docs/tutorials/` (14-part build series), and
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

## Scripts

| Script | Job |
|---|---|
| `npm run validate` | content lie-catcher — contract + frozen inventory; fails CI on violation |
| `npm run smoke` | engine self-check: XP identity, merge fixpoint, levels, math determinism |
| `npm test` | vitest property tests (engine, merge, math) |
| `npm run db:migrate` | applies forward-only SQL migrations |
| `npm run content:convert` | regenerates `content/*.ts` from `_legacy-streamlit/` (idempotent) |
| `npm run build` | production build (102 statically prerendered lesson routes) |

## Repository layout

```
app/           routes + API handlers        components/   ui primitives + islands
content/       9 typed course modules (generated) + contract doc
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
