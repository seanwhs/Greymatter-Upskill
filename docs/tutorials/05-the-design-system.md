# Part 05 — The Design System
**Series:** Building Greymatter Upskill · [← Prev](04-the-app-router-shell.md) · [Next →](06-course-and-lesson-pages.md) · **Build:** ~45 min

## What you'll build
The visual foundation: Tailwind v4 theme tokens, the shadcn/ui primitives this app actually needs, and the accessibility baseline that v1.0 treats as a release gate.

## 1. Palette with a memory

Dark-first, carrying the Streamlit build's identity so returning learners feel at home:

```css
/* app/globals.css (theme tokens) */
:root {
  --bg: #0E1117;          /* deep slate */
  --panel: #161B26;
  --accent: #8B7CF6;      /* violet — carried over */
  --accent-2: #2DD4BF;    /* teal — carried over */
  --text: #E6E9F0;
  --dim: #9AA3BD;
}
@media (prefers-color-scheme: light) { /* light variants; certificate uses light surface */ }
```

Contrast is checked for WCAG 2.1 AA on both dark surfaces and the light certificate surface. `prefers-reduced-motion` collapses XP celebrations to static state changes.

## 2. shadcn/ui — owned code, not node_modules

```bash
npx shadcn@latest init && npx shadcn@latest add button card radio-group \
  progress badge dialog tabs sonner select input-label tooltip
```

Components land in `components/ui/` as source you own. Radix primitives underneath carry the a11y logic (focus traps, keyboard handling, ARIA wiring) that is expensive to hand-roll.

## 3. The app component inventory

| Component | Kind | Job |
|---|---|---|
| `course-card` | RSC | Difficulty chip, duration, path tags, progress bar (works for guests) |
| `lesson-shell` | RSC | Objectives, markdown renderer, code-block cards, key points |
| `code-block-card` | RSC + client button | Language chip, hint, **Run** → playground handoff |
| `quiz-engine` | client | Part 07 |
| `progress-ring` / `xp-bar` | client | Optimistic XP UI (Part 09) |
| `playground/{python,web,nn}-island` | client | Parts 10–11 |
| `badge-grid`, `streak-flame` | client | Derived stats display |

## 4. The markdown body renderer

Lesson bodies are markdown with `##` sections, tables, and lists (no H1 — the validator enforces it). Render with a small, fixed pipeline (`marked` + `dompurify`-equivalent server-side, or `react-markdown`), styled through Tailwind typography. Lesson prose must never execute anything — content is data, rendered as text.

## 5. Accessibility baseline (the gate, not the backlog)

- Full keyboard operability: quiz radio groups, playground controls, dialogs, export/import.
- Visible focus rings everywhere (`:focus-visible` token, never removed).
- Playground outputs are live regions (`aria-live="polite"`) so results are announced.
- Landmarks: `header/nav/main/footer`; one `h1` per page (lesson title), section `h2`s mirror the body's `##`s.
- Empty states describe what will appear ("Complete your first lesson to light this badge") — never shame the guest.

## Verify your work
- [ ] Theme tokens compile; dark and light both pass contrast spot-checks.
- [ ] The chosen shadcn primitives render inside a demo route you will delete.
- [ ] Keyboard-only pass: tab through the landing page and a placeholder lesson — every control reachable, focus visible.
- [ ] `prefers-reduced-motion: reduce` freezes all animations (test in devtools rendering tab).
- [ ] No component under `components/app/` imports `@/db` or `@/lib/auth` (grep to confirm).

## Gotchas
- **shadcn init on Tailwind v4:** accept the new CSS-variables theme format; the old `tailwind.config` theme path fights v4.
- **Don't theme-ize content colors:** course `color` hexes come from the content modules and must not be rewritten by the theme layer.
