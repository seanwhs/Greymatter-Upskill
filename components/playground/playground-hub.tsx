"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { PlaygroundFrame } from "@/components/playground/playground-frame";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DEFAULTS,
  playgroundDoc,
  resolveLang,
} from "@/lib/playground/html";

type Handoff = { lang: string; source: string; from: string };

const TABS = [
  { id: "python", label: "🐍 Python (lite)" },
  { id: "python-data", label: "🐍🐍 Python + data stack" },
  { id: "web", label: "🌐 Web (HTML/CSS/JS)" },
  { id: "nn", label: "🧠 Neural network" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function PlaygroundHub() {
  const params = useSearchParams();
  const [handoff, setHandoff] = React.useState<Handoff | null>(null);

  React.useEffect(() => {
    const from = params.get("from");
    const lang = params.get("lang");
    const i = params.get("i") ?? "0";
    if (from && lang) {
      try {
        const raw = sessionStorage.getItem("gm.handoff");
        if (raw) {
          const h = JSON.parse(raw) as Handoff;
          if (h.from === from) setHandoff(h);
        }
      } catch {
        // no handoff — defaults
      }
      void i;
    }
  }, [params]);

  const boostNote =
    handoff && handoff.lang === "python"
      ? resolveLang("python", handoff.source) !== "python"
        ? "(boosted to the data stack for this snippet — legacy rule, kept)"
        : "Loaded from a lesson — it's in the editor below."
      : null;

  const pyLang = handoff ? resolveLang(handoff.lang, handoff.source) : "python";
  const pySource =
    handoff && handoff.lang.startsWith("python")
      ? handoff.source
      : DEFAULTS.py;
  const pyDataSource =
    handoff && handoff.lang === "python-data" ? handoff.source : DEFAULTS.pyData;

  const [docs, setDocs] = React.useState(() => ({
    python: playgroundDoc("python", pySource),
    "python-data": playgroundDoc("python-data", pyDataSource),
    web: playgroundDoc("html", handoff && ["html", "css", "js"].includes(handoff.lang) ? handoff.source : DEFAULTS.html),
    nn: playgroundDoc("nn", ""),
  }));

  // rebuild the web doc when a handoff arrives
  React.useEffect(() => {
    setDocs((prev) => ({
      ...prev,
      web: playgroundDoc(
        "html",
        handoff && ["html", "css", "js"].includes(handoff.lang) ? handoff.source : DEFAULTS.html,
      ),
    }));
  }, [handoff]);

  const fromLesson = handoff?.from;

  return (
    <div>
      {fromLesson && (
        <p className="mb-3 rounded-lg border border-violet-500/40 bg-violet-500/10 px-4 py-2 text-sm text-violet-200">
          Loaded from lesson <code className="font-mono">{fromLesson}</code>.{" "}
          <Link className="underline" href={`/courses/${fromLesson.split(":")[0] ?? ""}`}>
            (course)
          </Link>{" "}
          {boostNote ?? ""}
        </p>
      )}
      <Tabs defaultValue="python">
        <TabsList aria-label="Sandbox">
          {TABS.map((t) => (
            <TabsTrigger key={t.id} value={t.id}>
              {t.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {TABS.map((t) => (
          <TabsContent key={t.id} value={t.id}>
            <PlaygroundFrame doc={docs[t.id].doc} height={docs[t.id].height} />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
