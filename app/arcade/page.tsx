import type { Metadata } from "next";

import { ArcadeClient } from "@/components/arcade/arcade-client";
import { COURSES } from "@/content";
import { DRILL_BANK } from "@/content/arcade/drill-bank";
import { PIPELINE_BANK, REGEX_BANK, SPOT_BUG_BANK, TRACER_BANK } from "@/content/arcade/puzzles";
import { TRUE_FALSE_BANK } from "@/content/arcade/drill-bank";

export const metadata: Metadata = {
  title: "The Arcade",
  description:
    "Eight mini-games built from the course material: Quiz Rush, True/False Blitz, Term Duel, Spot the Bug, Pipeline Puzzle, Binary Blitz, Regex Rally and Code Tracer. Win rounds for XP.",
};

/** The hub is a server component; games are client islands fed by serialisable banks. */
export default function ArcadePage() {
  // glossary across all courses — Term Duel's pool
  const glossary = COURSES.flatMap((c) => c.glossary.map((g) => g as [string, string]));
  return (
    <ArcadeClient
      bank={DRILL_BANK}
      tfBank={TRUE_FALSE_BANK}
      spotBug={SPOT_BUG_BANK}
      pipelines={PIPELINE_BANK}
      regex={REGEX_BANK}
      tracer={TRACER_BANK}
      glossary={glossary}
    />
  );
}
