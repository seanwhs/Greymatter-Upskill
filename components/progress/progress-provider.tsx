"use client";

import * as React from "react";
import { useAuthState } from "@/components/auth/auth-shim";

import { LESSON_IDS } from "@/content/lesson-ids";
import {
  addGames,
  addMath,
  addPlayRun,
  completeDailyDrill,
  completeLesson,
  completeQuiz,
  emptySnapshot,
  subjectProgress,
  summarize,
  type Snapshot,
  type Summary,
} from "@/lib/progress/engine";
import {
  clearGuestSnapshot,
  guestStorageAvailable,
  loadGuestSnapshot,
  saveGuestSnapshot,
} from "@/lib/progress/local-store";

export type MergeState =
  | { kind: "idle" }
  | { kind: "offer"; lessonCount: number }
  | { kind: "merging" }
  | { kind: "done"; lessonsMoved: number; quizzesMoved: number; xpMoved: number }
  | { kind: "error"; message: string };

type ProgressContextValue = {
  ready: boolean;
  signedIn: boolean;
  storageDisabled: boolean;
  snapshot: Snapshot;
  summary: Summary;
  perCourse: Record<string, number>;
  mergeState: MergeState;
  completeLesson: (lessonId: string) => Promise<number>;
  completeQuiz: (quizId: string) => Promise<number>;
  addMath: (n: number) => Promise<number>;
  addGames: (wins: number) => Promise<number>;
  completeDailyDrill: () => Promise<number>;
  addPlayRun: () => Promise<void>;
  refresh: () => Promise<void>;
  offerMerge: () => void;
  doMerge: () => Promise<void>;
  dismissMerge: () => void;
};

const ProgressContext = React.createContext<ProgressContextValue | null>(null);

export function useProgress(): ProgressContextValue {
  const ctx = React.useContext(ProgressContext);
  if (!ctx) throw new Error("useProgress must be used inside <ProgressProvider>");
  return ctx;
}

