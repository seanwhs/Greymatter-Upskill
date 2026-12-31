"use client";

import * as React from "react";

import { useProgress } from "@/components/progress/progress-provider";

/**
 * The sandbox frame: renders a self-contained playground document (ported from
 * legacy core/playground.py) inside sandbox="allow-scripts" srcdoc, listens for
 * the run-announcement postMessage, and bumps playRuns (the Hello, World badge).
 */
export function PlaygroundFrame({ doc, height }: { doc: string; height: number }) {
  const { addPlayRun } = useProgress();

  React.useEffect(() => {
    function onMessage(e: MessageEvent) {
      if (e.data && e.data.t === "gm-run") {
        void addPlayRun();
      }
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [addPlayRun]);

  return (
    <iframe
      title="playground sandbox"
      sandbox="allow-scripts"
      srcDoc={doc}
      style={{ width: "100%", height, border: "none" }}
    />
  );
}
