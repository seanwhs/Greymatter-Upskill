"use client";

/**
 * Guest progress store — localStorage under a versioned envelope.
 * Accepts the legacy Streamlit export format on import; rejects junk with a
 * readable error and never silently resets.
 */
import {
  emptySnapshot,
  normalizeSnapshot,
  type Snapshot,
} from "./engine";

const KEY = "gm.progress.v1";
const APP_ID = "greymatter-upskill";

export type LoadResult =
  | { ok: true; snapshot: Snapshot }
  | { ok: false; reason: "disabled" }
  | { ok: false; reason: "corrupt"; detail: string };

function storage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null; // private mode / hardened browsers
  }
}

export function loadGuestSnapshot(): LoadResult {
  const ls = storage();
  if (!ls) return { ok: false, reason: "disabled" };
  try {
    const raw = ls.getItem(KEY);
    if (!raw) return { ok: true, snapshot: emptySnapshot() };
    const env = JSON.parse(raw) as Record<string, unknown>;
    if (env.app !== APP_ID) {
      return { ok: false, reason: "corrupt", detail: "unknown envelope app id" };
    }
    return { ok: true, snapshot: normalizeSnapshot(env.progress) };
  } catch (e) {
    return { ok: false, reason: "corrupt", detail: e instanceof Error ? e.message : String(e) };
  }
}

export function saveGuestSnapshot(s: Snapshot): { ok: boolean; reason?: "disabled" } {
  const ls = storage();
  if (!ls) return { ok: false, reason: "disabled" };
  ls.setItem(KEY, JSON.stringify({ app: APP_ID, v: 1, progress: s }));
  return { ok: true };
}

export function clearGuestSnapshot(): void {
  storage()?.removeItem(KEY);
}

export function exportGuestSnapshot(s: Snapshot): string {
  return JSON.stringify({ app: APP_ID, v: 1, progress: s }, null, 2);
}

/** Import accepts the v1 envelope AND the legacy Streamlit export. */
export function parseImportPayload(raw: string): { ok: true; snapshot: Snapshot } | { ok: false; error: string } {
  try {
    const env = JSON.parse(raw) as Record<string, unknown>;
    if (env.app !== APP_ID) {
      return { ok: false, error: "This file is not a Greymatter Upskill progress export." };
    }
    const prog = env.progress ?? env; // legacy: {"app": ..., "progress": {...}}
    if (!prog || typeof prog !== "object") {
      return { ok: false, error: "The export file has no progress object." };
    }
    return { ok: true, snapshot: normalizeSnapshot(prog) };
  } catch (e) {
    return { ok: false, error: `Could not read the file: ${e instanceof Error ? e.message : String(e)}` };
  }
}

export function guestStorageAvailable(): boolean {
  return storage() !== null;
}
