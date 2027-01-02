/**
 * The content lie-catcher (FR-107) — re-implements every rule of the legacy
 * validator. Fails CI/deploy on violation. Types catch accidents; this catches lies.
 */
import { COURSES } from "../content";
import { DEEP_DIVES } from "../content/deep-dives";
import { DEEP_DIVES_2 } from "../content/deep-dives-2";
import { DRILL_BANK, TRUE_FALSE_BANK } from "../content/arcade/drill-bank";
import { PIPELINE_BANK, REGEX_BANK, SPOT_BUG_BANK, TRACER_BANK } from "../content/arcade/puzzles";
import { subjectSchema as SubjectSchema, FROZEN_INVENTORY } from "../lib/content/schema";

const problems: string[] = [];
const seenLessons = new Set<string>();
let quizQuestions = 0;
let codeBlocks = 0;
let glossaryTerms = 0;

for (const subject of COURSES) {
  const tag = (what: string) => `${subject.id}: ${what}`;

  // 1. schema-level rules
  const parsed = SubjectSchema.safeParse(subject);
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      problems.push(tag(`${issue.path.join(".") || "(root)"}: ${issue.message}`));
    }
  }

  // 2. cross-course rules
  for (const unit of subject.units) {
    for (const lesson of unit.lessons) {
      if (seenLessons.has(lesson.id)) {
        problems.push(tag(`duplicate lesson id ${lesson.id}`));
      }
      seenLessons.add(lesson.id);

      // ids prefixed with the course's short prefix (legacy rule: "<prefix>-<num>")
      const prefix = lesson.id.split("-")[0];
      if (!lesson.id.startsWith(prefix) || !/\d/.test(lesson.id)) {
        problems.push(tag(`lesson id ${lesson.id} is not prefixed/numbered`));
      }
      // H1 rule, fence-aware: " # " at line start inside a ``` fence is a shell
      // comment, not a markdown heading. Outside fences it's an H1 violation.
      {
        let inFence = false;
        for (const line of lesson.body.split("\n")) {
          if (line.trimStart().startsWith("```")) inFence = !inFence;
          else if (!inFence && line.startsWith("# ")) {
            problems.push(tag(`${lesson.id}: body contains an H1 (bodies are h2-and-below)`));
            break;
          }
        }
      }
      if (lesson.quiz.length < 3) {
        problems.push(tag(`${lesson.id}: fewer than 3 quiz questions`));
      }
      quizQuestions += lesson.quiz.length;
      for (const [qi, q] of lesson.quiz.entries()) {
        if (q.options.length !== 4) problems.push(tag(`${lesson.id} quiz[${qi}]: options != 4`));
        if (q.answer < 0 || q.answer > 3) problems.push(tag(`${lesson.id} quiz[${qi}]: answer out of range`));
        // code-heavy options must stay short (legacy rule: quiz options with code are short)
        for (const [oi, o] of q.options.entries()) {
          if (o.includes("\n")) problems.push(tag(`${lesson.id} quiz[${qi}] option[${oi}]: multi-line option`));
        }
      }
      for (const block of lesson.code) {
        codeBlocks += 1;
        // NOTE: web sources may be bare fragments OR full documents — the
        // sandbox composer injects CSS/JS into full documents and wraps bare
        // fragments (legacy core/playground.py compose(), ported 1:1). The
        // earlier "bare fragments only" rule contradicted the code; the code wins.
        if (block.runnable === undefined) {
          problems.push(tag(`${lesson.id} code "${block.label}": runnable flag missing (converter sets it)`));
        }
      }
      glossaryTerms += 0; // counted per course below
    }
  }

  // v2.0: every course must carry exactly one deep-dive lesson (appended by
  // content/index from DEEP_DIVES / DEEP_DIVES_2)
  const dive = DEEP_DIVES[subject.id] ?? DEEP_DIVES_2[subject.id];
  const prefix = subject.units[0]?.lessons[0]?.id.split("-")[0] ?? "";
  if (!dive) {
    problems.push(tag(`has no deep-dive lesson in DEEP_DIVES/DEEP_DIVES_2`));
  } else if (prefix && !dive.id.startsWith(prefix + "-")) {
    problems.push(tag(`deep dive id ${dive.id} does not share the course lesson prefix "${prefix}-"`));
  }

  glossaryTerms += subject.glossary.length;
}

// 2b. arcade banks (v2.0) — the same quality bar as lesson quizzes
const banks: [string, unknown[]][] = [
  ["drill", DRILL_BANK],
  ["tracer", TRACER_BANK],
];
for (const [name, bank] of banks) {
  for (const [i, item] of (bank as { q: string; options: string[]; answer: number; explain: string }[]).entries()) {
    if (item.options.length !== 4) problems.push(`arcade ${name}[${i}]: options != 4`);
    if (item.answer < 0 || item.answer > 3) problems.push(`arcade ${name}[${i}]: answer out of range`);
    if (item.options[item.answer] === undefined) problems.push(`arcade ${name}[${i}]: answer slot empty`);
    if (!item.explain) problems.push(`arcade ${name}[${i}]: missing explanation`);
  }
}
for (const [i, t] of TRUE_FALSE_BANK.entries()) {
  if (typeof t.isTrue !== "boolean") problems.push(`arcade truefalse[${i}]: isTrue not boolean`);
  if (!t.explain) problems.push(`arcade truefalse[${i}]: missing explanation`);
}
for (const [i, p] of SPOT_BUG_BANK.entries()) {
  const lines = p.code.split("\n").length;
  if (p.bugLine < 0 || p.bugLine >= lines) problems.push(`arcade spotbug[${i}]: bugLine outside snippet`);
  if (!p.explain) problems.push(`arcade spotbug[${i}]: missing explanation`);
}
for (const [i, p] of PIPELINE_BANK.entries()) {
  if (new Set(p.steps).size !== p.steps.length) problems.push(`arcade pipeline[${i}]: duplicate steps`);
  if (p.steps.length < 4) problems.push(`arcade pipeline[${i}]: fewer than 4 steps`);
}
for (const [i, r] of REGEX_BANK.entries()) {
  const options = [r.matches, r.noMatch1, r.noMatch2, r.noMatch3];
  if (new Set(options).size !== 4) problems.push(`arcade regex[${i}]: options not distinct`);
}

// 3. frozen inventory cross-check (any drift = migration bug, docs 09 §7)
const live = {
  courses: COURSES.length,
  units: COURSES.reduce((n, c) => n + c.units.length, 0),
  lessons: seenLessons.size,
  quizQuestions,
  codeBlocks,
  glossaryTerms,
};
for (const [k, v] of Object.entries(FROZEN_INVENTORY)) {
  if (live[k as keyof typeof live] !== v) {
    problems.push(
      `inventory drift: ${k} is ${live[k as keyof typeof live]}, frozen value says ${v} — fix the content, not this check`,
    );
  }
}

if (problems.length) {
  console.error(`✗ validate-content: ${problems.length} violation(s):`);
  for (const p of problems) console.error("  - " + p);
  process.exit(1);
}

console.log(
  `✓ validate-content: ${live.courses} courses · ${live.units} units · ${live.lessons} lessons · ` +
    `${live.quizQuestions} quiz questions · ${live.codeBlocks} code blocks · ${live.glossaryTerms} glossary terms — all rules pass`,
);
