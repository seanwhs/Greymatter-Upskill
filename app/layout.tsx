import type { Metadata, Viewport } from "next";
import { ClerkProvider } from "@clerk/nextjs";

import { ProgressProvider } from "@/components/progress/progress-provider";
import { MergeBanner } from "@/components/progress/merge-banner";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: "Greymatter Upskill — Learn. Build. Repeat.",
    template: "%s · Greymatter Upskill",
  },
  description:
    "A free, FOSS learning platform: 20 courses with runnable code in every lesson, browser playgrounds, deterministic math practice, and progress that survives restarts.",
  manifest: "/manifest.webmanifest",
  openGraph: {
    siteName: "Greymatter Upskill",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0e1117",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <html lang="en" suppressHydrationWarning>
        <body>
          <a href="#main" className="skip-link">
            Skip to content
          </a>
          <ProgressProvider>
            <MergeBanner />
            <SiteHeader />
            <main id="main" className="mx-auto min-h-[70vh] max-w-6xl px-4 py-8">
              {children}
            </main>
            <SiteFooter />
          </ProgressProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
