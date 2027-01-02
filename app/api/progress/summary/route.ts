import { NextResponse } from "next/server";

import { withAuth } from "@/lib/api";
import { COURSES } from "@/content";
import { subjectProgress } from "@/lib/progress/engine";
import { serverProgressState } from "@/lib/progress/server";
import { summarize, emptySnapshot, type Snapshot } from "@/lib/progress/engine";

/** One call powering the dashboard (FR-310): full derived state + per-course %. */
export const GET = withAuth({ limit: 120, windowMs: 60_000 }, async (userId) => {
  const server = await serverProgressState(userId);
  const snapshot: Snapshot = {
    ...emptySnapshot(),
    completed: Object.fromEntries([...server.completed].map((id) => [id, { ts: "" }])),
    quizzes: Object.fromEntries([...server.quizzes].map((id) => [id, true as const])),
    math: server.mathCount,
    playRuns: server.playRuns,
    games: server.gamesCount,
    drill: { last: server.drillLast, days: server.drillDays },
    streak: { last: "", days: server.streakDays },
  };
  const perCourse = Object.fromEntries(
    COURSES.map((c) => [
      c.id,
      subjectProgress(snapshot, [
        ...c.units.flatMap((u) => u.lessons.map((l) => l.id)),
        `${c.id}-capstone`,
      ]),
    ]),
  );
  return NextResponse.json({ ...summarize(snapshot), perCourse });
});
