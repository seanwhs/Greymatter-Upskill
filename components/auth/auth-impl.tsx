"use client";

/**
 * Real Clerk glue (client side). This is the ONLY client file that imports
 * @clerk/nextjs; the static GitHub Pages build swaps it for an equivalent
 * server-action-free stub (see scripts/pages-static-src/auth-impl.tsx).
 * Import auth primitives from "@/components/auth/auth-shim" in app code.
 */
import * as React from "react";
import {
  Show as ClerkShow,
  SignInButton as ClerkSignInButton,
  SignUpButton as ClerkSignUpButton,
  UserButton as ClerkUserButton,
  useAuth,
} from "@clerk/nextjs";

export type AuthState = { isSignedIn: boolean; userId: string | null };

export function useAuthState(): AuthState {
  const { isSignedIn, userId } = useAuth();
  return { isSignedIn: Boolean(isSignedIn), userId: userId ?? null };
}

export type ShowProps = { when: "signed-out" | "signed-in"; children: React.ReactNode };

export function Show({ when, children }: ShowProps) {
  return <ClerkShow when={when}>{children}</ClerkShow>;
}

export function SignInButton({ children }: { children: React.ReactNode }) {
  return <ClerkSignInButton mode="modal">{children}</ClerkSignInButton>;
}

export function SignUpButton({ children }: { children: React.ReactNode }) {
  return <ClerkSignUpButton mode="modal">{children}</ClerkSignUpButton>;
}

export function UserMenu() {
  return <ClerkUserButton />;
}
