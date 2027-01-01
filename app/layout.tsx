import type { Metadata, Viewport } from "next";
import { AppProviders } from "@/components/auth/app-providers";

import { MergeBanner } from "@/components/progress/merge-banner";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SiteSkipLinks } from "@/components/site-skip-links";
import { THEME_SNIPPET } from "@/lib/theme";
import { TOTALS } from "@/lib/content/schema";
import "./globals.css";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: "Greymatter Upskill — Learn. Build. Repeat.",
    template: "%s · Greymatter Upskill",
  },
  description:
    `A free learning platform: ${TOTALS.courses} courses, ${TOTALS.lessons} lessons with runnable code, ` +
    `${TOTALS.quizQuestions} explained quiz questions, browser playgrounds, deterministic math practice, ` +
    "curated learning paths, day/night comfort reading, and progress that survives restarts.",
  manifest: "/manifest.webmanifest",
  openGraph: {
    siteName: "Greymatter Upskill",
    type: "website",
  },
};

export const viewport: Viewport = {
  // Dark first; the no-flash script updates this to a light tone on day mode.
  themeColor: [{ media: "prefers-color-scheme: light", color: "#f4f6fb" }, { media: "prefers-color-scheme: dark", color: "#0e1117" }, { color: "#0e1117" }],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppProviders>
      <html lang="en" suppressHydrationWarning>
        <head>
          {/* Runs before first paint: applies the saved/system theme (no flash). */}
          <script dangerouslySetInnerHTML={{ __html: THEME_SNIPPET }} />
        </head>
        <body>
          <SiteSkipLinks />
          <MergeBanner />
          <SiteHeader />
          <main id="main" className="relative mx-auto min-h-[70vh] max-w-6xl px-4 py-8">
            {children}
          </main>
          <SiteFooter />
        </body>
      </html>
    </AppProviders>
  );
}
