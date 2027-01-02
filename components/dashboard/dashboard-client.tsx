"use client";

import * as React from "react";
import Link from "next/link";
import { Show } from "@/components/auth/auth-shim";

import { useProgress } from "@/components/progress/progress-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { BY_ID } from "@/content";
import { LESSON_IDS } from "@/content/lesson-ids";
import { PathProgress } from "@/components/dashboard/path-progress";
import { BADGES, LEVELS } from "@/lib/progress/engine";
import { exportGuestSnapshot, parseImportPayload } from "@/lib/progress/local-store";

export function DashboardClient() {
  const { summary, perCourse, snapshot, signedIn, storageDisabled, refresh, ready } = useProgress();
  const earned = new Set(summary.badges);

  // ---- export / import / reset ----
  const fileRef = React.useRef<HTMLInputElement>(null);
  const [notice, setNotice] = React.useState<string | null>(null);
  const [confirmReset, setConfirmReset] = React.useState(0);

  function doExport() {
    const text = exportGuestSnapshot(snapshot);
    const blob = new Blob([text], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "greymatter-upskill-progress.json";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  async function doImport(file: File) {
    const raw = await file.text();
    const parsed = parseImportPayload(raw);
    if (!parsed.ok) {
      setNotice(parsed.error);
      return;
    }
    if (signedIn) {
      const res = await fetch("/api/progress/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ progress: parsed.snapshot }),
      });
      setNotice(res.ok ? "Import merged into your account — nothing lost." : "Import failed — try again.");
      await refresh();
    } else {
      // engine applies the imported snapshot through the merge-in-place path
      const { saveGuestSnapshot } = await import("@/lib/progress/local-store");
      saveGuestSnapshot(parsed.snapshot);
      await refresh();
      setNotice("Import loaded.");
    }
  }

  async function doReset() {
    setConfirmReset((n) => n + 1);
    if (confirmReset < 1) return; // double-confirm for everyone (FR-312)
    if (signedIn) {
      await fetch("/api/progress/reset", { method: "POST" });
    } else {
      const { clearGuestSnapshot } = await import("@/lib/progress/local-store");
      clearGuestSnapshot();
    }
    await refresh();
    setNotice("Progress reset.");
    setConfirmReset(0);
  }

  if (!ready) {
    return <p className="text-slate-400" role="status">Loading your progress…</p>;
  }

  return (
    <div className="space-y-6">
      {storageDisabled && (
        <p className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
          Progress can&apos;t be saved in this browser (storage unavailable). You can still learn —
          export a JSON backup before leaving.
        </p>
      )}

      {/* XP ring + level + streak */}
      <Card>
        <CardContent className="pt-5">
          <div className="flex flex-wrap items-center gap-6">
            <XPRing percent={summary.levelProgress} icon={summary.level.icon} />
            <div>
              <p className="text-sm text-slate-400">Level {LEVELS.findIndex((l) => l.at === summary.level.at) + 1} of {LEVELS.length}</p>
              <p className="text-2xl font-black text-slate-100">
                {summary.level.icon} {summary.level.name}
              </p>
              <p className="text-sm text-slate-400 tabular-nums">
                {summary.xp} XP
                {summary.nextLevel
                  ? ` · next: ${summary.nextLevel.icon} ${summary.nextLevel.name} at ${summary.nextLevel.at} XP`
                  : " · top of the ladder 👑"}
              </p>
            </div>
            <div className="ml-auto grid grid-cols-2 gap-3 text-center sm:grid-cols-3 xl:grid-cols-6">
              <Stat label="streak" value={`${summary.streak.days}d 🔥`} />
              <Stat label="drill streak" value={`${summary.drill.days}d ⚡`} />
              <Stat label="lessons" value={String(summary.lessonCount)} />
              <Stat label="quizzes" value={String(summary.quizCount)} />
              <Stat label="math" value={String(summary.math)} />
              <Stat label="game wins" value={String(summary.games)} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Badges */}
      <Card>
        <CardHeader>
          <CardTitle>Badges — {earned.size}/{BADGES.length}</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
            {BADGES.map(([id, name, icon, how]) => {
              const has = earned.has(id);
              return (
                <li
                  key={id}
                  title={how}
                  className={
                    "rounded-lg border p-3 text-center text-xs " +
                    (has
                      ? "border-violet-500/50 bg-violet-500/10 text-slate-200"
                      : "border-slate-800 bg-slate-900/40 text-slate-500")
                  }
                >
                  <span className={"block text-2xl " + (has ? "" : "grayscale opacity-40")} aria-hidden>{icon}</span>
                  <span className="mt-1 block font-semibold">{name}</span>
                  <span className="block text-[11px] leading-tight">{has ? "earned" : how}</span>
                </li>
              );
            })}
          </ul>
        </CardContent>
      </Card>

      {/* Practice that pays: arcade + drill */}
      <Card>
        <CardHeader>
          <CardTitle>🕹️ Keep the streak alive</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-3 text-sm text-slate-400">
          <span>
            {summary.drill.days > 0
              ? `Drill streak: ${summary.drill.days} day${summary.drill.days === 1 ? "" : "s"} ⚡ — keep it running.`
              : "No drill streak yet — ten questions a day keeps forgetting away."}
          </span>
          <Link className="rounded-lg border border-slate-700 px-3 py-1.5 font-semibold text-slate-200 hover:border-violet-500/60 hover:text-violet-200" href="/drill">
            Today&apos;s Drill ⚡
          </Link>
          <Link className="rounded-lg border border-slate-700 px-3 py-1.5 font-semibold text-slate-200 hover:border-violet-500/60 hover:text-violet-200" href="/arcade">
            The Arcade 🕹️
          </Link>
        </CardContent>
      </Card>

      {/* Learning paths progress */}
      <Card>
        <CardHeader>
          <CardTitle>🧭 Learning paths</CardTitle>
        </CardHeader>
        <CardContent>
          <PathProgress />
        </CardContent>
      </Card>

      {/* Per-course progress */}
      <Card>
        <CardHeader>
          <CardTitle>Courses</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {Object.entries(perCourse).map(([courseId, pct]) => {
            const course = BY_ID[courseId];
            if (!course) return null;
            const total = LESSON_IDS[courseId]?.length ?? 0;
            return (
              <div key={courseId}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <Link className="font-semibold text-slate-200 hover:text-white" href={`/courses/${courseId}`}>
                    {course.icon} {course.title}
                  </Link>
                  <span className="text-xs text-slate-500 tabular-nums">{pct}%</span>
                </div>
                <Progress value={pct} barClassName={pct === 100 ? "bg-teal-400" : undefined} />
                <p className="mt-1 text-[11px] text-slate-500">{total} lessons + capstone</p>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Certificates (signed-in) */}
      <Show when="signed-in">
        <CertificatesCard />
      </Show>
      <Show when="signed-out">
        <Card>
          <CardContent className="pt-5 text-sm text-slate-400">
            Certificates live in your account. As a guest, your progress is safe in this
            browser — <strong className="text-slate-300">sign up and it merges in with one click, nothing lost.</strong>
          </CardContent>
        </Card>
      </Show>

      {/* Export / import / reset */}
      <Card>
        <CardHeader>
          <CardTitle>Your data</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-3">
          <Button variant="ghost" size="sm" onClick={doExport}>⬇ Export JSON</Button>
          <Button variant="ghost" size="sm" onClick={() => fileRef.current?.click()}>⬆ Import JSON</Button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void doImport(f);
              e.target.value = "";
            }}
          />
          <Button variant="danger" size="sm" onClick={doReset}>
            {confirmReset === 0 ? "Reset progress" : "Really reset — click again"}
          </Button>
          <span className="text-xs text-slate-500">Export works for guests and accounts; the old Streamlit app&apos;s export imports too.</span>
          {notice && <p role="status" className="w-full text-sm text-slate-300">{notice}</p>}
        </CardContent>
      </Card>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-2">
      <p className="text-base font-bold tabular-nums text-slate-100">{value}</p>
      <p className="text-[11px] uppercase tracking-wide text-slate-500">{label}</p>
    </div>
  );
}

function XPRing({ percent, icon }: { percent: number; icon: string }) {
  const size = 84;
  const r = 36;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`Level progress ${percent}%`}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--gm-line)" strokeWidth="8" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="var(--gm-accent)"
        strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray={`${(percent / 100) * c} ${c}`}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      <text x="50%" y="54%" textAnchor="middle" fontSize="26" aria-hidden>
        {icon}
      </text>
    </svg>
  );
}

function CertificatesCard() {
  const [certs, setCerts] = React.useState<Array<{ code: string; courseId: string; name: string; issuedAt: string }> | null>(null);
  React.useEffect(() => {
    fetch("/api/certificates", { method: "GET" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setCerts(d?.certificates ?? []))
      .catch(() => setCerts([]));
  }, []);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Certificates</CardTitle>
      </CardHeader>
      <CardContent>
        {certs === null ? (
          <p className="text-sm text-slate-400" role="status">Loading…</p>
        ) : certs.length === 0 ? (
          <p className="text-sm text-slate-400">
            None yet — finish a course (all lessons + capstone) and claim it from the course page.
          </p>
        ) : (
          <ul className="space-y-2">
            {certs.map((c) => (
              <li key={c.code} className="flex items-center gap-3 text-sm">
                <Badge tone="teal">{BY_ID[c.courseId]?.title ?? c.courseId}</Badge>
                <span className="text-slate-400">issued {c.issuedAt.slice(0, 10)}</span>
                <Link className="ml-auto text-violet-300 underline" href={`/certificates/${c.code}`}>
                  verify ↗
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
