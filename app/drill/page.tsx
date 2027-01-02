import type { Metadata } from "next";

import { DrillClient } from "@/components/arcade/drill-client";
import { DRILL_BANK } from "@/content/arcade/drill-bank";

export const metadata: Metadata = {
  title: "Daily Drill",
  description:
    "Ten questions a day, the same ten for everyone — seeded by the date. Keep the streak alive: +5 XP and a drill streak of your own.",
};

export default function DrillPage() {
  return <DrillClient bank={DRILL_BANK} />;
}