const EMPTY_SUMMARY = summarize(emptySnapshot());

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const { isSignedIn: clerkSignedIn, userId } = useAuthState();
  const isSignedIn = clerkSignedIn && Boolean(userId);
  const [ready, setReady] = React.useState(false);
  const [snapshot, setSnapshot] = React.useState<Snapshot>(emptySnapshot());
  const [mergeState, setMergeState] = React.useState<MergeState>({ kind: "idle" });
  const [storageDisabled, setStorageDisabled] = React.useState(false);
  const signedIn = Boolean(isSignedIn && userId);
  const mergeCheckedFor = React.useRef<string | null>(null);

  const apply = React.useCallback((next: Snapshot) => {
    setSnapshot(next);
    if (!signedIn) saveGuestSnapshot(next);
  }, [signedIn]);

  // initial load + signed-in refresh
  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      if (signedIn) {
        const res = await fetch("/api/progress/summary", { cache: "no-store" });
        if (!cancelled) {
          if (res.ok) {
            const data = (await res.json()) as Summary & {
              perCourse: Record<string, number>;
            };
            // rebuild a snapshot mirror from server rows (xp authoritative)
            const snap = emptySnapshot();
            snap.xp = data.xp;
            snap.streak = { last: "", days: data.streak.days };
            snap.math = data.math;
            snap.playRuns = data.playRuns;
            snap.games = data.games ?? 0;
            snap.drill = data.drill ?? { last: "", days: 0 };
            setSnapshot(snap);
          }
          setReady(true);
        }
        // guest merge offer (FR-404): once per sign-in, when local progress exists
        if (!cancelled && userId && mergeCheckedFor.current !== userId) {
          mergeCheckedFor.current = userId;
          const ls = loadGuestSnapshot();
          const n = ls.ok ? Object.keys(ls.snapshot.completed).length : 0;
          if (ls.ok && n > 0) setMergeState({ kind: "offer", lessonCount: n });
        }
      } else {
        const ls = loadGuestSnapshot();
        if (!cancelled) {
          if (!ls.ok && ls.reason === "disabled") setStorageDisabled(true);
          if (ls.ok) setSnapshot(ls.snapshot);
          setReady(true);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [signedIn, userId]);

  // ---- guest mutations: engine + persisted; server mutations: optimistic + reconcile
  const completeLessonFn = React.useCallback(
    async (lessonId: string) => {
      const before = snapshot.xp;
      const next = completeLesson(snapshot, lessonId);
      apply(next);
      const optimistic = next.xp - before;
      if (!signedIn) return optimistic;
      const res = await fetch("/api/progress/lesson", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId }),
      });
      if (!res.ok) return optimistic; // offline-tolerant: idempotent retry later
      const { xpAwarded } = (await res.json()) as { xpAwarded: number };
      if (xpAwarded !== optimistic) {
        setSnapshot((s) => ({ ...s, xp: s.xp + (xpAwarded - optimistic) }));
      }
      return xpAwarded;
    },
    [snapshot, apply, signedIn],
  );

  const completeQuizFn = React.useCallback(
    async (quizId: string) => {
      const before = snapshot.xp;
      const next = completeQuiz(snapshot, quizId);
      apply(next);
      const optimistic = next.xp - before;
      if (!signedIn) return optimistic;
      const res = await fetch("/api/progress/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quizId }),
      });
      if (!res.ok) return optimistic;
      const { xpAwarded } = (await res.json()) as { xpAwarded: number };
      if (xpAwarded !== optimistic) {
        setSnapshot((s) => ({ ...s, xp: s.xp + (xpAwarded - optimistic) }));
      }
      return xpAwarded;
    },
    [snapshot, apply, signedIn],
  );

  const addMathFn = React.useCallback(
    async (n: number) => {
      const before = snapshot.xp;
      const next = addMath(snapshot, n);
      apply(next);
      const optimistic = next.xp - before;
      if (!signedIn) return optimistic;
      const res = await fetch("/api/progress/math", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ count: n }),
      });
      if (!res.ok) return optimistic;
      const { xpAwarded } = (await res.json()) as { xpAwarded: number };
      if (xpAwarded !== optimistic) {
        setSnapshot((s) => ({ ...s, xp: s.xp + (xpAwarded - optimistic) }));
      }
      return xpAwarded;
    },
    [snapshot, apply, signedIn],
  );

  const addGamesFn = React.useCallback(
    async (wins: number) => {
      const before = snapshot.xp;
      const next = addGames(snapshot, wins);
      apply(next);
      const optimistic = next.xp - before;
      if (!signedIn) return optimistic;
      const res = await fetch("/api/progress/game", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "game", wins }),
      });
      if (!res.ok) return optimistic;
      const { xpAwarded } = (await res.json()) as { xpAwarded: number };
      if (xpAwarded !== optimistic) {
        setSnapshot((s) => ({ ...s, xp: s.xp + (xpAwarded - optimistic) }));
      }
      return xpAwarded;
    },
    [snapshot, apply, signedIn],
  );

  const completeDailyDrillFn = React.useCallback(async () => {
    const next = completeDailyDrill(snapshot);
    const changed = next.drill.last !== snapshot.drill.last;
    apply(next);
    if (!signedIn || !changed) return next.xp - snapshot.xp;
    const res = await fetch("/api/progress/game", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "drill" }),
    });
    if (!res.ok) return next.xp - snapshot.xp;
    const { xpAwarded } = (await res.json()) as { xpAwarded: number };
    if (xpAwarded !== next.xp - snapshot.xp) {
      setSnapshot((s) => ({ ...s, xp: s.xp + (xpAwarded - (next.xp - snapshot.xp)) }));
    }
    return xpAwarded;
  }, [snapshot, apply, signedIn]);

  const addPlayRunFn = React.useCallback(async () => {
    const next = addPlayRun(snapshot);
    apply(next);
    if (signedIn) {
      fetch("/api/progress/play", { method: "POST" }).catch(() => {});
    }
  }, [snapshot, apply, signedIn]);

  const refresh = React.useCallback(async () => {
    if (signedIn) {
      const res = await fetch("/api/progress/summary", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as Summary;
        setSnapshot((s) => ({
          ...s,
          xp: data.xp,
          streak: data.streak,
          math: data.math,
          playRuns: data.playRuns,
          games: data.games ?? s.games,
          drill: data.drill ?? s.drill,
        }));
      }
    } else {
      const ls = loadGuestSnapshot();
      if (ls.ok) setSnapshot(ls.snapshot);
    }
  }, [signedIn]);

  const doMerge = React.useCallback(async () => {
    const ls = loadGuestSnapshot();
    if (!ls.ok) {
      setMergeState({ kind: "idle" });
      return;
    }
    setMergeState({ kind: "merging" });
    const res = await fetch("/api/progress/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ progress: ls.snapshot }),
    });
    if (!res.ok) {
      setMergeState({ kind: "error", message: "Merge failed — your local progress is safe. Try again." });
      return;
    }
    const { report } = (await res.json()) as {
      report: { lessonsMoved: number; quizzesMoved: number; xpMoved: number };
    };
    clearGuestSnapshot();
    setMergeState({ kind: "done", ...report });
    await refresh();
  }, [refresh]);

  const value: ProgressContextValue = {
    ready,
    signedIn,
    storageDisabled,
    snapshot,
    summary: summarize(snapshot),
    perCourse: perCourseOf(snapshot),
    mergeState,
    completeLesson: completeLessonFn,
    completeQuiz: completeQuizFn,
    addMath: addMathFn,
    addGames: addGamesFn,
    completeDailyDrill: completeDailyDrillFn,
    addPlayRun: addPlayRunFn,
    refresh,
    offerMerge: () => setMergeState({ kind: "offer", lessonCount: Object.keys(snapshot.completed).length }),
    doMerge,
    dismissMerge: () => setMergeState({ kind: "idle" }),
  };

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

/** Client-safe per-course progress (uses the tiny generated id map). */
export function perCourseOf(s: Snapshot): Record<string, number> {
  return Object.fromEntries(
    Object.entries(LESSON_IDS).map(([courseId, ids]) => [courseId, subjectProgress(s, ids)]),
  );
}

export { guestStorageAvailable };
