import { ClerkProvider } from "@/components/auth/clerk-provider";
import { ProgressProvider } from "@/components/progress/progress-provider";
import { IS_STATIC } from "@/lib/env";

/**
 * Root providers.
 *   • Full-stack build → genuine ClerkProvider (sessions) + ProgressProvider.
 *   • Static (GitHub Pages) build → ClerkProvider resolves to an identity stub
 *     (the build swaps clerk-provider.tsx), and IS_STATIC renders
 *     ProgressProvider alone. Either way the tree is Clerk-free at runtime.
 */
export function AppProviders({ children }: { children: React.ReactNode }) {
  if (IS_STATIC) {
    return <ProgressProvider>{children}</ProgressProvider>;
  }
  return (
    <ClerkProvider>
      <ProgressProvider>{children}</ProgressProvider>
    </ClerkProvider>
  );
}
