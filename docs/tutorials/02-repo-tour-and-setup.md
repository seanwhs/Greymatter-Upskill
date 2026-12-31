# Part 02 — Repo Tour and Setup
**Series:** Building Greymatter Upskill · [← Prev](01-the-vision-and-the-architecture.md) · [Next →](03-the-content-contract-and-the-converter.md) · **Build:** ~20 min

## What you'll build
The empty skeleton of the whole application — every directory, every npm script, every environment variable — with a dev server running before any feature exists.

## 1. Create the app

```bash
npx create-next-app@latest greymatter-upskill-next \
  --typescript --tailwind --eslint --app --src-dir=false \
  --import-alias "@/*" --use-npm
cd greymatter-upskill-next
```

## 2. The directory contract

Every directory has one job. This layout is referenced by docs 03 §11 — keep them in sync.

```
greymatter-upskill-next/
├─ app/                      # App Router routes
│  ├─ (site)/                # public content pages (RSC by default)
│  ├─ api/                   # route handlers (progress, certificates)
│  ├─ sign-in/  sign-up/     # Clerk prebuilt pages
├─ components/               # shadcn/ui + app components (islands, quiz, progress UI)
├─ content/                  # 9 SUBJECT.ts modules + SCHEMA.md  ← Part 03
├─ lib/
│  ├─ content/schema.ts      # Zod contract                        ← Part 03
│  ├─ progress/engine.ts     # pure XP/level/badge/streak engine    ← Part 08
│  ├─ progress/local-store.ts# guest localStorage store            ← Part 09
│  ├─ math/engine.ts         # seeded math generator               ← Part 12
│  └─ auth.ts                # THE Clerk boundary (with middleware.ts) ← Part 13
├─ db/                       # drizzle schema.ts + migrations/      ← Part 13
├─ scripts/                  # convert_content.py · validate-content.ts · smoke.ts
├─ docs/                     # the documentation suite + tutorials/
└─ tests/                    # engine property tests (vitest)
```

## 3. Dependencies (lean on purpose)

```bash
npm i drizzle-orm zod @clerk/nextjs
npm i -D drizzle-kit tsx vitest server-only
npx shadcn@latest init        # Part 05 walks the prompts
```

> **Disk note (sandboxed/small machines):** keep `node_modules` lean; the full dev loop needs only the packages above plus `docx`-free tooling. If npm hits `ENOSPC`, prune caches before adding anything else.

## 4. Environment variables

`.env.local` (never committed; values documented in `README.md`):

```bash
DATABASE_URL=                  # Neon POOLED connection string (Part 13)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Only `NEXT_PUBLIC_*` reach the browser. `db/` and `lib/auth.ts` import the `server-only` package so an accidental client import fails the build.

## 5. npm scripts — the product's quality gates

```jsonc
// package.json (add)
"scripts": {
  "dev": "next dev",
  "build": "next build",
  "validate": "tsx scripts/validate-content.ts",   // the lie-catcher (Part 03)
  "smoke": "tsx scripts/smoke.ts",                 // inventory + engine checks (Part 14)
  "db:migrate": "drizzle-kit migrate",
  "test": "vitest run"
}
```

Two rules from day one: **`validate` must fail loudly** (non-zero exit, listed violations) and **CI runs `validate && smoke` before any deploy**.

## 6. First run

```bash
npm run dev
```

You will see the default Next.js page. Before Part 03 adds content, add a temporary sanity page at `app/(site)/page.tsx` that imports nothing from the database — the habit starts now: **content pages never open a connection.**

## Verify your work
- [ ] `npm run dev` serves the site locally.
- [ ] Every directory in the layout contract exists (empty is fine).
- [ ] `server-only` is installed and imported in `db/index.ts` and `lib/auth.ts` stubs.
- [ ] `npm run validate` runs and exits non-zero with "no content modules found" (it has nothing to validate yet — that is correct behavior).
- [ ] `.env.local` holds all six variables with placeholder values.

## Gotchas
- **Import alias:** if you skipped `--import-alias "@/*"`, set it in `tsconfig.json` now; every later import depends on it.
- **Node version:** use Node 20+ locally and on Vercel — drift between the two is the classic "works locally, fails on deploy".
