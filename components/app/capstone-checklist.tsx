"use client";

import * as React from "react";

import { LessonCompleteButton } from "@/components/app/lesson-complete-button";
import { useProgress } from "@/components/progress/progress-provider";

/** Capstone checklist + +25 XP claim (ported from legacy views/course.py _capstone). */
export function CapstoneChecklist({ courseId, checklist }: { courseId: string; checklist: string[] }) {
  const { snapshot } = useProgress();
  const capstoneId = `${courseId}-capstone`;
  const claimed = Boolean(snapshot.completed[capstoneId]);
  const [boxes, setBoxes] = React.useState<boolean[]>(() => checklist.map(() => false));
  const allTicked = boxes.every(Boolean);

  return (
    <div>
      <p className="mb-3 text-sm font-semibold text-slate-300">Checklist — tick as you build:</p>
      <ul className="space-y-2">
        {checklist.map((item, i) => (
          <li key={i}>
            <label className="flex items-start gap-3 rounded-lg border border-slate-800 bg-slate-900/50 px-4 py-3 text-sm text-slate-200">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 accent-violet-500"
                checked={boxes[i]}
                onChange={(e) => {
                  const next = [...boxes];
                  next[i] = e.target.checked;
                  setBoxes(next);
                }}
              />
              {item}
            </label>
          </li>
        ))}
      </ul>
      <div className="mt-5">
        {claimed ? (
          <p className="inline-flex items-center gap-2 rounded-lg border border-teal-500/40 bg-teal-500/10 px-4 py-2 text-sm font-bold text-teal-300" role="status">
            🎓 Capstone complete — +25 XP. This course is yours.
          </p>
        ) : allTicked ? (
          <LessonCompleteButton lessonId={capstoneId} />
        ) : (
          <p className="text-sm text-slate-500">Tick every checklist item to claim the capstone (+25 XP).</p>
        )}
      </div>
    </div>
  );
}
