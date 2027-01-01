import type { NextConfig } from "next";

/**
 * Static-export mode (GitHub Pages) is switched on by NEXT_OUTPUT=export, set by
 * scripts/pages-build.mjs. In that mode we emit a fully static site (trailing
 * slashes, optional basePath/assetPrefix, unoptimised images). scripts/pages-
 * build.mjs additionally swaps the Clerk glue for server-action-free stubs —
 * see scripts/pages-static-src — so `output: export` never sees Clerk.
 * Normal (Vercel/Node) builds are completely unaffected.
 */
const isExport = process.env.NEXT_OUTPUT === "export";
const base = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  ...(isExport
    ? {
        output: "export" as const,
        trailingSlash: true,
        basePath: base,
        assetPrefix: base || undefined,
        images: { unoptimized: true },
      }
    : {}),
};

export default nextConfig;
