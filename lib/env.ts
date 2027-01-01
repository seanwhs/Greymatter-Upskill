/**
 * Runtime capability flags.
 * ---------------------------------------------------------------------------
 * The app has two deploy targets:
 *   • Full stack (Vercel/Node): Clerk auth + Postgres server progress + API
 *     routes. This is the default.
 *   • Static export (GitHub Pages): guest-only. Everything (progress, streaks,
 *     certificates, math, playgrounds) runs in the browser from localStorage;
 *     no Clerk, no DB, no API routes. Set NEXT_PUBLIC_STATIC_EXPORT=1.
 *
 * `IS_STATIC` is inlined at build time (NEXT_PUBLIC_*), so unused branches are
 * dead-code eliminated and the server-only modules are never imported in the
 * static bundle.
 */
export const IS_STATIC = process.env.NEXT_PUBLIC_STATIC_EXPORT === "1";

/** Base path for GitHub Pages project sites, e.g. "/Greymatter-Upskill". */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
