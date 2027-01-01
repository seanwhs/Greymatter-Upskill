import type { Metadata } from "next";

import { PathsView } from "@/components/app/paths-view";

export const metadata: Metadata = {
  title: "Learning Paths",
  description: "Eight curated orderings through the Greymatter Upskill catalog.",
};

export default function PathsPage() {
  return (
    <div>
      <header className="mb-8">
        <h1 className="text-3xl font-black text-slate-100">🧭 Learning Paths</h1>
        <p className="mt-2 max-w-2xl text-slate-400">
          Not sure where to start? Pick a goal and start with the first course. Open a path to see every step.
        </p>
      </header>
      <PathsView />
    </div>
  );
}
