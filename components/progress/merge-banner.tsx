"use client";

import * as React from "react";

import { useProgress } from "@/components/progress/progress-provider";
import { Button } from "@/components/ui/button";

/**
 * The merge moment (docs 06 §4): after first sign-in with non-empty guest
 * progress, offer a one-click lossless merge. One button, one honest report.
 */
export function MergeBanner() {
  const { mergeState, doMerge, dismissMerge, signedIn } = useProgress();

  if (!signedIn) return null;

  if (mergeState.kind === "offer") {
    return (
      <div
        role="status"
        className="mx-auto mt-4 max-w-6xl rounded-xl border border-violet-500/50 bg-violet-500/10 px-5 py-4"
      >
        <div className="flex flex-wrap items-center gap-4">
          <p className="text-sm text-violet-100">
            💾 We found <strong>{mergeState.lessonCount} saved lesson{mergeState.lessonCount === 1 ? "" : "s"}</strong> on
            this device — bring {mergeState.lessonCount === 1 ? "it" : "them"} into your account?
          </p>
          <div className="ml-auto flex gap-2">
            <Button size="sm" onClick={doMerge}>Merge — nothing lost</Button>
            <Button size="sm" variant="ghost" onClick={dismissMerge}>Later</Button>
          </div>
        </div>
      </div>
    );
  }

  if (mergeState.kind === "merging") {
    return (
      <p role="status" className="mx-auto mt-4 max-w-6xl rounded-xl border border-slate-700 bg-slate-900/70 px-5 py-3 text-sm text-slate-300">
        Merging your progress…
      </p>
    );
  }

  if (mergeState.kind === "done") {
    return (
      <div role="status" className="mx-auto mt-4 max-w-6xl rounded-xl border border-teal-500/50 bg-teal-500/10 px-5 py-4 text-sm text-teal-100">
        ✅ Moved: {mergeState.lessonsMoved} lessons, {mergeState.quizzesMoved} quizzes,{" "}
        {mergeState.xpMoved} XP. <strong>Nothing lost.</strong>
      </div>
    );
  }

  if (mergeState.kind === "error") {
    return (
      <div role="alert" className="mx-auto mt-4 max-w-6xl rounded-xl border border-red-500/50 bg-red-500/10 px-5 py-4 text-sm text-red-200">
        ⚠️ {mergeState.message}{" "}
        <button className="underline" onClick={doMerge}>try again</button>
      </div>
    );
  }

  return null;
}
