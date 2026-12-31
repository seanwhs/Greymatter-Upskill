import { NextResponse } from "next/server";

import { withAuth, readJson, str, jsonError } from "@/lib/api";
import { quizExists } from "@/lib/content/schema";
import { completeQuizServer } from "@/lib/progress/server";
import { LIMITS } from "@/lib/rate-limit";

export const POST = withAuth(LIMITS.progressWrite, async (userId, req) => {
  const body = await readJson(req);
  const quizId = str(body.quizId);
  if (!quizId) return jsonError("quizId required", 422);
  if (!quizExists(quizId)) return jsonError("unknown quiz", 404);
  const xpAwarded = await completeQuizServer(userId, quizId);
  return NextResponse.json({ xpAwarded });
});
