import "server-only";

import { eq } from "drizzle-orm";
import { auth, currentUser } from "@clerk/nextjs/server";

import { db } from "@/db";
import { profiles } from "@/db/schema";

/**
 * The auth boundary — one of exactly TWO files allowed to import Clerk
 * (the other is middleware.ts). Feature code never touches the provider,
 * which is what keeps the documented Better Auth swap a two-file change.
 *
 * IRON RULE (docs 05 §2): userId comes from the verified Clerk session —
 * never from request bodies, headers, or query strings.
 */
export { auth, currentUser };

export async function requireUserId(): Promise<string | null> {
  const { userId } = await auth();
  return userId ?? null;
}

/** Lazily create the app-side profile mirror on first progress write (FR-403). */
export async function ensureProfile(userId: string): Promise<void> {
  const existing = await db.select({ id: profiles.id }).from(profiles).where(eq(profiles.id, userId));
  if (existing.length) return;
  let displayName = "";
  let email = "";
  try {
    const cu = await currentUser();
    if (cu) {
      displayName = [cu.firstName, cu.lastName].filter(Boolean).join(" ").trim();
      email = cu.primaryEmailAddress?.emailAddress ?? "";
    }
  } catch {
    // claims unavailable — profile still creatable; user can edit their name
  }
  await db
    .insert(profiles)
    .values({ id: userId, displayName: displayName || "A Curious Mind", email })
    .onConflictDoNothing();
}
