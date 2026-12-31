"use client";

import * as React from "react";

import { useProgress } from "@/components/progress/progress-provider";
import { Button } from "@/components/ui/button";

/** Reads completion state from the progress store; works for guests and accounts. */
export function LessonCompleteButton({ lessonId }: { lessonId: string }) {
  const { snapshot, completeLesson } = useProgress();
  const done = Boolean(snapshot.completed[lessonId]);
  const [msg, setMsg] = React.useState<string | null>(null);
  const isCapstone = lessonId.endsWith("-capstone");

  async function click() {
    if (done) return;
    const xp = await completeLesson(lessonId);
    setMsg(xp > 0 ? `+${xp} XP` : "Completed");
  }

  if (done) {
    return (
      <p
        className="inline-flex items-center gap-2 rounded-lg border border-teal-500/40 bg-teal-500/10 px-4 py-2 text-sm font-bold text-teal-300"
        role="status"
      >
        ✅ Completed{msg ? ` · ${msg}` : ""}
      </p>
    );
  }
  return <Button onClick={click}>✅ Mark complete (+{isCapstone ? 25 : 15} XP)</Button>;
}
