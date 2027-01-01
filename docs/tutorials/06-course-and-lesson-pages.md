# Part 06 — Course and Lesson Pages
**Series:** Building Greymatter Upskill · [← Prev](05-the-design-system.md) · [Next →](07-the-quiz-engine.md) · **Build:** ~60 min

## What you'll build
The reading experience: course detail pages, the lesson page with objectives → body → code blocks → key points → practice → quiz, prev/next navigation, and the playground handoff.

## 1. Course detail page

```tsx
// app/(site)/courses/[courseId]/page.tsx  (RSC)
import { COURSES } from "@/content";
import { notFound } from "next/navigation";

export default async function CoursePage({ params }) {
  const course = COURSES.find((c) => c.id === params.courseId);
  if (!course) notFound();
  return (
    <article>
      <CourseHeader subject={course} />        {/* icon, tagline, difficulty, duration */}
      <OutcomesPrereqs subject={course} />
      <UnitList subject={course} />            {/* includes per-lesson completion state (island) */}
      <CapstoneTeaser subject={course} />
      <Glossary subject={course} />            {/* ≥12 terms */}
    </article>
  );
}
```

Zero DB imports. The completion state inside `UnitList` is a small client island fed by `ProgressProvider` (Part 08) — the page itself stays a Server Component.

## 2. The lesson page anatomy

```tsx
// app/(site)/courses/[courseId]/[lessonId]/page.tsx  (RSC)
export default async function LessonPage({ params }) {
  const { courseId, lessonId } = params;
  const { course, unit, lesson, prev, next } = findLesson(courseId, lessonId);
  return (
    <article className="lesson">
      <LessonMeta lesson={lesson} unit={unit} course={course} />
      <Objectives items={lesson.objectives} />
      <MarkdownBody source={lesson.body} />
      {lesson.code.map((b) => <CodeBlockCard key={b.label} block={b} courseId={courseId} lessonId={lesson.id} />)}
      <KeyPoints items={lesson.key_points} />
      <Practice items={lesson.practice} />
      <QuizMount lessonId={lesson.id} quiz={lesson.quiz} />   {/* Part 07 island */}
      <LessonNav prev={prev} next={next} />                    {/* never crosses courses */}
    </article>
  );
}
```

`findLesson` is a pure content-registry function (no DB). Prev/next never cross course boundaries — a learner finishing Unit 4 sees the course's capstone, not another course.

## 3. Code blocks are bridges

```tsx
// components/app/code-block-card.tsx (RSC; the Run button is a tiny client island)
export function CodeBlockCard({ block, courseId, lessonId }) {
  return (
    <figure className="code-card">
      <figcaption>
        <LangChip lang={block.lang} /> <span>{block.label}</span>
      </figcaption>
      <pre><code>{block.source}</code></pre>
      <Hint text={block.hint} />
      {block.runnable
        ? <RunButton source={block.source} lang={block.lang} href={`/playground?from=${courseId}/${lessonId}&lang=${block.lang}`} />
        : <NonRunnableNote reason="tensorflow" />}   {/* WASM limitation, one honest line */}
    </figure>
  );
}
```

**Run** hands the source to the matching playground, pre-filled (URL params or a handoff store). This is the most-used interaction in the product — zero re-typing, every time.

## 4. Completion state and XP

The **Mark lesson complete** button is a client island: guest → write to the local store; signed-in → `POST /api/progress/lesson`. Either way the XP ring updates optimistically and reconciles with the response (`xpAwarded: 15` first time, `0` after — idempotency the learner can feel).

## 5. Capstone and paths

`/courses/[courseId]/capstone` renders the brief + checklist (≥5 items, from the contract) and the +25 XP claim button, gated client-side by completion state and server-side at certificate time (Part 12). `/paths` renders the seven curated orderings (Software Developer, Data & ML, AI Explorer, Foundations First, The Full Brain) with per-step progress derived from the same completions data.

## Verify your work
- [ ] All 231 lesson routes render with real migrated content.
- [ ] Spot-check five lessons against the legacy source — word for word.
- [ ] Every runnable code block hands off to its playground correctly; TF blocks show the honest non-runnable note.
- [ ] Prev/next never cross courses; the unit list reflects completion.
- [ ] The lesson page performs zero DB queries (no `db` import anywhere in the render path).

## Gotchas
- **Don't parse code blocks out of the body:** they are structured contract data — the body never contains fences.
- **Lesson minutes and objectives** come from the module; hardcoding them in UI components is a schema lie waiting to happen.
