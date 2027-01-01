// GitHub Pages (static) replacement for components/auth/clerk-provider.tsx.
// Identity passthrough — no Clerk, no server actions. Swapped by
// scripts/pages-build.mjs and restored right after the export build.
export function ClerkProvider({ children }: { children?: React.ReactNode }) {
  return children;
}
