import { NextResponse } from "next/server";

import { withAuth, readJson, str, jsonError } from "@/lib/api";
import { lessonExists } from "@/lib/content/schema";
import { completeLessonServer } from "@/lib/progress/server";
import { LIMITS } from "@/lib/rate-limit";

export const POST = withAuth(LIMITS.progressWrite, async (userId, req) => {
  const body = await readJson(req);
  const lessonId = str(body.lessonId);
  if (!lessonId) return jsonError("lessonId required", 422);
  if (!lessonExists(lessonId)) return jsonError("unknown lesson", 404);
  const xpAwarded = await completeLessonServer(userId, lessonId);
  return NextResponse.json({ xpAwarded });
});
