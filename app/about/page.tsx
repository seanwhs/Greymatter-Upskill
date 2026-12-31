import type { Metadata } from "next";

import { MarkdownBody } from "@/components/app/markdown-body";

export const metadata: Metadata = {
  title: "About",
  description: "The FOSS story, the auth deviation, and the credits of Greymatter Upskill.",
};

const ETHOS = `
## The story

Greymatter Upskill grew out of a small, stubborn idea: a **math tutor** that generated
deterministic practice from seeds — the same seed always produced the same question, so a wrong
answer was never a moving target. The idea became a nine-course learning platform, first built on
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
    </div>
  );
}
