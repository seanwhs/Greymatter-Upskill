# Part 14 — Testing, Validation, and Release
**Series:** Building Greymatter Upskill · [← Prev](13-auth-database-and-deployment.md) · **Build:** ~60 min + rehearsal

## What you'll build
The quality gates (validate · smoke · property tests · manual E2E), the threat-model honesty pass, and the release rehearsal — the last step before the platform is real.

## 1. The four gates

### Gate 1 — `npm run validate` (content lie-catcher)
Every contract rule, exit non-zero with named violations, runs in CI before deploy. Content lies physically cannot ship.

### Gate 2 — `npm run smoke` (the platform's self-check)
```
✓ 26 courses · 104 units · 247 lessons · 741 quiz questions · 130 code blocks · 341 glossary terms
✓ XP identity: xp == 15L + 10Q + 3M + 25C for all fabricated profiles
✓ Merge fixpoint: import(snapshot) twice → no-op
✓ Level walk: every XP boundary maps to the right level
✓ Certificate gate: every incomplete course → 409
```

### Gate 3 — property tests (vitest)

```ts
// tests/merge.test.ts — random snapshots, invariants over all of them
for (const snap of randomSnapshots(200)) {
  const once = merge(emptyServerState(), snap);
  const twice = merge(once, snap);
  expect(twice).toEqual(once);                    // idempotence
  expect(twice.xp).toBe(15 * nLessons(twice) + 10 * nQuizzes(twice)
                       + 3 * twice.math + 25 * nCapstones(twice));
}
```

### Gate 4 — manual E2E (the release checklist, run by a human)
Guest lesson → signup merge on a second browser → quiz replay (no double XP) → certificate 409 on incomplete course → verification page OK → keyboard-only lesson pass → mobile spot-check at 360 px.

## 2. The threat model, honestly

Re-read the Security Architecture STRIDE table with your own deployment in mind and fill the worksheet (Workbook T2). Two residuals stay visible, by design:

| Residual | Why accepted | Escape hatch |
|---|---|---|
| Quiz answers ship in the bundle | instant offline feedback; ceiling = one +10 per quiz id | v1.1 server-side grading |
| XP grants trust "user did the thing" | bounded, idempotent, gamification-only | never worth the complexity |

Threat models that hide residual risks are marketing, not engineering.

## 3. Incident rehearsal (15 minutes, solo operator)

1. Rotate `DATABASE_URL` (Neon → Vercel env → redeploy) — time it.
2. Rotate `CLERK_SECRET_KEY` + revoke sessions in the Clerk dashboard.
3. Vercel instant rollback to the previous deployment.
4. Block/delete an abusive account in Clerk (cascades all app data by FK).

Do all four once in a calm state; you will do them better in a storm.

## 4. The release, itemized

```md
- [ ] npm run validate — green
- [ ] npm run smoke — green
- [ ] npm audit — no high/critical
- [ ] Manual E2E checklist — all pass
- [ ] Keyboard-only pass — one full lesson
- [ ] Mobile 360 px — playground + quiz usable
- [ ] Release notes updated (docs/09) — version bumped per SemVer
- [ ] Rollback path — rehearsed
```

## 5. Versioning and the road ahead

SemVer. `v1.x` is additive (new lessons, v1.1 candidates: Clerk webhooks, OG images, per-lesson notes, server-side quiz grading). Anything that breaks the guest envelope bumps `v2` and ships a migration note — the `v:1` envelope exists precisely so that migration is possible.

The platform's future is deliberately boring: it is built to be maintained by one person who sometimes sleeps.

## Verify — you are done when
- [ ] All four gates pass on a clean clone (fresh `npm ci` → migrate → validate → smoke → test).
- [ ] The manual E2E checklist passes on two physical devices.
- [ ] The STRIDE worksheet is filled for YOUR deployment with residuals visible.
- [ ] One full release (deploy → verify → rollback → redeploy) rehearsed end to end.
- [ ] The frozen inventory still matches: 9 / 36 / 102 / 306 / 101 / 137.

**End of the series.** Learn. Build. Repeat.
