# Part 10 — The Python Playground (Pyodide)
**Series:** Building Greymatter Upskill · [← Prev](09-guest-and-server-sync.md) · [Next →](11-the-web-and-neural-network-playgrounds.md) · **Build:** ~60 min

## What you'll build
A real CPython runtime in the browser: the Python island with lazy Pyodide loading, the data-science stack (numpy, pandas, matplotlib, scikit-learn), separate stdout/error surfaces, and the lesson handoff.

## 1. Lazy load, once per session

```ts
// components/app/playground/pyodide-runtime.ts  ("use client" module)
let runtimePromise: Promise<PyodideAPI> | null = null;

export function getRuntime(): Promise<PyodideAPI> {
  runtimePromise ??= (async () => {
    const pyodide = await loadPyodide({
      indexURL: "https://cdn.jsdelivr.net/pyodide/<pinned-version>/full/",
    });
    await pyodide.loadPackage(["numpy", "pandas", "matplotlib", "scikit-learn"]);
    return pyodide;
  })();
  return runtimePromise;
}
```

- **Pin the version** (the legacy build pinned 0.26.4; pin current stable and verify package availability on jsDelivr during the smoke pass). CDN drift should fail a check, not a learner.
- The island shows honest copy: "Loading Python… a few seconds, once per session" — measured, not optimistic.
- A visitor who never opens a playground never downloads it: the lesson route's network waterfall must stay clean.

## 2. Running code — stdout is not a traceback

```ts
const pyodide = await getRuntime();
pyodide.setStdout({ batched: (line) => pushOutput("log", line) });
pyodide.setStderr({ batched: (line) => pushOutput("error", line) });
try {
  await pyodide.runPythonAsync(source);
} catch (e) {
  pushOutput("error", String(e));           // styled distinctly — a traceback ≠ a log line
}
```

Matplotlib routes to an image surface (configure the Agg backend, ship the figure as PNG). Reset restores the editor's initial source; editor state lives in component state for the session.

## 3. The handoff

Lesson **Run** buttons (Part 06) navigate to `/playground?from=<courseId>/<lessonId>&lang=<lang>` with the source in the handoff store — pre-filled editor, "Back to lesson" affordance, and the right tab preselected. First successful run anywhere bumps `playRuns` via the progress store (the `play-1` badge).

## 4. Privacy by architecture

Learner code never leaves the browser. There is no endpoint that could receive it — the claim in the User Guide is enforced by the architecture, not by a policy promise.

## 5. Performance budget

| Event | Budget |
|---|---|
| Pyodide cold load (once/session) | measured; show real progress copy |
| Warm run (hello world) | < 1 s |
| Data-stack first import | honest "loading package" state |
| Lesson pages (no playground) | zero playground bytes |

## Verify your work
- [ ] Cold load happens once; a second island reuses the runtime.
- [ ] stdout and tracebacks render on separate styled surfaces.
- [ ] `import numpy, pandas, sklearn` works; a matplotlib figure renders as an image.
- [ ] Reset restores the initial source.
- [ ] Run a lesson's code block → playground opens pre-filled with a back-link.
- [ ] A page that never opens a playground downloads zero Pyodide bytes.
- [ ] Pinned version recorded in the repo; the smoke pass resolves the package set.

## Gotchas
- **Do not `eval` user code in page scope** — Pyodide runs WASM Python; the web island (next part) has its own sandbox.
- **Micropip installs** are possible but treat them as advanced; the curated four packages cover the whole data track.
