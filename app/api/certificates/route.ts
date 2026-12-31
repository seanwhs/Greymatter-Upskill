import { randomBytes } from "node:crypto";

import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";

import { db } from "@/db";
import { certificates } from "@/db/schema";
import { withAuth, readJson, str, jsonError } from "@/lib/api";
import { courseById, courseLessonIds } from "@/lib/content/schema";
import { profileName } from "@/lib/progress/server";
import { serverProgressState } from "@/lib/progress/server";
import { LIMITS } from "@/lib/rate-limit";

/** List the caller's certificates (dashboard). */
export const GET = withAuth({ limit: 60, windowMs: 60_000 }, async (userId) => {
  const rows = await db
    .select({
      code: certificates.code,
      courseId: certificates.courseId,
      name: certificates.name,
      issuedAt: certificates.issuedAt,
    })
    .from(certificates)
    .where(eq(certificates.userId, userId));
  return NextResponse.json({ certificates: rows });
});

/**
 * Certificate issue — the server recomputes eligibility from completion rows,
 * ALWAYS (FR-501). The client can never claim a course complete.
 */
export const POST = withAuth(LIMITS.certificates, async (userId, req) => {
  const body = await readJson(req);
  const courseId = str(body.courseId);
  if (!courseId || !courseById(courseId)) return jsonError("unknown course", 404);
  const name = (str(body.name, 80) ?? (await profileName(userId))).trim() || "A Curious Mind";

  const server = await serverProgressState(userId);
  const required = courseLessonIds(courseId);
  const eligible = required.every((id) => server.completed.has(id));
  if (!eligible) return jsonError("course not complete", 409);

  // one certificate per course per user
  const existing = await db
    .select({ code: certificates.code })
    .from(certificates)
    .where(and(eq(certificates.userId, userId), eq(certificates.courseId, courseId)));
  if (existing.length) {
    return NextResponse.json({ code: existing[0].code, course: courseId, name, reissued: true });
  }

  const code = "GMU-" + randomBytes(18).toString("base64url");
  await db.insert(certificates).values({ code, userId, courseId, name });
  return NextResponse.json({ code, course: courseId, name });
});
