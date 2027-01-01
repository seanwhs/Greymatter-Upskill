/**
 * Day/night theme — no-flash contract:
 *  1. layout.tsx injects THEME_SNIPPET in <head>; it sets <html data-theme>
 *     BEFORE first paint from localStorage, else prefers-color-scheme, else dark.
 *  2. ThemeToggle flips the attribute here and persists the choice.
 * The CSS layer (globals.css) rebinds palette variables based on data-theme,
 * so components never need to know the theme themselves.
 */

export type Theme = "dark" | "light";

export const THEME_STORAGE_KEY = "gm-the…heme";

export const THEME_SNIPPET = `(function(){try{var k="${THEME_STORAGE_KEY}";var s=localStorage.getItem(k);var t=s==="light"||s==="dark"?s:(window.matchMedia&&window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark");var e=document.documentElement;e.setAttribute("data-theme",t);var m=document.querySelector('meta[name="theme-color"]');if(m&&t==="light")m.setAttribute("content","#f4f6fb");}catch(_){document.documentElement.setAttribute("data-theme","dark")}})();`;

export function currentTheme(): Theme {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
}

export function setTheme(theme: Theme) {
  document.documentElement.setAttribute("data-theme", theme);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    /* private mode: theme still applies for this page */
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", theme === "light" ? "#f4f6fb" : "#0e1117");
  window.dispatchEvent(new CustomEvent("gm-theme-change", { detail: theme }));
}
