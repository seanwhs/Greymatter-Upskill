import "server-only";

import { eq, sql } from "drizzle-orm";

import { db } from "@/db";
import { lessonCompletions, profiles, quizCompletions, userStats } from "@/db/schema";
import { ensureProfile } from "@/lib/auth";
import {
  XP,
  emptySnapshot,
  normalizeSnapshot,
  summarize,
  type Snapshot,
  type Summary,
} from "./engine";
import { planMerge, type MergePlan, type ServerProgressState } from "./merge";
import { isCapstone } from "@/lib/content/schema";

/** Read the caller's server-side state (docs 04 §3 shapes). */
export async function serverProgressState(userId: string): Promise<ServerProgressState> {
  const [lessons, quizzes, stats] = await Promise.all([
    db.select({ lessonId: lessonCompletions.lessonId }).from(lessonCompletions).where(eq(lessonCompletions.userId, userId)),
    db.select({ quizId: quizCompletions.quizId }).from(quizCompletions).where(eq(quizCompletions.userId, userId)),
    db.select().from(userStats).where(eq(userStats.userId, userId)),
  ]);
  const s = stats[0];
  return {
    completed: new Set(lessons.map((r) => r.lessonId)),
    quizzes: new Set(quizzes.map((r) => r.quizId)),
    mathCount: s?.mathCount ?? 0,
    playRuns: s?.playRuns ?? 0,
    gamesCount: s?.gamesCount ?? 0,
    drillDays: s?.drillDays ?? 0,
    drillLast: s?.drillLastDate ?? "",
    streakDays: s?.streakDays ?? 0,
  };
}

/**
 * Idempotent grant: INSERT … ON CONFLICT DO NOTHING RETURNING — XP increments
 * ONLY when the row was actually inserted, in the same transaction (docs 04 §5).
 * The streak update uses the server clock.
 */
async function grantCompletion(
  userId: string,
  kind: "lesson" | "quiz",
  id: string,
  xp: number,
): Promise<boolean> {
  await ensureProfile(userId);
  return db.transaction(async (tx) => {
    const inserted =
      kind === "lesson"
        ? await tx
            .insert(lessonCompletions)
            .values({ userId, lessonId: id })
            .onConflictDoNothing()
            .returning({ lessonId: lessonCompletions.lessonId })
        : await tx
            .insert(quizCompletions)
            .values({ userId, quizId: id })
            .onConflictDoNothing()
            .returning({ quizId: quizCompletions.quizId });
    if (inserted.length === 0) return false;

    await tx
      .insert(userStats)
      .values({ userId, xp })
      .onConflictDoUpdate({
        target: userStats.userId,
        set: {
          xp: sql`${userStats.xp} + ${xp}`,
          streakDays: sql`CASE WHEN ${userStats.streakLastDate} = CURRENT_DATE THEN ${userStats.streakDays}
                            WHEN ${userStats.streakLastDate} = CURRENT_DATE - 1 THEN ${userStats.streakDays} + 1
                            ELSE 1 END`,
          streakLastDate: sql`CURRENT_DATE`,
          updatedAt: new Date(),
        },
      });
    return true;
  });
}

export async function completeLessonServer(userId: string, lessonId: string): Promise<number> {
  const xp = isCapstone(lessonId) ? XP.capstone : XP.lesson;
  const awarded = await grantCompletion(userId, "lesson", lessonId, xp);
  return awarded ? xp : 0;
}

export async function completeQuizServer(userId: string, quizId: string): Promise<number> {
  const awarded = await grantCompletion(userId, "quiz", quizId, XP.quiz);
  return awarded ? XP.quiz : 0;
}

export async function addMathServer(userId: string, n: number): Promise<number> {
  await ensureProfile(userId);
  await db
    .insert(userStats)
    .values({ userId, xp: XP.math * n, mathCount: n })
    .onConflictDoUpdate({
      target: userStats.userId,
      set: {
        xp: sql`${userStats.xp} + ${XP.math * n}`,
        mathCount: sql`${userStats.mathCount} + ${n}`,
        updatedAt: new Date(),
      },
    });
  return XP.math * n;
}

export async function addPlayRunServer(userId: string): Promise<number> {
  await ensureProfile(userId);
  await db
    .insert(userStats)
    .values({ userId, playRuns: 1 })
    .onConflictDoUpdate({
      target: userStats.userId,
      set: { playRuns: sql`${userStats.playRuns} + 1`, updatedAt: new Date() },
    });
  const [row] = await db
    .select({ playRuns: userStats.playRuns })
    .from(userStats)
    .where(eq(userStats.userId, userId));
  return row?.playRuns ?? 0;
}

/** Arcade wins: +5 XP each, clamped per request; counter-based like math. */
export async function addGamesServer(userId: string, wins: number): Promise<number> {
  await ensureProfile(userId);
  await db
    .insert(userStats)
    .values({ userId, xp: XP.game * wins, gamesCount: wins })
    .onConflictDoUpdate({
      target: userStats.userId,
      set: {
        xp: sql`${userStats.xp} + ${XP.game * wins}`,
        gamesCount: sql`${userStats.gamesCount} + ${wins}`,
        updatedAt: new Date(),
      },
    });
  return XP.game * wins;
}

/**
 * The Daily Drill: server-clock authoritative, once per calendar day.
 * Returns 0 when the drill was already done today (idempotent), else 5.
 */
