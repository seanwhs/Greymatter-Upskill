"use client";

import * as React from "react";

import { useProgress } from "@/components/progress/progress-provider";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioItem } from "@/components/ui/radio-group";
import type { QuizItem } from "@/lib/content/schema";

const LETTERS = ["A", "B", "C", "D"] as const;

export function QuizEngine({ lessonId, quiz }: { lessonId: string; quiz: QuizItem[] }) {
  const { completeQuiz } = useProgress();
  const [answers, setAnswers] = React.useState<(number | null)[]>(quiz.map(() => null));
  const [checked, setChecked] = React.useState(false);
  const [banner, setBanner] = React.useState<string | null>(null);
  const quizId = `${lessonId}:quiz`; // derived id — stable forever (docs 08 §1)
  const allAnswered = answers.every((a) => a !== null);
  const correct = quiz.filter((q, i) => answers[i] === q.answer).length;

  async function check() {
    if (!allAnswered) return;
    setChecked(true);
    const perfect = correct === quiz.length;
    if (!perfect) {
      setBanner(`${correct}/${quiz.length} — read the explanations above and try again.`);
      return;
    }
    const xpAwarded = await completeQuiz(quizId);
    setBanner(
      xpAwarded > 0
        ? `🎉 Perfect score — ${quiz.length}/${quiz.length}! +${xpAwarded} XP`
        : `🎉 Perfect score — ${quiz.length}/${quiz.length}! (XP already earned)`,
    );
  }

  function retake() {
    setAnswers(quiz.map(() => null));
    setChecked(false);
    setBanner(null);
  }

  return (
    <section aria-label="Lesson quiz" className="mt-8 rounded-xl border border-slate-700/60 bg-slate-900/60 p-5">
      <h3 className="font-bold text-slate-100">🎯 Check yourself</h3>
      <ol className="mt-4 space-y-6">
        {quiz.map((item, qi) => {
          const ok = checked && answers[qi] === item.answer;
          return (
            <li key={qi}>
              <fieldset>
                <legend className="mb-2 text-sm font-semibold text-slate-200">
                  Q{qi + 1}. {item.q}
                </legend>
                <RadioGroup
                  value={answers[qi] === null ? undefined : String(answers[qi])}
                  onValueChange={(v) => {
                    const next = [...answers];
                    next[qi] = Number(v);
                    setAnswers(next);
                    setChecked(false);
                    setBanner(null);
                  }}
                  aria-label={`Question ${qi + 1}`}
                >
                  {item.options.map((opt, oi) => (
                    <RadioItem key={oi} value={String(oi)}>
                      <strong className="mr-1 text-slate-400">{LETTERS[oi]}.</strong>
                      {opt}
                    </RadioItem>
                  ))}
                </RadioGroup>
                {checked && (
                  <p
                    role="status"
                    className={
                      "mt-3 rounded-lg border px-4 py-3 text-sm leading-relaxed " +
                      (ok
                        ? "border-teal-500/40 bg-teal-500/10 text-teal-200"
                        : "border-red-500/40 bg-red-500/10 text-red-200")
                    }
                  >
                    <strong>{ok ? "✅ Correct." : `❌ Not quite — answer: ${LETTERS[item.answer]}. ${item.options[item.answer]}`}</strong>
                    <br />
                    {item.explain}
                  </p>
                )}
              </fieldset>
            </li>
          );
        })}
      </ol>
      <div className="mt-5 flex items-center gap-3">
        <Button onClick={check} disabled={!allAnswered || (checked && correct === quiz.length)}>
          Check answers
        </Button>
        {checked && correct < quiz.length && (
          <Button variant="ghost" onClick={retake}>
            ⟲ Retake
          </Button>
        )}
        {banner && (
          <p role="status" className="text-sm font-semibold text-slate-300">
            {banner}
          </p>
        )}
      </div>
    </section>
  );
}
