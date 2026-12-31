import { NextResponse } from "next/server";

import { withAuth, readJson, jsonError } from "@/lib/api";
import { addMathServer } from "@/lib/progress/server";
import { LIMITS } from "@/lib/rate-limit";

export const POST = withAuth(LIMITS.progressWrite, async (userId, req) => {
  const body = await readJson(req);
  const n = Number(body.count);
  if (!Number.isInteger(n) || n < 1 || n > 200) return jsonError("count must be 1..200", 422);
  const xpAwarded = await addMathServer(userId, n);
  return NextResponse.json({ xpAwarded, count: n });
});
