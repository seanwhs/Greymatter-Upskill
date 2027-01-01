# Data Architecture Guide — Greymatter Upskill v1.0
**Doc ID:** GMU-DATA-001 · **Status:** Approved (2026-12-31) · **Schema:** `db/schema.ts` (Drizzle) · **DB:** Neon Postgres (free tier)

---

## 1. Storage principles

| Realm | Store | Why |
|---|---|---|
| Content (courses, lessons, quizzes, glossaries) | Compiled TypeScript modules | Versioned in git, type-checked, zero DB reads, instant deploys. A CMS would add a service for no authoring benefit at this scale. |
| Progress (completions, counters, streak) | Postgres (signed-in) / `localStorage` (guest) | The only data that must survive sessions. Rows are append-mostly; idempotency lives in constraints. |
| Identity | Clerk Cloud (SaaS) | Owner-approved deviation. We mirror only display name + email into `profiles`. |
| Certificates | Postgres rows (code, course, date) + client-rendered PNG | The row is the truth; the image is a rendering of it. |

**Design rule:** *XP is derived, not stored as an independent truth.* Stored rows are the events; `user_stats.xp` is a maintained aggregate kept consistent by the same transactions that insert events. Any summary can be recomputed from rows; `npm run smoke` verifies the invariant.

## 2. Entity-relationship diagram

```mermaid
erDiagram
    PROFILES ||--o{ LESSON_COMPLETIONS : "userId"
    PROFILES ||--o{ QUIZ_COMPLETIONS : "userId"
    PROFILES ||--|| USER_STATS : "userId"
    PROFILES ||--o{ CERTIFICATES : "userId"

    PROFILES {
        text id PK "Clerk userId"
        text display_name
        text email
        timestamp created_at
        timestamp updated_at
    }
    LESSON_COMPLETIONS {
        text user_id PK "Clerk userId"
        text lesson_id PK "globally unique, prefixed"
        timestamp completed_at
    }
    QUIZ_COMPLETIONS {
        text user_id PK
        text quiz_id PK
        timestamp completed_at
    }
    USER_STATS {
        text user_id PK
        integer math_count
        integer play_runs
        integer xp "derived aggregate"
        integer streak_days
        date streak_last_date
        timestamp updated_at
    }
    CERTIFICATES {
        uuid id PK
        text code UK "URL-safe verification token"
        text user_id
        text course_id
        text name "as printed"
        timestamp issued_at
    }
```

`PROFILES` is **1:1 with Clerk users but owned by us** — Clerk keeps identity truth; this row is our app-facing mirror (display name, email copy) created lazily on first progress write.

## 3. Table specifications

### 3.1 `profiles`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | text | PK | Clerk userId (`user_…`) |
| display_name | text | NOT NULL, default `''` | certificate name; editable |
| email | text | NOT NULL default `''` | copied from verified session claims |
| created_at / updated_at | timestamptz | NOT NULL, server default now() | updated on profile writes |

### 3.2 `lesson_completions`
| Column | Type | Constraints |
|---|---|---|
| user_id | text | PK part 1, FK → profiles.id ON DELETE CASCADE |
| lesson_id | text | PK part 2 (must exist in content — enforced app-side pre-insert) |
| completed_at | timestamptz | NOT NULL, server now() |

### 3.3 `quiz_completions`
Same shape as 3.2 with `quiz_id` (prefixed `<lessonId>:quiz`).

### 3.4 `user_stats`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| user_id | text | PK, FK → profiles.id CASCADE | |
| xp | integer | NOT NULL default 0 | aggregate: 15·lessons + 10·quizzes + 3·math + 25·capstones |
| math_count | integer | NOT NULL default 0 | total correct math answers |
| play_runs | integer | NOT NULL default 0 | playground runs (badge credit only) |
| streak_days | integer | NOT NULL default 0 | |
| streak_last_date | date | NULL | ISO date of last progress-writing day |
| updated_at | timestamptz | NOT NULL | |

Capstone completions: stored in `lesson_completions` (capstone is a special lesson id `<courseId>-capstone`) — no separate table, matching the legacy engine's single `completed{}` map.

