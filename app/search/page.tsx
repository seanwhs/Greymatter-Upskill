import type { Metadata } from "next";
import { COURSES } from "@/content";
import { SearchClient, type Entry } from "@/components/study/search-client";

export const metadata: Metadata = { title: "Search" };

export default function SearchPage() {
  const entries: Entry[] = COURSES.flatMap((c) => [
    ...c.units.flatMap((u) =>
      u.lessons.map((l) => ({
        kind: "Lesson" as const,
        title: l.title,
        text: [...l.objectives, ...l.key_points].join(". "),
        course: c.title,
        href: `/courses/${c.id}/${l.id}`,
      })),
    ),
    ...c.glossary.map(([term, def]) => ({
      kind: "Term" as const,
      title: term,
      text: def,
      course: c.title,
      href: `/courses/${c.id}`,
    })),
  ]);
  return <SearchClient entries={entries} />;
}
