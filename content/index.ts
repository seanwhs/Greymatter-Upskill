import type { Subject } from "@/lib/content/schema";
import { SUBJECT as math_foundations } from "./math_foundations";
import { SUBJECT as python_programming } from "./python_programming";
import { SUBJECT as html_css_programming } from "./html_css_programming";
import { SUBJECT as js_programming } from "./js_programming";
import { SUBJECT as data_science } from "./data_science";
import { SUBJECT as machine_learning } from "./machine_learning";
import { SUBJECT as intro_ai } from "./intro_ai";
import { SUBJECT as scikit_learn } from "./scikit_learn";
import { SUBJECT as tensorflow } from "./tensorflow";

/** The catalog — 9 courses, in display order (Foundations First at the front). */
export const COURSES: Subject[] = [
  math_foundations,
  python_programming,
  html_css_programming,
  js_programming,
  data_science,
  machine_learning,
  intro_ai,
  scikit_learn,
  tensorflow,
];

export const BY_ID: Record<string, Subject> = Object.fromEntries(
  COURSES.map((c) => [c.id, c]),
);

export { PATHS } from "./paths";
