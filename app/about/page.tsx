import type { Metadata } from "next";
import Link from "next/link";

import { MarkdownBody } from "@/components/app/markdown-body";

export const metadata: Metadata = {
  title: "About",
  description: "The FOSS story, the auth deviation, and the credits of Greymatter Upskill.",
};

const ETHOS = `
## The story

Greymatter Upskill grew out of a small, stubborn idea: a **math tutor** that generated
deterministic practice from seeds — the same seed always produced the same question, so a wrong
answer was never a moving target. The idea became a multi-course learning platform, first built on
Streamlit, then re-platformed onto **Next.js** so progress could survive restarts and certificates
could mean something.

## The ethos

- **Learn. Build. Repeat.** Every concept is runnable; nothing asks you to install anything.
- **Guests are first-class.** No signup wall — ever. Your guest progress lives in your browser
  and merges losslessly when you finally sign up.
- **Mechanical honesty.** The content contract is enforced by a validator; XP is derived
  server-side, never claimed by the client.
- **Free forever.** Free tiers (Vercel, Neon, Clerk) and FOSS code end to end.

## One honest deviation

The original brief said *FOSS auth only, no proprietary services*. The project owner chose
**Clerk (free tier)** for authentication anyway — a deliberate, documented deviation (ADR-004,
2026-12-31). Everything else is FOSS, and the documented swap path (Better Auth) touches exactly
two files. We write deviations down instead of hiding them.

## The 2026 enrichment pass

The platform grew from 9 legacy courses to a **34-course catalog** spanning version control,
TypeScript, testing, spreadsheets, cloud, generative AI and prompt engineering. The **learning
paths were reorganised** from a flat list into goal-oriented journeys grouped into families —
foundations, building, data & AI, and securing & shipping — each with its own syllabus page,
outcome promise and live progress. A **day/night theme** is one click away, remembering your
choice and honouring your system preference. And the whole platform can now be **published to
GitHub Pages** as a fully static, guest-first build — same courses, same playgrounds, same
progress engine — alongside the full-stack Clerk + Postgres deployment.

## The 2027 v2.0 pass — the Grand Arcade

Six more wings opened: 🧮 **Algorithms**, 🏗️ **System Design**, 🐳 **Docker**, ☸️ **Kubernetes**,
🐧 **Linux Administration** and 🦜 **LLM Engineering** — taking the catalog to **40 courses**,
each now closing with an advanced **deep dive**. Practice became a habit loop: an **8-game
arcade** and a **date-seeded Daily Drill** (the same ten questions for everyone, each day) pay
XP through the same engine as lessons, the **⌘K palette** jumps anywhere from the keyboard,
and a searchable **Glossary hub** collects every term on the site. The XP ladder stretched to
nine levels ending at Singularity, with 18 badges to earn along the way.

## The stack

Next.js 16 · React 19 · TypeScript · Tailwind CSS v4 · shadcn/ui-style owned components on Radix
primitives · Drizzle ORM · Neon Postgres · Zod · Pyodide (via jsDelivr) · Canvas · Clerk (auth).
MIT licensed — free to fork, free to teach with, free to make yours.
`;

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-3xl font-black text-slate-100">ℹ️ About</h1>
      <div className="mt-6">
        <MarkdownBody source={ETHOS} />
      </div>
      <section aria-labelledby="author" className="mt-10 rounded-2xl border border-slate-700 p-6">
        <h2 id="author" className="text-xl font-black text-slate-100">About the author</h2>
        <div className="mt-4 flex items-center gap-4">
          <span aria-hidden="true" className="flex size-14 shrink-0 items-center justify-center rounded-full bg-violet-500 font-black text-white">SW</span>
          <p className="text-lg font-bold">Sean Wong</p>
        </div>
        <p className="mt-4">
          Sean is an Enterprise Architect, AI-Native Full-Stack Developer and ACTA-certified Technical
          Trainer based in Singapore, working where agentic AI engineering meets cybersecurity operations.
        </p>
        <p className="mt-3">
          Greymatter Upskill is built around a practical principle: a pilot shows that a model can do a
          task; a production system also has to say who may do it, what happens when it fails, what it
          costs and how anyone would know.
        </p>
        <p className="mt-3">
          The glossaries and cheatsheets behind every course are collected in{" "}
          <Link className="text-violet-400 underline" href="/resources">Resources</Link>.
        </p>
      </section>
    </div>
  );
}