export async function completeDailyDrillServer(userId: string): Promise<number> {
  await ensureProfile(userId);
  return db.transaction(async (tx) => {
    const [row] = await tx
      .select({ drillLast: userStats.drillLastDate, drillDays: userStats.drillDays })
      .from(userStats)
      .where(eq(userStats.userId, userId))
      .for("update");
    if (row?.drillLast && String(row.drillLast) === todayISODate()) return 0;
    const days =
      row?.drillLast && String(row.drillLast) === yesterdayISODate() ? (row?.drillDays ?? 0) + 1 : 1;
    await tx
      .insert(userStats)
      .values({
        userId,
        xp: XP.game,
        gamesCount: 1,
        drillDays: days,
        drillLastDate: todayISODate(),
      })
      .onConflictDoUpdate({
        target: userStats.userId,
        set: {
          xp: sql`${userStats.xp} + ${XP.game}`,
          gamesCount: sql`${userStats.gamesCount} + 1`,
          drillDays: days,
          drillLastDate: todayISODate(),
          updatedAt: new Date(),
        },
      });
    return XP.game;
  });
}

/** ISO yyyy-mm-dd on the server's clock (UTC date — consistent with `date` columns). */
function todayISODate(): string {
  return new Date().toISOString().slice(0, 10);
}
function yesterdayISODate(): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

/** Guest snapshot merge — applies planMerge in one transaction; idempotent. */
export async function mergeSnapshotServer(userId: string, rawGuest: unknown): Promise<MergePlan["report"]> {
  const guest = normalizeSnapshot(rawGuest);
  const server = await serverProgressState(userId);
  const plan = planMerge(server, guest);

  await ensureProfile(userId);
  await db.transaction(async (tx) => {
    const lessonXp = (id: string) => (isCapstone(id) ? XP.capstone : XP.lesson);
    let xpDelta =
      plan.lessonsToInsert.reduce((n, id) => n + lessonXp(id), 0) +
      plan.quizzesToInsert.length * XP.quiz;

    if (plan.lessonsToInsert.length) {
      await tx
        .insert(lessonCompletions)
        .values(plan.lessonsToInsert.map((lessonId) => ({ userId, lessonId })))
        .onConflictDoNothing();
    }
    if (plan.quizzesToInsert.length) {
      await tx
        .insert(quizCompletions)
        .values(plan.quizzesToInsert.map((quizId) => ({ userId, quizId })))
        .onConflictDoNothing();
    }

    xpDelta += XP.math * plan.mathDelta; // math counter merge also carries XP parity
    xpDelta += XP.game * plan.gamesDelta; // same parity for arcade wins
    const drillMoved =
      plan.mergedDrillDays !== server.drillDays || plan.mergedDrillLast !== server.drillLast;
    if (xpDelta !== 0 || plan.mergedStreakDays !== server.streakDays || drillMoved) {
      await tx
        .insert(userStats)
        .values({
          userId,
          xp: xpDelta,
          mathCount: plan.mathDelta,
          playRuns: plan.playDelta,
          gamesCount: plan.gamesDelta,
          drillDays: plan.mergedDrillDays,
          drillLastDate: plan.mergedDrillLast || null,
          streakDays: plan.mergedStreakDays,
        })
        .onConflictDoUpdate({
          target: userStats.userId,
          set: {
            xp: sql`${userStats.xp} + ${xpDelta}`,
            mathCount: sql`GREATEST(${userStats.mathCount}, ${server.mathCount} + ${plan.mathDelta})`,
            playRuns: sql`GREATEST(${userStats.playRuns}, ${server.playRuns} + ${plan.playDelta})`,
            gamesCount: sql`GREATEST(${userStats.gamesCount}, ${server.gamesCount} + ${plan.gamesDelta})`,
            drillDays: sql`GREATEST(${userStats.drillDays}, ${plan.mergedDrillDays})`,
            // '' means "never drilled" — keep the existing column rather than
            // casting an empty string to a date
            drillLastDate: sql`CASE WHEN ${plan.mergedDrillLast} = '' THEN ${userStats.drillLastDate}
                                 ELSE GREATEST(COALESCE(${userStats.drillLastDate}, ''), ${plan.mergedDrillLast}) END`,
            streakDays: sql`GREATEST(${userStats.streakDays}, ${plan.mergedStreakDays})`,
            updatedAt: new Date(),
          },
        });
    }
  });

  return plan.report;
}

export async function resetProgressServer(userId: string): Promise<void> {
  await db.delete(lessonCompletions).where(eq(lessonCompletions.userId, userId));
  await db.delete(quizCompletions).where(eq(quizCompletions.userId, userId));
  await db.delete(userStats).where(eq(userStats.userId, userId));
}

/** One call powering the dashboard (FR-310): derived state + per-course %. */
export async function summaryFor(userId: string, courseProgress: (s: Snapshot) => Record<string, number>): Promise<Summary & { perCourse: Record<string, number> }> {
  const server = await serverProgressState(userId);
  const snapshot: Snapshot = {
    ...emptySnapshot(),
    completed: Object.fromEntries([...server.completed].map((id) => [id, { ts: "" }])),
    quizzes: Object.fromEntries([...server.quizzes].map((id) => [id, true as const])),
    math: server.mathCount,
    playRuns: server.playRuns,
    streak: { last: "", days: server.streakDays },
  };
  return { ...summarize(snapshot), perCourse: courseProgress(snapshot) };
}

export async function profileName(userId: string): Promise<string> {
  const [row] = await db.select({ displayName: profiles.displayName }).from(profiles).where(eq(profiles.id, userId));
  return row?.displayName || "A Curious Mind";
}

export async function updateProfileName(userId: string, name: string): Promise<void> {
  await ensureProfile(userId);
  await db
    .update(profiles)
    .set({ displayName: name.slice(0, 80) || "A Curious Mind", updatedAt: new Date() })
    .where(eq(profiles.id, userId));
}
