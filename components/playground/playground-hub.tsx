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

type Handoff = { lang: string; source: string; from: string; stage?: string };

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

  // Which tab a lesson snippet belongs to, and the language to build it with.
  const lang = handoff ? resolveLang(handoff.lang, handoff.source) : null;
  const target: TabId | null = !lang ? null : ["html", "css", "js"].includes(lang) ? "web" : (lang as TabId);
  const boostNote = handoff
    ? lang !== handoff.lang
      ? "(opened in the data stack because it uses data libraries)"
      : "It's in the editor below."
    : null;

  const [tab, setTab] = React.useState<string>("python");
  React.useEffect(() => {
    if (target) setTab(target);
  }, [target]);

  const docs = React.useMemo(() => {
    const built = {
      python: playgroundDoc("python", DEFAULTS.py),
      "python-data": playgroundDoc("python-data", DEFAULTS.pyData),
      web: playgroundDoc("html", DEFAULTS.html),
      nn: playgroundDoc("nn", ""),
    };
    if (handoff && lang && target) built[target] = playgroundDoc(lang, handoff.source, handoff.stage);
    return built;
  }, [handoff, lang, target]);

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
      <Tabs value={tab} onValueChange={setTab}>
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
