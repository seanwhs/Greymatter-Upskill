# Content schema — the authoring contract

Every course is a TypeScript module in `content/` exporting one `SUBJECT: Subject`
typed against `lib/content/schema.ts` (Zod). `npm run validate` enforces every
rule below and fails CI on violation — **the lie-catcher**. Files are
AUTO-GENERATED from the legacy Streamlit dicts by
`python3 -I scripts/convert_content.py`; regenerate, don't hand-edit.

```ts
SUBJECT = {
  id: "python",            // snake_case, matches the module name
  title, icon (emoji), tagline, color (#hex),
  difficulty: "Beginner | Beginner → Intermediate | ...",
  duration: "≈ 10 hours",
  description,             // course header
  prereqs: [...], outcomes: [4+ skills],
  path_tags: ["code" | "data" | "ai" | "math"],
  units: [                 // ≥ 4 units
    { title, blurb,
      lessons: [           // ≥ 3 quiz questions per lesson, exactly 4 options
        { id: "py-101",    // globally unique, "<prefix>-<num>"
          title, minutes, objectives: [2+],
          body: "markdown, ## sections, tables, lists — NO H1",
          code: [        // 0–2 blocks
            { lang: "python|python-data|html|css|js|ts|shell|git|sql|docker|yaml",
              label, source, hint, runnable: true|false } ],
          key_points: [3+], practice: [...],
          quiz: [ { q, options: [4], answer: 0..3, explain } ] } ] } ],
  capstone: { title, brief, checklist: [5+] },
  glossary: [[term, definition]],   // ≥ 12 terms
  cheatsheet: "markdown",
  practice_engine: "math",          // math_foundations only
}
```

Rules enforced by `npm run validate`:
- lesson ids unique across the whole site, prefixed and numbered;
- ≥ 4 units, ≥ 3 quiz questions/lesson, exactly 4 options, 0 ≤ answer < 4;
- quiz options never multi-line (code-heavy options stay short);
- valid code languages; web (`html`) sources may be bare fragments or full
  documents (the sandbox composer injects CSS/JS either way — legacy behavior kept);
- bodies non-empty, no H1; glossary ≥ 12; capstone checklist ≥ 5;
 - **the frozen inventory must match exactly** (currently 34 courses · 136 units ·
   311 lessons · 933 quiz questions · 202 code blocks · 493 glossary terms — see
   `FROZEN_INVENTORY` in `lib/content/schema.ts`, which is the live authority).

Legacy rule kept: a `python` (lite) snippet whose source mentions
numpy/pandas/sklearn/matplotlib is auto-boosted to `python-data` at the playground.
TensorFlow code blocks carry `runnable: false` (WASM limitation) — set by the converter.

Display-only block languages (`ts`, `shell`, `git`, `sql`, `docker`, `yaml`) have no
browser runtime; they must set `runnable: false` and a short `note` telling the learner
where to run them. The lesson card renders `note` in place of the TensorFlow default.
