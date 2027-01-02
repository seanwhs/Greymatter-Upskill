import type { Subject } from "@/lib/content/schema";
import { SUBJECT as math_foundations } from "./math_foundations";
import { SUBJECT as spreadsheets } from "./spreadsheets";
import { SUBJECT as python_programming } from "./python_programming";
import { SUBJECT as html_css_programming } from "./html_css_programming";
import { SUBJECT as js_programming } from "./js_programming";
import { SUBJECT as data_science } from "./data_science";
import { SUBJECT as machine_learning } from "./machine_learning";
import { SUBJECT as intro_ai } from "./intro_ai";
import { SUBJECT as scikit_learn } from "./scikit_learn";
import { SUBJECT as tensorflow } from "./tensorflow";
import { DEEP_DIVES } from "./deep-dives";
import { DEEP_DIVES_2 } from "./deep-dives-2";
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
import { SUBJECT as git } from "./git";
import { SUBJECT as typescript } from "./typescript";
import { SUBJECT as genai } from "./genai";
import { SUBJECT as prompt_engineering } from "./prompt_engineering";
import { SUBJECT as testing } from "./testing";
import { SUBJECT as algorithms } from "./algorithms";
import { SUBJECT as system_design } from "./system_design";
import { SUBJECT as docker_containers } from "./docker_containers";
import { SUBJECT as kubernetes } from "./kubernetes";
import { SUBJECT as linux_admin } from "./linux_admin";
import { SUBJECT as llm_engineering } from "./llm_engineering";
import { SUBJECT as cloud_computing } from "./cloud_computing";

/** The catalog — 40 courses, grouped by learning journey. */
const BASE_COURSES: Subject[] = [
  // Foundations
  math_foundations,
  spreadsheets,
  command_line,
  how_the_web_works,
  git,
  // Programming
  python_programming,
  algorithms,
  html_css_programming,
  js_programming,
  typescript,
  system_design,
  // Web frameworks
  react19,
  nextjs,
  flask,
  fastapi,
  django,
  streamlit,
  // Data & databases
  sql,
  data_wrangling,
  databases,
  nosql,
  data_science,
  // AI & ML
  machine_learning,
  intro_ai,
  scikit_learn,
  tensorflow,
  genai,
  llm_engineering,
  // Cloud & security engineering
  prompt_engineering,
  cloud_computing,
  linux_admin,
  docker_containers,
  kubernetes,
  devops,
  devsecops,
  networking,
  appsec,
  threat_hunting,
  malware_analysis,
  testing,
];

/** Every course gets exactly one deep-dive lesson appended to its last unit. */
const DEEP_DIVES_ALL = { ...DEEP_DIVES, ...DEEP_DIVES_2 };

/** Appends each course's deep-dive lesson to its last unit. */
export const COURSES: Subject[] = BASE_COURSES.map((c) => ({
  ...c,
  units: c.units.map((u, i) =>
    i === c.units.length - 1 && DEEP_DIVES_ALL[c.id] ? { ...u, lessons: [...u.lessons, DEEP_DIVES_ALL[c.id]] } : u,
  ),
}));

export const BY_ID: Record<string, Subject> = Object.fromEntries(
  COURSES.map((c) => [c.id, c]),
);

export { PATHS } from "./paths";
