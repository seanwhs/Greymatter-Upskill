import {
  date,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

/**
 * Five tables, no more (docs 04 §3). Identity lives in Clerk; `profiles` is our
 * lazy-created mirror. XP is a maintained aggregate — the authoritative events
 * are the completion rows. Capstones are lesson ids ending in "-capstone".
 */

export const profiles = pgTable("profiles", {
  id: text("id").primaryKey(), // Clerk userId
  displayName: text("display_name").notNull().default(""),
  email: text("email").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const lessonCompletions = pgTable(
  "lesson_completions",
  {
    userId: text("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    lessonId: text("lesson_id").notNull(),
    completedAt: timestamp("completed_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.lessonId] })],
);

export const quizCompletions = pgTable(
  "quiz_completions",
  {
    userId: text("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    quizId: text("quiz_id").notNull(),
    completedAt: timestamp("completed_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.quizId] })],
);

export const userStats = pgTable("user_stats", {
  userId: text("user_id")
    .primaryKey()
    .references(() => profiles.id, { onDelete: "cascade" }),
  xp: integer("xp").notNull().default(0),
  mathCount: integer("math_count").notNull().default(0),
  playRuns: integer("play_runs").notNull().default(0),
  gamesCount: integer("games_count").notNull().default(0), // v2.0 arcade wins + drills
  drillDays: integer("drill_days").notNull().default(0), // v2.0 best drill streak
  drillLastDate: date("drill_last_date"), // v2.0 last drill day
  streakDays: integer("streak_days").notNull().default(0),
  streakLastDate: date("streak_last_date"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const certificates = pgTable("certificates", {
  id: uuid("id").primaryKey().defaultRandom(),
  code: text("code").notNull().unique(), // GMU-<24 url-safe chars>
  userId: text("user_id")
    .notNull()
    .references(() => profiles.id, { onDelete: "cascade" }),
  courseId: text("course_id").notNull(),
  name: text("name").notNull(), // as printed on the certificate
  issuedAt: timestamp("issued_at", { withTimezone: true }).notNull().defaultNow(),
});
