# Part 09 — Guest ↔ Server Sync
**Series:** Building Greymatter Upskill · [← Prev](08-the-progress-engine.md) · [Next →](10-the-python-playground-pyodide.md) · **Build:** ~60 min

## What you'll build
The guest experience (versioned localStorage, legacy-import compatible) and the lossless merge that fires at signup — the product's most important moment.

## 1. The guest store

```ts
// lib/progress/local-store.ts
const KEY = "gm.progress.v1";                       // versioned envelope

export function load(): Snapshot {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptySnapshot();
    const env = JSON.parse(raw);
    if (env.app === "greymatter-upskill" && env.v === 1) return normalize(env.progress);
    if (env.app === "greymatter-upskill") return normalize(env.progress); // legacy Streamlit export
    throw new Error("unknown envelope");
  } catch (e) {
    return corruptedSnapshot(e);   // readable error path — never a silent reset
  }
}

export function save(s: Snapshot) {
  localStorage.setItem(KEY, JSON.stringify({ app: "greymatter-upskill", v: 1, progress: s }));
}
```

The v1 envelope means future migrations read old snapshots and upgrade in place. The import path accepts the legacy Streamlit export (`{"app":"greymatter-upskill","progress":{…}}`), so learners carry their history across the re-platform.

**Failure modes:** storage disabled → read-only banner ("progress can't be saved in this browser"); corrupt JSON → validation error + explicit reset offer. Both are honest, neither is silent.

## 2. The merge endpoint

```ts
// app/api/progress/import/route.ts
export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) return json({ error: "unauthenticated" }, 401);
  const snapshot = parseGuestSnapshot(await req.json());   // validates; 422 if junk
  const report = await mergeSnapshot(userId, snapshot);    // one transaction
  return json(report);
}
```

Merge policy — field by field (docs 04 §6):

| Field | Policy | Why |
|---|---|---|
| lesson/quiz completions | union; each **new** insert awards its XP | progress never regresses |
| `math_count`, `play_runs` | max(local, server) | monotonic counters |
| xp | recomputed from merged rows | client numbers never trusted |
| streak | server clock logic, max(days) | server authoritative |
| certificates | untouched | verified artifact, never faked |

There are no overwrite rows because every field is a set (union) or monotonic counter (max) — which is exactly why merge is **idempotent**: importing the same snapshot twice is a no-op, so retries are always safe.

## 3. The merge moment (UI)

```
Sign-up completes → banner: "We found 14 saved lessons on this device —
bring them into your account?" → [Merge] → POST /api/progress/import
→ "Moved: 14 lessons, 11 quizzes, 210 XP. Nothing lost."
→ store switches to server-backed; local snapshot cleared.
```

The banner only appears when the local snapshot is non-empty. Hostile case: a forged snapshot with `xp: 99999` is accepted structurally, then its XP field is **ignored** — server XP is recomputed from rows.

## 4. Optimistic UI

The XP ring updates immediately on every progress action; the server response reconciles; failures toast with **retry** — safe because every write is idempotent. Guests never fetch; signed-in users never read localStorage for progress state.

## Verify your work
- [ ] Guest progress survives reload and browser restart.
- [ ] Export JSON → reimport → identical state.
- [ ] A legacy Streamlit export imports cleanly.
- [ ] Merge on a fresh account: union + max + recomputed XP, report copy matches what moved.
- [ ] Re-import the same snapshot: response is a no-op (fixpoint).
- [ ] Forged `xp` in the snapshot has zero effect on server XP.
- [ ] Storage-disabled and corrupt-JSON paths show their banners, never crash.

## Gotchas
- **Clearing local state after merge** must be deliberate — do it after the merge response lands, not before.
- **The envelope version is not cosmetic:** bump it only with a migration path for `v:1` readers.
