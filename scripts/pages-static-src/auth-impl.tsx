"use client";

/**
 * GitHub Pages (static) replacement for components/auth/auth-impl.tsx.
 * No @clerk imports — zero server actions; every surface reports a guest.
 * Swapped in by scripts/pages-build.mjs during the export build and restored
 * immediately after.
 */
import * as React from "react";

export type AuthState = { isSignedIn: boolean; userId: string | null };

export function useAuthState(): AuthState {
  return { isSignedIn: false, userId: null };
}

export function Show({ when, children }: { when: "signed-out" | "signed-in"; children?: React.ReactNode }) {
  return when === "signed-out" ? <>{children}</> : null;
}

export function SignInButton({ children }: { children?: React.ReactNode }) {
  return <>{children}</>;
}

export function SignUpButton({ children }: { children?: React.ReactNode }) {
  return <>{children}</>;
}

export function UserMenu() {
  return null;
}
