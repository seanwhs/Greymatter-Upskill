import * as React from "react";
import { cn } from "@/lib/utils";

export function Badge({
  className,
  tone = "default",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { tone?: "default" | "violet" | "teal" | "amber" }) {
  const tones = {
    default: "bg-slate-800 text-slate-300 border-slate-600/60",
    violet: "bg-violet-500/15 text-violet-300 border-violet-500/40",
    teal: "bg-teal-500/15 text-teal-300 border-teal-500/40",
    amber: "bg-amber-500/15 text-amber-300 border-amber-500/40",
  } as const;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
