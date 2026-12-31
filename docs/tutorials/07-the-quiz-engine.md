# Part 07 — The Quiz Engine
**Series:** Building Greymatter Upskill · [← Prev](06-course-and-lesson-pages.md) · [Next →](08-the-progress-engine.md) · **Build:** ~90 min

## What you'll build
The inline quiz: three questions, four options, instant verdicts with explanations, and the idempotent XP handoff for perfect scores.

## 1. The component

```tsx
// components/app/quiz/quiz-engine.tsx  ("use client")
export function QuizEngine({ lessonId, quiz }: { lessonId: string; quiz: QuizItem[] }) {
  const [answers, setAnswers] = useState<(number | null)[]>(quiz.map(() => null));
  const [checked, setChecked] = useState(false);
  const [xpMsg, setXpMsg] = useState<string | null>(null);
  const quizId = `${lessonId}:quiz`;          // derived id — stable forever
  const allAnswered = answers.every((a) => a !== null);

  async function check() {
    setChecked(true);
    const perfect = quiz.every((q, i) => answers[i] === q.answer);
    if (perfect) {
      const res = await fetch("/api/progress/quiz", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quizId }),
      });
      if (res.ok) {
        const { xpAwarded } = await res.json();
        setXpMsg(xpAwarded ? `🎉 Perfect — +${xpAwarded} XP` : "Perfect score (XP already earned)");
      }
    }
  }
  // render: radio groups → Check button (disabled until allAnswered)
  //         → per-question verdicts with q.explain → honest score banner
}
```

## 2. Grading stays client-side — the documented trade-off

| Server-side grading | Client-side (chosen) |
|---|---|
| Answer keys never ship | Keys ship in the bundle |
| Round trip per check | Instant, offline-capable |
| Spoofing impossible | Bounded: XP granted once per quiz id, ever |

v1.0 chooses instant feedback; the Security Architecture guide records this as threat T2 with the v1.1 escape hatch (server-side grading, hidden keys) if the platform ever issues stakes-bearing credentials. Gamification abuse ceiling: ten vanity points per quiz.

## 3. The endpoint (preview of Part 13's shape)

```ts
// app/api/progress/quiz/route.ts
export async function POST(req: Request) {
  const { userId } = await auth();                 // lib/auth.ts — never from the body
  if (!userId) return json({ error: "unauthenticated" }, 401);
  const { quizId } = await req.json();
  if (!quizExists(quizId)) return json({ error: "unknown quiz" }, 404);

  const inserted = await grantCompletion(userId, "quiz", quizId, XP.quiz); // idempotent
  return json({ xpAwarded: inserted ? XP.quiz : 0 });
}
```

Guests: the same button writes to the local store instead (Part 09) — identical UX, no fetch.

## 4. Feedback design — explanations are the product

- Per-question verdicts render the full `explain` text, styled like lesson prose (it was authored to teach the why).
- The banner is honest: `2/3 — read the explanations above and try again`.
- Retakes are unlimited; the XP response always reconciles the UI (`xpAwarded: 0` on replays — idempotency from the learner's side).

## 5. Accessibility

- Radio groups per question with visible labels (`Q1 · <question text>`), keyboard operable.
- Verdicts are `aria-live="polite"` so screen readers announce results.
- Celebration respects `prefers-reduced-motion`.

## Verify your work
- [ ] Check disabled until all three are answered; verdicts show explanations.
- [ ] Perfect score signed-in: response `{xpAwarded: 10}` the first time, `{xpAwarded: 0}` on every replay (re-run the fetch twice from the console to prove it).
- [ ] Perfect score as guest: XP lands in the local store, no network call.
- [ ] Keyboard-only pass: answer → check → read verdicts → retake.
- [ ] The quiz id in the POST body is derived (`<lessonId>:quiz`) — no separate id field anywhere.

## Gotchas
- **Don't store picked answers in the URL or localStorage** — quiz state is ephemeral session state, exactly like the original app.
- **Never trust the body's `userId`** (there isn't one; that is the point).
