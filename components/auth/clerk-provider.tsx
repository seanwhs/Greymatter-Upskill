// Real Clerk server provider. The static GitHub Pages build swaps this file
// for a passthrough stub (scripts/pages-static-src/clerk-provider.tsx), so no
// Clerk server action ever enters the export bundle. Import from here, never
// directly from @clerk/nextjs in the React tree.
export { ClerkProvider } from "@clerk/nextjs";
