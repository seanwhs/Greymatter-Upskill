# Part 04 — The App Router Shell
**Series:** Building Greymatter Upskill · [← Prev](03-the-content-contract-and-the-converter.md) · [Next →](05-the-design-system.md) · **Build:** ~45 min

## What you'll build
Every route in the platform, with the correct rendering strategy for each — and the guardrails that keep the server/client boundary honest.

## 1. The route map

| Route | Type | Notes |
|---|---|---|
| `/` | RSC | Landing + course grid |
| `/courses` · `/courses/[courseId]` | RSC | Catalog; course detail |
| `/courses/[courseId]/[lessonId]` | RSC + islands | Lesson body, quiz, code handoff |
| `/courses/[courseId]/capstone` | RSC + client | Brief + checklist (+25 XP) |
| `/dashboard` | Client + API | Progress, badges, certificates |
| `/paths` · `/resources` · `/about` | RSC | Curated orderings; glossaries; ethos |
| `/playground` · `/math` | Client | Playground hub; math engine |
| `/certificates/[code]` | RSC + DB | Public verification |
| `/sign-in` · `/sign-up` | Client | Clerk prebuilt |

## 2. Static generation — content pages owe nobody a server render

```ts
// app/(site)/courses/[courseId]/[lessonId]/page.tsx
import { COURSES } from "@/content";

export async function generateStaticParams() {
  return COURSES.flatMap((c) =>
    c.units.flatMap((u) => u.lessons.map((l) => ({ courseId: c.id, lessonId: l.id })))
  );  // 151 lesson routes, prerendered
}
```

The build log should list all 151 lesson paths as `●` (static). If any lesson route shows `ƒ` (server-rendered on demand), a database or dynamic API leaked into the content path — find it and remove it.

## 3. The RSC/client rule

Start every file as a Server Component; add `"use client"` only when the file needs state, effects, or browser APIs. The quiz engine needs state; the lesson body does not. Audit rule (Part 05's Workbook lab L5): every `"use client"` gets a one-sentence justification.

## 4. Middleware: small on purpose

```ts
// middleware.ts — the ONLY other Clerk import (besides lib/auth.ts)
import { clerkMiddleware } from "@clerk/nextjs/server";
export default clerkMiddleware();
export const config = { matcher: ["/((?!.*\\..*|_next).*)"] };
```

No redirects, no experiments, no "quick" logic here — middleware taxes every request. Authorization happens inside route handlers where it is typed, tested, and logged.

## 5. server-only guards

```ts
// db/index.ts
import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
// Neon POOLED connection string — not the direct one
const client = postgres(process.env.DATABASE_URL!, { max: 1 });
export const db = drizzle(client);
```

Try importing `db` from a client component: the build must fail. That failure is the guardrail working.

## 6. Layout and metadata

One root layout: header (course links + the progress ring placeholder), footer (FOSS story), dark-first theme. Layouts never fetch content data. Each course page exports `generateMetadata` from the module's title/description — free SEO for 151 lesson pages.

## Verify your work
- [ ] All routes exist and render (placeholder copy is fine).
- [ ] Build log shows 102 static lesson routes (`●`).
- [ ] `grep -r "use client" app/(site)/courses` returns only island files.
- [ ] A deliberate `db` import from a client component fails the build; undo it.
- [ ] `middleware.ts` contains exactly one statement plus the config export.

## Gotchas
- **Route groups:** put public pages in `(site)` so they share a layout without affecting `/api` or auth routes.
- **generateStaticParams + dynamic params:** leave `dynamicParams` at its default so a stray id 404s cleanly instead of rendering on demand.
