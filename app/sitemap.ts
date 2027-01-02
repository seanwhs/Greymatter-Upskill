import type { MetadataRoute } from "next";

import { COURSES } from "@/content";
import { PATHS } from "@/content/paths";

const BASE = (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(/\/$/, "");

/** Required so the route is emitted as a static file under output: export. */
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages = ["", "/courses", "/paths", "/playground", "/math", "/resources", "/about", "/review", "/search", "/arcade", "/drill", "/glossary"].map(
    (p) => ({ url: BASE + p, lastModified: new Date() }),
  );
  const pathPages = PATHS.map((p) => ({
    url: `${BASE}/paths/${p.id}`,
    lastModified: new Date(),
  }));
  const lessons = COURSES.flatMap((c) =>
    c.units.flatMap((u) =>
      u.lessons.map((l) => ({ url: `${BASE}/courses/${c.id}/${l.id}`, lastModified: new Date() })),
    ),
  );
  const coursePages = COURSES.flatMap((c) => [
    { url: `${BASE}/courses/${c.id}`, lastModified: new Date() },
    { url: `${BASE}/courses/${c.id}/capstone`, lastModified: new Date() },
  ]);
  return [...staticPages, ...pathPages, ...coursePages, ...lessons];
}
