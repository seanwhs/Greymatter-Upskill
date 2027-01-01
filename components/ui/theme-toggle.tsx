"use client";

import * as React from "react";

import { currentTheme, setTheme, type Theme } from "@/lib/theme";

/** Day/night switch. SSR-safe: renders the moon/sun stack and syncs on mount. */
export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const [theme, setLocal] = React.useState<Theme>("dark");
  const [spin, setSpin] = React.useState(0);

  React.useEffect(() => {
    setLocal(currentTheme());
    const on = () => setLocal(currentTheme());
    window.addEventListener("gm-theme-change", on as EventListener);
    window
      .matchMedia("(prefers-color-scheme: light)")
      .addEventListener("change", (e) => {
        if (!localStorage.getItem("gm.theme")) setLocal(e.matches ? "light" : "dark");
      });
    return () => window.removeEventListener("gm-theme-change", on as EventListener);
  }, []);

  function flip() {
    const next: Theme = theme === "light" ? "dark" : "light";
    setTheme(next);
    setLocal(next);
    setSpin((s) => s + 1);
  }

  const isLight = theme === "light";

  return (
    <button
      type="button"
      onClick={flip}
      role="switch"
      aria-checked={isLight}
      aria-label={isLight ? "Switch to night mode" : "Switch to day mode"}
      title={isLight ? "Day mode — click for night" : "Night mode — click for day"}
      className={
        "group inline-flex items-center gap-2 rounded-full border border-slate-700/70 bg-slate-900/60 text-slate-300 " +
        "transition-colors hover:border-violet-500/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 " +
        "focus-visible:ring-violet-400 " +
        (compact ? "h-8 px-2" : "h-9 px-2.5")
      }
    >
      <span className="gm-icon-stack relative h-4 w-4">
        {/* sun */}
        <svg key={`s${spin}`} className="gm-theme-icon gm-icon-sun h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
        {/* moon */}
        <svg key={`m${spin}`} className="gm-theme-icon gm-icon-moon h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
        </svg>
      </span>
      {!compact && (
        <span className="hidden text-xs font-semibold sm:inline">{isLight ? "Day" : "Night"}</span>
      )}
    </button>
  );
}
