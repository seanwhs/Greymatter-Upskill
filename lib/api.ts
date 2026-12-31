import "server-only";

import { NextResponse } from "next/server";

import { requireUserId } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";

export type Handler = (userId: string, req: Request) => Promise<NextResponse>;

/**
 * Shared route-handler wrapper: Clerk session → rate limit → handler.
 * IRON RULE: userId comes from the verified session; body fields are never
 * consulted for identity. Errors are typed JSON, never stack traces (docs 03 §7).
 */
export function withAuth(limits: { limit: number; windowMs: number }, handler: Handler) {
  return async (req: Request): Promise<NextResponse> => {
    const userId = await requireUserId();
    if (!userId) return jsonError("unauthenticated", 401);
    if (!rateLimit(userId + ":" + new URL(req.url).pathname, limits.limit, limits.windowMs)) {
      return jsonError("slow down", 429);
    }
    try {
      return await handler(userId, req);
    } catch (e) {
      console.error("[api]", e);
      return jsonError("internal error", 500);
    }
  };
}

export function jsonError(error: string, status: number): NextResponse {
  return NextResponse.json({ error }, { status });
}

export async function readJson(req: Request): Promise<Record<string, unknown>> {
  try {
    const body = (await req.json()) as unknown;
    return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export function str(v: unknown, maxLen = 96): string | null {
  return typeof v === "string" && v.length > 0 && v.length <= maxLen ? v : null;
}
