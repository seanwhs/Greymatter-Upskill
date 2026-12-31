import { NextResponse } from "next/server";

import { withAuth, readJson, jsonError } from "@/lib/api";
import { mergeSnapshotServer } from "@/lib/progress/server";
import { LIMITS } from "@/lib/rate-limit";

/** Guest snapshot merge — idempotent union/max; client XP numbers ignored (FR-404/405). */
export const POST = withAuth(LIMITS.import, async (userId, req) => {
  const body = await readJson(req);
  const raw = body.progress ?? body; // v1 envelope or bare snapshot
  if (!raw || typeof raw !== "object") return jsonError("snapshot required", 422);
  const report = await mergeSnapshotServer(userId, raw);
  return NextResponse.json({ ok: true, report });
});
