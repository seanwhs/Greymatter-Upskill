# Part 11 — The Web and Neural-Network Playgrounds
**Series:** Building Greymatter Upskill · [← Prev](10-the-python-playground-pyodide.md) · [Next →](12-math-practice-and-certificates.md) · **Build:** ~60 min

## What you'll build
The live HTML/CSS/JS sandbox (iframe `srcdoc` + console shim) and the hand-written neural-network trainer with a live visualization.

## 1. The web sandbox — an iframe done properly

```tsx
// components/app/playground/web-island.tsx  ("use client")
const sandboxed = (src: string) => ({ __html: src });

export function WebIsland({ initial }: { initial: string }) {
  const [source, setSource] = useState(initial);
  const [logs, setLogs] = useState<string[]>([]);
  return (
    <div className="grid two-col">
      <textarea value={source} onChange={(e) => setSource(e.target.value)} spellCheck={false} />
      <div>
        <iframe
          title="web-sandbox"
          sandbox="allow-scripts"        // NOT together with allow-same-origin
          srcDoc={source}
          aria-live="polite"
        />
        <ConsoleShim logs={logs} />      {/* log / warn / error, mirrored */}
      </div>
    </div>
  );
}
```

**Two rules that carry the security posture:**
1. `sandbox="allow-scripts"` without `allow-same-origin` — the rendered page cannot touch the app's cookies or storage.
2. The console shim runs **inside** the sandboxed frame and forwards `log/warn/error` via `postMessage`; the parent only renders what arrives.

Lesson sources may be **bare fragments or full documents** — the sandbox composer (ported 1:1 from legacy `compose()`) wraps fragments and injects CSS/JS into full documents.

## 2. Why there is no server here

Typing updates the iframe; nothing is ever sent to the network. This is the client-side doctrine applied literally — and it doubles as the security story: there is no server-side execution surface to attack.

## 3. The neural-network playground — backprop you can read

The trainer is a hand-written JS module: forward pass, backprop, SGD. No TensorFlow.js, no black boxes — the Machine Learning course's math and this source agree, on purpose.

```ts
// components/app/playground/nn/trainer.ts
export function createTrainer(seed: number) {
  const rng = mulberry32(seed);                     // deterministic init
  const net = initNetwork([2, 4, 1], rng);
  return {
    step(batch: Sample[]): Metrics {               // one SGD step → loss/accuracy
      const g = backprop(net, batch);
      sgd(net, g, /* lr */ 0.1);
      return { loss: lossOf(net, batch), acc: accuracyOf(net, batch) };
    },
  };
}
```

The UI trains on an interval, plots loss/accuracy on a small canvas, and exposes the seed — **the same seed reproduces the same run**, which the course text relies on ("set seed 7 and you will see exactly this"). Determinism is a teaching tool, inherited from the original Math Tutor.

## 4. Shared playground frame

All three islands share one `/playground` page with tabs (Python · Web · Neural network), a shared header for the lesson back-link, and one shared progress hook: any first successful run bumps `playRuns` (the `Hello, World 🧪` badge).

## Verify your work
- [ ] Typing in the web editor re-renders the iframe instantly; no network requests leave the page.
- [ ] `console.log/warn/error` from inside the iframe appear in the shim with distinct levels.
- [ ] With `sandbox="allow-scripts"`, the frame cannot read `document.cookie` of the parent (test it).
- [ ] A lesson HTML block opens the web island pre-filled; back-link returns to the lesson.
- [ ] NN trainer: same seed → identical metrics sequence across reloads.
- [ ] First successful run in any island fires the `play-1` badge exactly once.

## Gotchas
- **Never add `allow-same-origin` "to make things work"** — that combination is the classic sandbox escape.
- **The NN trainer is fixed code:** there is no user-code path into it, so no eval surface exists.
