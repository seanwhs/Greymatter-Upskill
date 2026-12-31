import type { MetadataRoute } from "next";

import { COURSES } from "@/content";

const BASE = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages = ["", "/courses", "/paths", "/playground", "/math", "/resources", "/about", "/review", "/search"].map(
    (p) => ({ url: BASE + p, lastModified: new Date() }),
  );
  const lessons = COURSES.flatMap((c) =>
    c.units.flatMap((u) =>
      u.lessons.map((l) => ({ url: `${BASE}/courses/${c.id}/${l.id}`, lastModified: new Date() })),
    ),
  );
  const coursePages = COURSES.flatMap((c) => [
    { url: `${BASE}/courses/${c.id}`, lastModified: new Date() },
    { url: `${BASE}/courses/${c.id}/capstone`, lastModified: new Date() },
  ]);
  return [...staticPages, ...coursePages, ...lessons];
}
