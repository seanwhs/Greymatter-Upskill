/**
 * npm run build:pages — static export for GitHub Pages.
 *
 * The App Router can't export while server-only features are in the graph
 * (Clerk middleware, POST API handlers, the DB-backed certificate viewer). So
 * this script, without touching the repo afterwards:
 *   1. stashes every server-only route under .pages-stash/,
 *   2. swaps the two Clerk glue modules for Clerk-free stubs (scripts/pages-static-src),
 *   3. runs `next build` with NEXT_OUTPUT=export + NEXT_PUBLIC_STATIC_EXPORT=1,
 *   4. restores every file (always, even if the build fails),
 *   5. stamps the static bits Pages needs (.nojekyll, presence checks).
 *
 * Optional env: NEXT_PUBLIC_BASE_PATH (e.g. /repo-name for project Pages),
 * NEXT_PUBLIC_APP_URL (canonical URL for metadata/sitemap).
 * Output lands in ./out — point the Pages action at it.
 */
import { execSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

// Files removed during the export build (they can't be statically exported).
const STASH = [
  "middleware.ts",
  "app/api",
  "app/sign-in",
  "app/sign-up",
  "app/certificates",
  "app/courses/[courseId]/opengraph-image.tsx",
];

// Files REPLACED during the export build (target -> stub source).
const SWAP = [
  ["components/auth/auth-impl.tsx", "scripts/pages-static-src/auth-impl.tsx"],
  ["components/auth/clerk-provider.tsx", "scripts/pages-static-src/clerk-provider.tsx"],
];

const STASH_DIR = ".pages-stash";

function move(from, to) {
  if (!existsSync(from)) return false;
  mkdirSync(dirname(to), { recursive: true });
  renameSync(from, to);
  return true;
}

const moved = [];
const swapped = [];
try {
  rmSync(STASH_DIR, { recursive: true, force: true });
  for (const f of STASH) {
    const target = join(STASH_DIR, f);
    if (move(f, target)) moved.push([f, target]);
    else console.log(`· skip ${f} (not present)`);
  }
  for (const [target, stub] of SWAP) {
    const backup = join(STASH_DIR, "swap", target);
    if (move(target, backup)) swapped.push([target, backup, stub]);
  }
  for (const [target, , stub] of swapped) {
    copyFileSync(stub, target);
    console.log(`⤳ Clerk glue stubbed for export: ${target}`);
  }

  console.log("▶ next build (output: export)");
  execSync("next build", {
    stdio: "inherit",
    env: {
      ...process.env,
      NEXT_OUTPUT: "export",
      NEXT_PUBLIC_STATIC_EXPORT: "1",
      NODE_ENV: "production",
    },
  });
} finally {
  // Undo swaps, then undo stash moves — order reversed.
  for (const [target, backup] of swapped) {
    if (existsSync(target)) rmSync(target, { force: true });
    move(backup, target);
  }
  for (const [from, stashed] of moved.reverse()) move(stashed, from);
  console.log("↩ server-only + Clerk-glue files restored");
  rmSync(STASH_DIR, { recursive: true, force: true });
}

// Pages niceties
mkdirSync("out", { recursive: true });
writeFileSync(join("out", ".nojekyll"), ""); // Pages must not run Jekyll over _next assets
if (!existsSync(join("out", "index.html"))) {
  console.error("✗ out/index.html missing — export did not produce a site");
  process.exit(1);
}
if (!existsSync(join("out", "404.html"))) console.warn("⚠ no 404.html in out/ — custom not-found missing");
const count = ["paths", "courses", "math", "playground"].filter((d) => existsSync(join("out", d))).length;
console.log(`✓ static site ready in ./out — key sections present: ${count}/4 (upload folder contents to GitHub Pages)`);
