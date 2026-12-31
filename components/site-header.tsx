"use client";

import Link from "next/link";
import { Show, SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";

import { useProgress } from "@/components/progress/progress-provider";
import { Button } from "@/components/ui/button";

export function SiteHeader() {
  const { summary, ready, storageDisabled } = useProgress();
  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/85 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4">
        <Link href="/" className="flex items-center gap-2 font-black tracking-tight text-slate-100">
          <span aria-hidden>🧠</span>
          <span className="hidden sm:inline">
            Greymatter <span className="text-violet-400">Upskill</span>
          </span>
        </Link>
        <nav aria-label="Main" className="ml-2 hidden items-center gap-1 text-sm text-slate-400 md:flex">
          <Link className="rounded-lg px-3 py-1.5 hover:bg-slate-800/70 hover:text-slate-200" href="/courses">Courses</Link>
          <Link className="rounded-lg px-3 py-1.5 hover:bg-slate-800/70 hover:text-slate-200" href="/paths">Paths</Link>
          <Link className="rounded-lg px-3 py-1.5 hover:bg-slate-800/70 hover:text-slate-200" href="/playground">Playground</Link>
          <Link className="rounded-lg px-3 py-1.5 hover:bg-slate-800/70 hover:text-slate-200" href="/math">Math</Link>
          <Link className="rounded-lg px-3 py-1.5 hover:bg-slate-800/70 hover:text-slate-200" href="/resources">Resources</Link>
          <Link className="rounded-lg px-3 py-1.5 hover:bg-slate-800/70 hover:text-slate-200" href="/review">Review</Link>
          <Link className="rounded-lg px-3 py-1.5 hover:bg-slate-800/70 hover:text-slate-200" href="/search">Search</Link>
        </nav>
        <div className="ml-auto flex items-center gap-3">
          {storageDisabled && (
            <span className="hidden rounded-full border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[11px] text-amber-300 lg:inline">
              progress can&apos;t be saved in this browser
            </span>
          )}
          <Link
            href="/dashboard"
            className="flex items-center gap-2 rounded-full border border-slate-700/70 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:border-violet-500/60 hover:text-white"
          >
            <span aria-hidden>{ready ? summary.level.icon : "🧠"}</span>
            <span className="hidden sm:inline">{ready ? summary.level.name : "…"}</span>
            <span className="tabular-nums text-violet-300">{ready ? `${summary.xp} XP` : ""}</span>
          </Link>
          <Show when="signed-out">
            <SignInButton mode="modal">
              <Button size="sm" variant="ghost">Sign in</Button>
            </SignInButton>
            <SignUpButton mode="modal">
              <Button size="sm">Sign up</Button>
            </SignUpButton>
          </Show>
          <Show when="signed-in">
            <UserButton />
          </Show>
        </div>
      </div>
        <nav aria-label="Main, mobile" className="flex gap-1 overflow-x-auto whitespace-nowrap px-2 pb-2 text-sm text-slate-400 md:hidden">
          <Link className="rounded-lg px-3 py-1.5 hover:bg-slate-800/70 hover:text-slate-200" href="/courses">Courses</Link>
          <Link className="rounded-lg px-3 py-1.5 hover:bg-slate-800/70 hover:text-slate-200" href="/paths">Paths</Link>
          <Link className="rounded-lg px-3 py-1.5 hover:bg-slate-800/70 hover:text-slate-200" href="/playground">Playground</Link>
          <Link className="rounded-lg px-3 py-1.5 hover:bg-slate-800/70 hover:text-slate-200" href="/math">Math</Link>
          <Link className="rounded-lg px-3 py-1.5 hover:bg-slate-800/70 hover:text-slate-200" href="/resources">Resources</Link>
          <Link className="rounded-lg px-3 py-1.5 hover:bg-slate-800/70 hover:text-slate-200" href="/review">Review</Link>
          <Link className="rounded-lg px-3 py-1.5 hover:bg-slate-800/70 hover:text-slate-200" href="/search">Search</Link>
        </nav>
    </header>
  );
}
