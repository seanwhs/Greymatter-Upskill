"use client";

import * as React from "react";
import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";
import { cn } from "@/lib/utils";

export const RadioGroup = React.forwardRef<
  React.ElementRef<typeof RadioGroupPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Root>
>(({ className, ...props }, ref) => (
  <RadioGroupPrimitive.Root className={cn("grid gap-2", className)} {...props} ref={ref} />
));
RadioGroup.displayName = "RadioGroup";

export const RadioItem = React.forwardRef<
  React.ElementRef<typeof RadioGroupPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Item>
>(({ className, children, ...props }, ref) => (
  <RadioGroupPrimitive.Item
    ref={ref}
    className={cn(
      "flex w-full items-start gap-3 rounded-lg border border-slate-700/60 bg-slate-900/40 px-4 py-3 text-left",
      "transition-colors hover:border-violet-500/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400",
      "data-[state=checked]:border-violet-400 data-[state=checked]:bg-violet-500/10",
      className,
    )}
    {...props}
  >
    <RadioGroupPrimitive.Indicator className="mt-1 h-4 w-4 shrink-0 rounded-full border-2 border-slate-500 data-[state=checked]:border-violet-400 data-[state=checked]:bg-violet-500" />
    <span className="text-sm text-slate-200">{children}</span>
  </RadioGroupPrimitive.Item>
));
RadioItem.displayName = "RadioItem";