### 3.5 `certificates`
| Column | Type | Constraints |
|---|---|---|
| id | uuid | PK, default gen_random_uuid() |
| code | text | UNIQUE, NOT NULL — `GMU-` + 24-char URL-safe token |
| user_id | text | FK → profiles.id CASCADE |
| course_id | text | NOT NULL |
| name | text | NOT NULL — as printed on the certificate |
| issued_at | timestamptz | NOT NULL, server now() |

## 4. Indexing strategy

| Index | Type | Serves |
|---|---|---|
| PKs `(user_id, lesson_id)` / `(user_id, quiz_id)` | b-tree composite | every hot query: idempotent insert probe, per-user completion sets, merge reads |
| `certificates.code` UNIQUE | b-tree | public verification lookup |
| `certificates(user_id)` | b-tree | dashboard certificate list |
| `lesson_completions(lesson_id)` | b-tree, **optional** | only if future admin queries ask "who completed X" — skipped in v1 (YAGNI) |

Rationale: at classroom scale (≤10k users × 255 lessons) the composite PKs make every query an index probe; secondary indexes would add write cost for queries nobody runs yet. Deliberate minimalism — add indexes when real access patterns demand them.

## 5. The two hot transactions

**First lesson completion (the XP award):**
```sql
BEGIN;
INSERT INTO lesson_completions (user_id, lesson_id, completed_at)
VALUES ($1, $2, now())
ON CONFLICT (user_id, lesson_id) DO NOTHING
RETURNING lesson_id;                    -- row present ⇒ first completion
-- if RETURNING has a row:
UPDATE user_stats
   SET xp = xp + 15,
       streak_days = CASE WHEN streak_last_date = CURRENT_DATE THEN streak_days
                          WHEN streak_last_date = CURRENT_DATE - 1 THEN streak_days + 1
                          ELSE 1 END,
       streak_last_date = CURRENT_DATE,
       updated_at = now()
 WHERE user_id = $1;
COMMIT;
```
**Guest merge:** one transaction — read server rows; `INSERT … ON CONFLICT DO NOTHING RETURNING` per missing completion (each RETURNING row adds its XP in the same statement batch); `UPDATE user_stats SET math_count = GREATEST(math_count, $n), play_runs = GREATEST(play_runs, $m)`; recompute `xp` from the union. Idempotent by construction.

**Invariant checked by `npm run smoke`:** for any profile,
`xp == 15·|lessons| + 10·|quizzes| + 3·math_count + 25·|capstones|`.

## 6. Guest ↔ server merge policy (field by field)

| Field | Policy | Rationale |
|---|---|---|
| completed lesson ids | union; each *new* insert awards +15/+25 | progress never regresses |
| completed quiz ids | union; each *new* insert awards +10 | same |
| math_count | max(local, server) | both stores count correct answers |
| play_runs | max(local, server) | monotonic counter |
| xp | recomputed from merged rows (client value ignored) | server-derived truth |
| streak_days / last | server logic with max(days) | server clock authoritative |
| certificates | server-only; merge never fakes eligibility | certificate is a verified artifact |

## 7. Guest localStorage envelope
```jsonc
{
  "app": "greymatter-upskill",
  "v": 1,
  "progress": {
    "xp": 140,
    "completed": { "py-101": { "ts": "2026-12-31T09:15:00Z" } },
    "quizzes":   { "py-101:quiz": true },
    "math": 0,
    "play_runs": 1,
    "streak": { "last": "2026-12-31", "days": 2 }
  }
}
```
Import tolerates the legacy Streamlit format (`{"app":"greymatter-upskill","progress":{…}}` without `v`) and rejects anything else with a readable error. Corrupt JSON → validation error, never a silent reset.

## 8. Migrations, retention, backup
- **Migrations:** Drizzle-kit, forward-only files in `db/migrations/`; destructive changes require a new explicit step; no auto-sync in production.
- **Retention:** progress rows live as long as the account exists; certificate rows are never deleted (verification integrity); account deletion (via Clerk) cascades app rows by FK.
- **Backup:** Neon point-in-time restore on free tier for the database; content realm is git. A nightly `pg_dump`-style export is documented in 07-Admin Guide §6 for paranoid operators.
- **Volume estimate (free-tier sanity):** 1,000 learners × 255 lessons ≈ 255k completion rows (~15 MB) — trivially inside Neon free limits.
