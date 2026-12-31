import { NextResponse } from "next/server";

import { withAuth } from "@/lib/api";
import { addPlayRunServer } from "@/lib/progress/server";
import { LIMITS } from "@/lib/rate-limit";

/** Playground runs: badge credit only, no XP (FR-205/FR-301). */
export const POST = withAuth(LIMITS.progressWrite, async (userId) => {
  const playRuns = await addPlayRunServer(userId);
  return NextResponse.json({ xpAwarded: 0, playRuns });
});
