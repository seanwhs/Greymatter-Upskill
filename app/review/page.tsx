import type { Metadata } from "next";
import { COURSES } from "@/content";
import { ReviewClient, type Question } from "@/components/study/review-client";

export const metadata: Metadata = { title: "Review" };

export default function ReviewPage() {
  const questions: Question[] = COURSES.flatMap((c) =>
    c.units.flatMap((u) =>
      u.lessons.flatMap((l) =>
        l.quiz.map((q, i) => ({
          id: `${l.id}:${i}`,
          course: c.title,
          href: `/courses/${c.id}/${l.id}`,
          q: q.q,
          options: q.options,
          answer: q.answer,
          explain: q.explain,
        })),
      ),
    ),
  );
  return <ReviewClient questions={questions} />;
}
