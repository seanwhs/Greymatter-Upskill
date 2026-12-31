"use client";

import * as React from "react";
import * as ProgressPrimitive from "@radix-ui/react-progress";
import { cn } from "@/lib/utils";

export function Progress({
  value,
  className,
  barClassName,
}: {
  value: number; // 0..100
  className?: string;
  barClassName?: string;
}) {
  return (
    <ProgressPrimitive.Root
      value={Math.min(100, Math.max(0, value))}
      className={cn("relative h-2 w-full overflow-hidden rounded-full bg-slate-800", className)}
      aria-label="progress"
    >
      <ProgressPrimitive.Indicator
        className={cn("h-full rounded-full bg-violet-500 transition-all", barClassName)}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </ProgressPrimitive.Root>
  );
}
