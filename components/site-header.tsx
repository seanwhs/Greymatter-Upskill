"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { useProgress } from "@/components/progress/progress-provider";
import { Show, SignInButton, SignUpButton, UserMenu } from "@/components/auth/auth-shim";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Button } from "@/components/ui/button";
import { CommandPalette } from "@/components/command-palette";
import { IS_STATIC } from "@/lib/env";

const NAV: [href: string, label: string, icon: string][] = [
  ["/courses", "Courses", "📚"],
  ["/paths", "Paths", "🧭"],
  ["/arcade", "Arcade", "🕹️"],
  ["/drill", "Drill", "⚡"],
  ["/playground", "Playground", "🧪"],
  ["/math", "Math Gym", "➗"],
  ["/glossary", "Glossary", "📖"],
  ["/review", "Review", "🔁"],
];

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(href + "/");
}

export function SiteHeader() {
  const { summary, ready, storageDisabled } = useProgress();
  const pathname = usePathname();

  const navLink = (href: string, label: string, icon: string, mobile = false) => {
    const active = isActive(pathname, href);
    return (
      <Link
        key={href}
        href={href}
        aria-current={active ? "page" : undefined}
        className={
          "relative shrink-0 rounded-lg px-3 py-1.5 font-medium transition-colors " +
          (mobile ? "flex items-center gap-1.5 whitespace-nowrap " : "flex items-center gap-1.5 ") +
          (active
            ? "bg-violet-500/15 text-violet-300"
            : "text-slate-400 hover:bg-slate-800/70 hover:text-slate-100")
        }
      >
        <span aria-hidden className="text-sm">{icon}</span>
        {label}
        {active && (
          <span
            aria-hidden
            className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-violet-400"
          />
        )}
      </Link>
    );
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/85 backdrop-blur supports-[backdrop-filter]:bg-slate-950/70">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4">
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-2 font-black tracking-tight text-slate-100"
          aria-label="Greymatter Upskill home"
        >
          <span
            aria-hidden
            className="grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-teal-400 text-base shadow-sm transition-transform group-hover:scale-105 group-hover:-rotate-6"
          >
            🧠
          </span>
          <span className="hidden sm:inline">
            Greymatter <span className="text-violet-400">Upskill</span>
          </span>
        </Link>

        <nav id="gm-nav" aria-label="Main" className="ml-2 hidden items-center gap-0.5 text-sm lg:flex">
          {NAV.map(([href, label, icon]) => navLink(href, label, icon))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <CommandPalette />
          {storageDisabled && (
            <span className="hidden rounded-full border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[11px] text-amber-300 xl:inline">
              progress can&apos;t be saved in this browser
            </span>
          )}
          <Link
            href="/dashboard"
            className="hidden items-center gap-2 rounded-full border border-slate-700/70 px-3 py-1.5 text-xs font-semibold text-slate-300 transition-colors hover:border-violet-500/60 hover:text-slate-50 sm:flex"
            title="Your dashboard: XP, level, badges"
          >
            <span aria-hidden>{ready ? summary.level.icon : "🧠"}</span>
            <span className="hidden md:inline">{ready ? summary.level.name : "…"}</span>
            <span className="tabular-nums text-violet-300">{ready ? `${summary.xp} XP` : ""}</span>
            {ready && summary.streak.days > 1 && (
              <span aria-hidden title={`${summary.streak.days}-day streak`} className="text-amber-300">
                🔥{summary.streak.days}
              </span>
            )}
          </Link>
          <ThemeToggle />
          {IS_STATIC ? (
            <span
              title="This is the offline GitHub Pages build — progress is saved in your browser only."
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-700/70 bg-slate-900/50 px-3 py-1.5 text-xs font-semibold text-slate-400"
            >
              🖥️ Guest mode
            </span>
          ) : (
            <Show when="signed-out">
              <SignInButton>
                <Button size="sm" variant="ghost">Sign in</Button>
              </SignInButton>
              <SignUpButton>
                <Button size="sm" className="hidden sm:inline-flex">Sign up</Button>
              </SignUpButton>
            </Show>
          )}
          <Show when="signed-in">
            <UserMenu />
          </Show>
        </div>
      </div>
      <nav
        aria-label="Main, mobile"
        className="gm-scroll-x flex gap-1 overflow-x-auto whitespace-nowrap px-2 pb-2 text-sm lg:hidden"
      >
        {NAV.map(([href, label, icon]) => navLink(href, label, icon, true))}
        <Link
          className="shrink-0 rounded-lg px-3 py-1.5 font-medium text-slate-400 hover:bg-slate-800/70 hover:text-slate-100 sm:hidden"
          href="/dashboard"
        >
          🏠 Dashboard
        </Link>
      </nav>
    </header>
  );
}
