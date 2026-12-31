import type { MetadataRoute } from "next";

/** PWA manifest — installable learning platform (enrichment, docs PRD §8). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Greymatter Upskill",
    short_name: "Upskill",
    description: "Learn. Build. Repeat. — 14 courses, browser playgrounds, durable progress.",
    start_url: "/",
    display: "standalone",
    background_color: "#0e1117",
    theme_color: "#0e1117",
    icons: [
      {
        src:
          "data:image/svg+xml," +
          encodeURIComponent(
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="20" fill="#0e1117"/><text x="50" y="68" font-size="56" text-anchor="middle">🧠</text></svg>',
          ),
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
