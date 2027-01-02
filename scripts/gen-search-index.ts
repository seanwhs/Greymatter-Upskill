/**
 * Generates public/gm-index.json — the ⌘K palette's lazily-fetched index.
 * Run via `npm run index`; ~25 KB, fetched on first palette open so no course
 * content ever ships in the client bundle.
 */
import { mkdirSync, writeFileSync } from "node:fs";

import { COURSES } from "../content";
import { PATHS } from "../content/paths";

const payload = {
  courses: COURSES.map((c) => ({ id: c.id, title: c.title, icon: c.icon, tagline: c.tagline })),
  lessons: COURSES.flatMap((c) =>
    c.units.flatMap((u) =>
      u.lessons.map((l) => ({ id: l.id, title: l.title, courseId: c.id, courseTitle: c.title })),
    ),
  ),
  paths: PATHS.map((p) => ({ id: p.id, title: p.title })),
};

mkdirSync("public", { recursive: true });
writeFileSync("public/gm-index.json", JSON.stringify(payload));
console.log(`✓ public/gm-index.json — ${payload.courses.length} courses, ${payload.lessons.length} lessons`);
