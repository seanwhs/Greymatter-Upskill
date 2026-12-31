-- Greymatter Upskill — initial schema (docs 04 §3)
-- Applied by: npm run db:migrate (scripts/migrate.ts) — forward-only, idempotent.
-- Five tables, no more. Identity lives in Clerk; profiles is our lazy mirror.

CREATE TABLE IF NOT EXISTS profiles (
  id            text PRIMARY KEY,              -- Clerk userId
  display_name  text NOT NULL DEFAULT '',
  email         text NOT NULL DEFAULT '',
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS lesson_completions (
  user_id       text NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  lesson_id     text NOT NULL,                 -- capstones: '<courseId>-capstone'
  completed_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, lesson_id)
);

CREATE TABLE IF NOT EXISTS quiz_completions (
  user_id       text NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  quiz_id       text NOT NULL,                 -- '<lessonId>:quiz'
  completed_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, quiz_id)
);

CREATE TABLE IF NOT EXISTS user_stats (
  user_id          text PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  xp               integer NOT NULL DEFAULT 0,  -- maintained aggregate (docs 04 §1)
  math_count       integer NOT NULL DEFAULT 0,
  play_runs        integer NOT NULL DEFAULT 0,
  streak_days      integer NOT NULL DEFAULT 0,
  streak_last_date date,
  updated_at       timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS certificates (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code       text NOT NULL UNIQUE,             -- the verification index
  user_id    text NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  course_id  text NOT NULL,
  name       text NOT NULL,
  issued_at  timestamptz NOT NULL DEFAULT now()
);
