"use client";

import * as React from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

/**
 * Code block card with the lesson → playground handoff.
 * The source travels via sessionStorage (a handoff store keyed by label),
 * and the playground opens with ?from=<lessonId>&lang=<lang>.
 */
export function CodeBlockCard({
  lessonId,
  index,
  lang,
  label,
  source,
  hint,
  runnable,
  note,
  stage,
}: {
  lessonId: string;
  index: number;
  lang: string;
  label: string;
  source: string;
  hint: string;
  runnable: boolean;
  /** Override for why a block can't run in-browser. */
  note?: string;
  /** The lesson's HTML block, so its CSS/JS has the page it was written for. */
  stage?: string;
}) {
  function run() {
    try {
      sessionStorage.setItem("gm.handoff", JSON.stringify({ lang, source, stage, from: lessonId }));
    } catch {
      // storage unavailable — the playground still opens with defaults
    }
    window.location.href = `/playground?from=${encodeURIComponent(lessonId)}&lang=${lang}&i=${index}`;
  }

  return (
    <figure className="mt-5 overflow-hidden rounded-xl border border-slate-700/60 bg-slate-950/80">
      <figcaption className="flex items-center gap-2 border-b border-slate-800 bg-slate-900/80 px-4 py-2">
        <Badge tone="violet">{lang}</Badge>
        <span className="text-sm font-semibold text-slate-300">{label}</span>
        <span className="ml-auto">
          {runnable ? (
            <Button size="sm" onClick={run}>▶ Run</Button>
          ) : (
            <Badge tone="amber">not runnable in-browser</Badge>
          )}
        </span>
      </figcaption>
      <pre className="overflow-auto px-4 py-3 text-[13px] leading-relaxed text-slate-200" tabIndex={0}>
        <code>{source}</code>
      </pre>
      <p className="border-t border-slate-800/70 bg-slate-900/40 px-4 py-2 text-xs text-slate-400">💡 {hint}</p>
      {!runnable && (
        <p className="border-t border-slate-800/70 bg-amber-500/5 px-4 py-2 text-xs leading-relaxed text-amber-300/90">
          {note ??
            "TensorFlow needs GPU/AVX hardware browsers don't have — read the code, then run the scikit-learn equivalents in the same course (they run fine in the browser)."}
        </p>
      )}
    </figure>
  );
}
