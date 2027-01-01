# Animated diagrams

Diagram data lives in `content/diagrams.ts`, keyed by lesson id. Each has a `title`, a row of `nodes`, and `steps` of `[active node index, command, note]`.

To add one, add an entry; the lesson page renders it with `components/diagram/step-diagram.tsx`.

Keep each node label unique. Playback starts paused, and movement is disabled for readers who prefer reduced motion.
