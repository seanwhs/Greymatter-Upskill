# Admin Guide — Greymatter Upskill v1.0
**Doc ID:** GMU-ADMIN-001 · **Status:** Approved (2026-12-31) · **Audience:** the operator of this deployment (assumed: solo author)

---

## 1. What you administer
| Realm | Where | You control |
|---|---|---|
| Content | `content/*.ts` in the repo | courses, lessons, quizzes, glossaries, cheatsheets, paths |
| Application | Vercel project | deploys, env vars, rollbacks |
| Database | Neon console | migrations, backups, connection strings |
| Accounts | Clerk dashboard | users, sessions, blocking, OAuth providers |
| Certificates | DB (`certificates`) | verification (no manual issuance — eligibility is enforced) |

## 2. One-time setup (the 15-minute path)
1. **Neon:** create project → copy the **pooled** connection string.
2. **Clerk:** create application → enable email/password → copy publishable + secret keys → set Sign-in/Sign-up URLs to `/sign-in`, `/sign-up`.
3. **Repo:** `npm ci`; create `.env.local` with `DATABASE_URL`, `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` (+ `NEXT_PUBLIC_APP_URL`).
4. **DB:** `npm run db:migrate` (applies `db/migrations`).
5. **Verify locally:** `npm run validate && npm run smoke && npm run dev` — complete one lesson as a guest, sign up, confirm the merge banner.
6. **Deploy:** connect the repo to Vercel → add the same env vars → deploy. Done.

## 3. Content authoring workflow
1. Edit `content/<course>.ts` (typed against `lib/content/schema.ts` — your editor autocompletes the contract).
2. `npm run validate` — the lie-catcher. Rules (mirroring the legacy validator):
   - lesson ids globally unique, prefixed, `<prefix>-<num>`;
   - ≥4 units per course; ≥3 quiz questions per lesson; exactly 4 options; 0 ≤ answer < 4;
   - valid code langs: `python`, `python-data`, `html`, `css`, `js` (TF-style non-runnable blocks flagged explicitly);
   - bodies non-empty, no H1; glossary ≥12 terms; capstone checklist ≥5;
   - web-playground sources are fragments or full documents (composer handles both).
3. `npm run smoke` — imports everything, checks counts against the published inventory, exercises the progress engine.
4. Push → Vercel preview → review → merge.

**Adding a course:** copy a `content/*.ts` module, change `id`/`title`, write units/lessons, add to the registry in `content/index.ts`, add path membership if desired. The validator will hold you to the contract.

## 4. Database operations
- **Migrate:** `npm run db:migrate` (forward-only Drizzle files; never edit an applied migration).
- **Inspect:** Neon SQL editor — `SELECT count(*) FROM lesson_completions;` etc.
- **Backup:** Neon stores PITR history; for a manual dump: `pg_dump "$DATABASE_URL" > backup.sql` (from any machine with psql).
- **Restore:** Neon PITR console, or `psql "$DATABASE_URL" < backup.sql` into a fresh branch database.

## 5. Users & support
- Clerk dashboard: search users, view sessions, block/delete (delete cascades all progress + certificates).
- "Lost my progress" ticket → ask for their export JSON (guest) or check rows by their account email in `profiles`.
- Certificate verification dispute → check `certificates` row exists and matches name/course; the code page is the truth.

## 6. Deploy & rollback
- Deploys are Git-driven; every PR gets a preview URL.
- **Rollback:** Vercel → Deployments → previous → *Promote to Production* (instant; DB migrations must stay forward-compatible with the previous app version — standard practice).
- **Health signals:** Vercel request logs (5xx rate), Neon metrics (compute/cold starts), Clerk MAU count vs. the 10k free ceiling.

## 7. Release checklist (every release)
- [ ] `npm run validate` green
- [ ] `npm run smoke` green
- [ ] Manual E2E: guest lesson → signup merge on second browser → quiz replay no double XP → certificate gate on incomplete course (409) → verification page OK
- [ ] Keyboard-only pass on one full lesson
- [ ] `npm audit` no high/critical
- [ ] Mobile spot-check at 360 px (playground + quiz)
- [ ] Release notes updated (09)

## 8. Troubleshooting
| Symptom | Likely cause | Fix |
|---|---|---|
| First request after idle is slow | Neon free-tier cold start | expected; content pages unaffected (no DB) |
| 500s on progress writes | bad `DATABASE_URL` / migration not applied | `npm run db:migrate`; check pooled string |
| Redirect loop on sign-in | Clerk sign-in URL mismatch | set both URLs in Clerk + `NEXT_PUBLIC_CLERK_*` |
| Merge banner doesn't appear | guest snapshot empty or already merged | expected behavior; import is idempotent |
| Pyodide hangs | CDN blocked (school network) | document allowlist: `cdn.jsdelivr.net` |
| Validate fails on CI but not locally | node version drift | use Node 20+ both places |

## 9. Cost & limits watchlist
| Item | Free limit | Action at ceiling |
|---|---|---|
| Clerk | 10k MAU | paid tier, or Better Auth swap (2 files) |
| Neon | storage/compute | tier upgrade; data model unchanged |
| Vercel Hobby | non-commercial + fn limits | Pro; app is a standard Next.js app |
