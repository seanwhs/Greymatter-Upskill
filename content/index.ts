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
import { DEEP_DIVES } from "./deep-dives";
import { SUBJECT as how_the_web_works } from "./how_the_web_works";
import { SUBJECT as command_line } from "./command_line";
import { SUBJECT as react19 } from "./react19";
import { SUBJECT as nextjs } from "./nextjs";
import { SUBJECT as flask } from "./flask";
import { SUBJECT as fastapi } from "./fastapi";
import { SUBJECT as django } from "./django";
import { SUBJECT as streamlit } from "./streamlit";
import { SUBJECT as sql } from "./sql";
import { SUBJECT as data_wrangling } from "./data_wrangling";
import { SUBJECT as nosql } from "./nosql";
import { SUBJECT as appsec } from "./appsec";
import { SUBJECT as devops } from "./devops";
import { SUBJECT as devsecops } from "./devsecops";
import { SUBJECT as networking } from "./networking";
import { SUBJECT as databases } from "./databases";
import { SUBJECT as threat_hunting } from "./threat_hunting";
import { SUBJECT as malware_analysis } from "./malware_analysis";

/** The catalog — 27 courses, in display order (Foundations First at the front). */
const BASE_COURSES: Subject[] = [
  how_the_web_works,
  command_line,
  react19,
  nextjs,
  flask,
  fastapi,
  django,
  streamlit,
  sql,
  data_wrangling,
  nosql,
  appsec,
  devops,
  devsecops,
  networking,
  databases,
  threat_hunting,
  malware_analysis,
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

/** Appends each course's deep-dive lesson to its last unit. */
export const COURSES: Subject[] = BASE_COURSES.map((c) => ({
  ...c,
  units: c.units.map((u, i) =>
    i === c.units.length - 1 && DEEP_DIVES[c.id] ? { ...u, lessons: [...u.lessons, DEEP_DIVES[c.id]] } : u,
  ),
}));

export const BY_ID: Record<string, Subject> = Object.fromEntries(
  COURSES.map((c) => [c.id, c]),
);

export { PATHS } from "./paths";
