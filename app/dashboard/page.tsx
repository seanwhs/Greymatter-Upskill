import type { Metadata } from "next";

import { DashboardClient } from "@/components/dashboard/dashboard-client";

export const metadata: Metadata = {
  title: "My Progress",
  description: "XP, level, badges, streak, per-course progress, and certificates.",
};

export default function DashboardPage() {
  return (
    <div>
      <header className="mb-8">
        <h1 className="text-3xl font-black text-slate-100">🏅 My Progress</h1>
        <p className="mt-2 max-w-2xl text-slate-400">
          XP, levels, badges, streaks, and certificates — derived on read, always in sync with
          your store (browser as guest, Postgres as a member).
        </p>
      </header>
      <DashboardClient />
    </div>
  );
}
