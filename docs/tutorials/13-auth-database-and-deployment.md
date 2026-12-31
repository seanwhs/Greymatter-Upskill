# Part 13 — Auth, Database, and Deployment
**Series:** Building Greymatter Upskill · [← Prev](12-math-practice-and-certificates.md) · [Next →](14-testing-validation-and-release.md) · **Build:** ~60 min + deploy

## What you'll build
The database layer (Drizzle + Neon), authentication (Clerk — the documented deviation), the progress endpoints in final form, and the deployment to Vercel.

## 1. The schema — five tables, no more

```ts
// db/schema.ts
export const profiles = pgTable("profiles", {
  id: text("id").primaryKey(),                    // = Clerk userId
  displayName: text("display_name").notNull().default(""),
  email: text("email").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});
export const lessonCompletions = pgTable("lesson_completions", {
  userId: text("user_id").notNull().references(() => profiles.id, { onDelete: "cascade" }),
  lessonId: text("lesson_id").notNull(),
  completedAt: timestamp("completed_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [primaryKey({ columns: [t.userId, t.lessonId] })]);
// quiz_completions: same shape (userId, quizId)
export const userStats = pgTable("user_stats", {
  userId: text("user_id").primaryKey().references(() => profiles.id, { onDelete: "cascade" }),
  xp: integer("xp").notNull().default(0),
  mathCount: integer("math_count").notNull().default(0),
  playRuns: integer("play_runs").notNull().default(0),
  streakDays: integer("streak_days").notNull().default(0),
  streakLastDate: date("streak_last_date"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});
export const certificates = pgTable("certificates", {
  id: uuid("id").primaryKey().defaultRandom(),
  code: text("code").notNull().unique(),          // the verification index
  userId: text("user_id").notNull().references(() => profiles.id, { onDelete: "cascade" }),
  courseId: text("course_id").notNull(),
  name: text("name").notNull(),
  issuedAt: timestamp("issued_at", { withTimezone: true }).notNull().defaultNow(),
});
```

No badges table, no levels table — derived on read (Part 08). Capstones live in `lesson_completions` as `<courseId>-capstone`. At classroom scale (~102k completion rows for 1,000 learners ≈ 15 MB) every hot query is a composite-PK probe.

## 2. The XP grant transaction — the heart of the write path

```ts
// lib/progress/server.ts
export async function grantCompletion(userId: string, kind: "lesson" | "quiz",
                                      id: string, xp: number): Promise<boolean> {
  return db.transaction(async (tx) => {
    const table = kind === "lesson" ? lessonCompletions : quizCompletions;
    const inserted = await tx.insert(table)
      .values({ userId, [kind === "lesson" ? "lessonId" : "quizId"]: id })
      .onConflictDoNothing()
      .returning({ id: table.id ?? undefined as never });
    if (!inserted.length) return false;                       // replay → no award
    await tx.update(userStats).set({
      xp: sql`${userStats.xp} + ${xp}`,
      streakDays: sql`CASE WHEN ${userStats.streakLastDate} = CURRENT_DATE THEN ${userStats.streakDays}
                         WHEN ${userStats.streakLastDate} = CURRENT_DATE - 1 THEN ${userStats.streakDays} + 1
                         ELSE 1 END`,
      streakLastDate: sql`CURRENT_DATE`,
      updatedAt: new Date(),
    }).where(eq(userStats.userId, userId));
    return true;
  });
}
```

One transaction, two statements, no read-modify-write race. Every completion endpoint is this function plus input validation (ids must exist in content — validated server-side).

## 3. Clerk — the boundary and the deviation

```ts
// lib/auth.ts — one of only TWO files allowed to import Clerk
import { auth, currentUser } from "@clerk/nextjs/server";
export { auth };
export async function ensureProfile(userId: string) { /* lazy-create profiles row */ }
```

| Clerk owns | We own |
|---|---|
| credentials, hashing, MFA-ready security, sessions | **authorization** — every handler derives `userId` from `auth()`; body-supplied ids are never read |

**The deviation, restated:** the original brief said "no Clerk, FOSS auth only"; the owner chose Clerk (free tier, 10k MAU) on 2026-12-31 after the conflict was surfaced. ADR-004 records it with the exit path: Better Auth (MIT) swaps in with changes confined to `lib/auth.ts` + `middleware.ts` — no feature code touches the provider. If you fork this with a strict FOSS mandate, that is your first PR.

## 4. The endpoint set

| Endpoint | Body | Behavior |
|---|---|---|
| `POST /api/progress/lesson` | `{lessonId}` | idempotent, +15 on insert |
| `POST /api/progress/quiz` | `{quizId}` | idempotent, +10 on insert |
| `POST /api/progress/math` | `{count:1..200}` | `+3n`, clamped |
| `POST /api/progress/play` | `{}` | bump `playRuns` (no XP) |
| `POST /api/progress/import` | guest snapshot | idempotent merge (Part 09) |
| `GET /api/progress/summary` | — | derived state in one call |
| `POST /api/progress/reset` | — | deletes caller's rows |
| `POST /api/certificates` | `{courseId, name}` | eligibility recomputed; 409 if incomplete |

All handlers: `auth()` → validate → act → typed JSON errors (`{error}`), rate-limited ≤30 writes/min/user (in-memory; idempotency bounds any bypass).

## 5. Deploy — the fifteen-minute path

1. **Neon:** create project → copy the **pooled** connection string.
2. **Clerk:** create application → email/password on → sign-in/up URLs `/sign-in`, `/sign-up`.
3. **Local verify:** `npm run db:migrate` → `validate && smoke` → dev server: one guest lesson, one signup merge.
4. **Vercel:** connect repo, add the same env vars, deploy. Rollback = one click; keep migrations forward-compatible with the previous app version.

Free-tier ceilings, stated plainly: Clerk 10k MAU (paid tier or the Better Auth swap), Neon cold starts after idle (content pages unaffected), Vercel Hobby non-commercial terms (Pro when needed).

## Verify your work
- [ ] `npm run db:migrate` applies to a fresh Neon branch; tables visible in the SQL editor.
- [ ] Two rapid identical lesson POSTs → `{xpAwarded:15}` then `{xpAwarded:0}`; XP matches the identity.
- [ ] Cross-user attempt: body `{userId: "someone-else"}` is ignored (the field is never read).
- [ ] Summary endpoint returns the full derived state; dashboard renders from it.
- [ ] Production deploy passes the release checklist (Part 14); rollback rehearsed once.

## Gotchas
- **Use the pooled Neon string** — direct strings + Vercel functions = connection storms.
- **Never edit an applied migration** — new forward-only file, always.
