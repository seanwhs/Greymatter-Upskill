// Authoring kit — shared helpers for hand-written courses and deep dives.
// Kept separate so content:convert can't overwrite hand-authored modules.
// Quiz tuples are [question, right, wrong1, wrong2, wrong3, explain]; the
// correct option is placed deterministically from the lesson id so the files
// stay diff-friendly and the answers are not always in the same slot.
import type { Subject } from "@/lib/content/schema";

export type Lesson = Subject["units"][number]["lessons"][number];
export type Code = Lesson["code"];
export type Quiz = [q: string, right: string, w1: string, w2: string, w3: string, explain: string];

export function lesson(
  id: string,
  title: string,
  objectives: string[],
  body: string,
  key_points: string[],
  practice: string[],
  quiz: Quiz[],
  code: Code = [],
  minutes = 20,
): Lesson {
  return {
    id, title, minutes, objectives, body, code, key_points, practice,
    quiz: quiz.map(([q, right, w1, w2, w3, explain], i) => {
      const options = [w1, w2, w3];
      const answer = (i + Number(id.slice(-1))) % 4;
      options.splice(answer, 0, right);
      return { q, options, answer, explain };
    }),
  };
}

/** A runnable block (python / python-data / html / css / js). */
export function run(lang: "python" | "python-data" | "js" | "html" | "css", label: string, source: string, hint: string): Code {
  return [{ lang, label, source, hint, runnable: true }];
}

/** A display-only block (ts / shell / sql / docker / yaml / git) with a note on where to run it. */
export function show(lang: "python" | "ts" | "shell" | "sql" | "docker" | "yaml" | "git", label: string, source: string, note: string, hint = "Read it, predict, then try it on your machine."): Code {
  return [{ lang, label, source, hint, note, runnable: false }];
}
