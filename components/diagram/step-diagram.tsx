"use client";

import { useEffect, useState } from "react";
import type { Diagram } from "@/content/diagrams";

/** Starts paused, so nothing moves until the learner asks. */
export function StepDiagram({ diagram }: { diagram: Diagram }) {
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const last = diagram.steps.length - 1;
  const [active, command, note] = diagram.steps[at];
  const go = (i: number) => { setPlaying(false); setAt(Math.max(0, Math.min(last, i))); };

  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => (at < last ? setAt(at + 1) : setPlaying(false)), 2500);
    return () => clearTimeout(t);
  }, [playing, at, last]);

  const button = "rounded-lg border border-slate-700 px-3 py-1.5 text-sm hover:border-violet-500 disabled:opacity-40";
  return (
    <figure
      tabIndex={0}
      aria-label={`${diagram.title}. Use left and right arrow keys to step.`}
      onKeyDown={(e) => { if (e.key === "ArrowRight") go(at + 1); if (e.key === "ArrowLeft") go(at - 1); }}
      className="my-6 rounded-2xl border border-slate-700 p-4"
    >
      <figcaption className="font-bold">{diagram.title}</figcaption>
      <ol className="my-4 flex flex-wrap items-center gap-2">
        {diagram.nodes.map((n, i) => (
          <li key={n} aria-current={i === active ? "step" : undefined}
            className={`min-w-24 flex-1 rounded-xl border-2 px-2 py-3 text-center text-sm motion-safe:transition-all motion-safe:duration-500 ${i === active ? "border-violet-500 bg-violet-500/15 font-bold motion-safe:-translate-y-1" : "border-slate-700 opacity-60"}`}>
            {n}
          </li>
        ))}
      </ol>
      <div aria-live="polite">
        <code className="block rounded-lg bg-slate-950 px-3 py-2 font-mono text-sm text-teal-300">{command}</code>
        <p className="mt-2 text-sm">{note}</p>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button className={button} onClick={() => go(at - 1)} disabled={at === 0}>Back</button>
        <button className={button} onClick={() => { if (at === last) setAt(0); setPlaying(!playing); }}>{playing ? "Pause" : "Play"}</button>
        <button className={button} onClick={() => go(at + 1)} disabled={at === last}>Next</button>
        <button className={button} onClick={() => go(0)}>Reset</button>
        <span className="text-xs text-slate-500">Step {at + 1} of {last + 1}</span>
      </div>
    </figure>
  );
}
