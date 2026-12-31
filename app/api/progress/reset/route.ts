import { NextResponse } from "next/server";

import { withAuth } from "@/lib/api";
import { resetProgressServer } from "@/lib/progress/server";
import { LIMITS } from "@/lib/rate-limit";

export const POST = withAuth(LIMITS.progressWrite, async (userId) => {
  await resetProgressServer(userId);
  return NextResponse.json({ ok: true });
});
