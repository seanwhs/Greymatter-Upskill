import type { Metadata } from "next";
import { Suspense } from "react";

import { PlaygroundHub } from "@/components/playground/playground-hub";

export const metadata: Metadata = {
  title: "Playground",
  description: "Python with the data stack, a live web sandbox, and a hand-written neural network — all client-side.",
};

export default function PlaygroundPage() {
  return (
    <div>
      <header className="mb-6">
        <h1 className="text-3xl font-black text-slate-100">🧪 Playground</h1>
        <p className="mt-2 max-w-2xl text-slate-400">
          Break things. That&apos;s the point. Three sandboxes: Python with the full data stack,
          a live web editor, and a neural network you train by hand. Everything runs client-side —
          your code never leaves your machine.
        </p>
      </header>
      {/* useSearchParams needs a Suspense boundary during prerender (Next 16) */}
      <Suspense fallback={<p className="text-slate-400" role="status">Loading playground…</p>}>
        <PlaygroundHub />
      </Suspense>
    </div>
  );
}
