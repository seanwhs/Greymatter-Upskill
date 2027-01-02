import type { Metadata } from "next";

import { GlossaryBrowser } from "@/components/study/glossary-browser";
import { COURSES } from "@/content";

export const metadata: Metadata = {
  title: "Glossary",
  description:
    "Every term from every course, searchable and filterable in one place — the site-wide vocabulary.",
};

export default function GlossaryPage() {
  return <GlossaryBrowser entries={COURSES.map((c) => ({ id: c.id, title: c.title, icon: c.icon, terms: c.glossary }))} />;
}
