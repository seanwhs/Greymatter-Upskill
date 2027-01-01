"use client";

import * as React from "react";
import Link from "next/link";

import { useProgress } from "@/components/progress/progress-provider";
import { downloadCertificate, guestCertCode } from "@/components/certificates/certificate-canvas";
import { Button } from "@/components/ui/button";
import { BY_ID } from "@/content";
import { IS_STATIC } from "@/lib/env";

function todayLabel() {
  return new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

export function ClaimCertificateButton({ courseId }: { courseId: string }) {
  const { perCourse, signedIn } = useProgress();
  const [state, setState] = React.useState<"idle" | "issuing" | "issued" | "error">("idle");
  const [code, setCode] = React.useState<string | null>(null);
  const [name, setName] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);

  const pct = perCourse[courseId] ?? 0;
  const complete = pct >= 100;
  const courseTitle = BY_ID[courseId]?.title ?? courseId;

  async function issue() {
    setState("issuing");
    const res = await fetch("/api/certificates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ courseId, name }),
    });
    if (!res.ok) {
      const data = (await res.json()) as { error?: string };
      setError(data.error ?? "could not issue");
      setState("error");
      return;
    }
    const data = (await res.json()) as { code: string; name: string };
    setCode(data.code);
    setName(data.name);
    setState("issued");
    downloadCertificate({ name: data.name, course: courseTitle, code: data.code, date: todayLabel() });
  }

  function issueGuest() {
    const displayName = name.trim() || "A Curious Mind";
    const localCode = guestCertCode(courseId, displayName);
    setCode(localCode);
    setName(displayName);
    setState("issued");
    downloadCertificate({ name: displayName, course: courseTitle, code: localCode, date: todayLabel() });
  }

  // Full-stack, signed-out: nudge to create an account (merge + real verification).
  if (!signedIn && !IS_STATIC) {
    return (
      <p className="rounded-lg border border-slate-700 bg-slate-900/60 px-4 py-3 text-sm text-slate-400">
        Sign up to claim a verifiable certificate — your guest progress merges in first, nothing lost.
      </p>
    );
  }

  if (!complete) {
    return (
      <p className="rounded-lg border border-slate-700 bg-slate-900/60 px-4 py-3 text-sm text-slate-400">
        🎓 Certificate locked — <strong className="text-slate-300">{100 - pct}% left</strong> in this course
        (all lessons + the capstone). Keep going.
      </p>
    );
  }

  if (state === "issued" && code) {
    return (
      <div className="rounded-lg border border-teal-500/40 bg-teal-500/10 px-4 py-3 text-sm text-teal-200">
        🎉 Certificate issued — the PNG downloaded.{" "}
        {IS_STATIC ? (
          <span className="text-teal-200/80">Code <code>{code}</code> is locally issued in this offline build.</span>
        ) : (
          <>Verify or share it at <Link className="underline" href={`/certificates/${code}`}>/certificates/{code}</Link>.</>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <label className="text-sm text-slate-300">
        Name on the certificate
        <input
          className="ml-2 w-56 rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-sm"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your display name"
        />
      </label>
      {IS_STATIC ? (
        <Button onClick={issueGuest} disabled={!name.trim()}>
          ⬇ Download certificate
        </Button>
      ) : (
        <Button onClick={issue} disabled={state === "issuing" || !name.trim()}>
          🎓 Claim certificate
        </Button>
      )}
      {IS_STATIC && <span className="text-xs text-slate-500">saved to this browser · offline build</span>}
      {error && <p role="status" className="text-sm text-red-300">{error}</p>}
    </div>
  );
}
