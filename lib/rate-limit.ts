import "server-only";

/**
 * In-memory sliding-window rate limiter (free-tier posture, docs 05 §6).
 * Per-instance — bypassing it cannot corrupt data because every write is
 * idempotent; it protects Neon free-tier compute, not correctness.
 */
type Window = { hits: number[] };

const buckets = new Map<string, Window>();

export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  let w = buckets.get(key);
  if (!w) {
    w = { hits: [] };
    buckets.set(key, w);
  }
  w.hits = w.hits.filter((t) => now - t < windowMs);
  if (w.hits.length >= limit) return false;
  w.hits.push(now);
  // opportunistic cleanup to keep the map bounded
  if (buckets.size > 5000) {
    for (const [k, win] of buckets) {
      if (win.hits.every((t) => now - t >= windowMs)) buckets.delete(k);
    }
  }
  return true;
}

export const LIMITS = {
  progressWrite: { limit: 30, windowMs: 60_000 },
  import: { limit: 10, windowMs: 60_000 },
  certificates: { limit: 5, windowMs: 3_600_000 },
} as const;
