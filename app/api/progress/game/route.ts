import { NextResponse } from "next/server";

import { withAuth, readJson, jsonError } from "@/lib/api";
import { addGamesServer, completeDailyDrillServer } from "@/lib/progress/server";
import { LIMITS } from "@/lib/rate-limit";

/**
 * Arcade & Daily Drill grants (v2.0).
 *  { kind: "game", wins: 1..10 }  → +5 XP per win, counter-based
 *  { kind: "drill" }              → once per calendar day, server clock
 */
export const POST = withAuth(LIMITS.progressWrite, async (userId, req) => {
  const body = await readJson(req);
  const kind = body.kind;
  if (kind === "drill") {
    const xpAwarded = await completeDailyDrillServer(userId);
    return NextResponse.json({ xpAwarded });
  }
  if (kind === "game") {
    const wins = Number(body.wins);
    if (!Number.isInteger(wins) || wins < 1 || wins > 10) {
      return jsonError("wins must be an integer 1..10", 422);
    }
    const xpAwarded = await addGamesServer(userId, wins);
    return NextResponse.json({ xpAwarded });
  }
  return jsonError("kind must be 'game' or 'drill'", 422);
});
