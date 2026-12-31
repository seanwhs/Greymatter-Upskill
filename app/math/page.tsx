import type { Metadata } from "next";

import { MathPractice } from "@/components/math/math-practice";

export const metadata: Metadata = {
  title: "Math Practice",
  description: "Deterministic math drills: 7 categories × 3 difficulties, exact fractions, +3 XP per correct answer.",
};

export default function MathPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <MathPractice />
    </div>
  );
}
