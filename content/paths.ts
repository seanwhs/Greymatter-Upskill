/**
 * Learning paths — curated, dependency-ordered routes through the catalog.
 * Hand-authored (formerly generated from the legacy Streamlit PATHS list).
 *
 * Each path belongs to a `group` (the family shown on /paths), carries a
 * `level`, an estimated commit (`time`), a `goal` outcome line, and an ordered
 * `steps` list of course ids. /paths/[id] renders the full ordered syllabus.
 */
import type { CourseId } from "@/lib/content/schema";

export type PathGroup = "Foundations" | "Build" | "Data & AI" | "Secure & Ship";

export type LearningPath = {
  id: string;
  title: string;
  icon: string;
  blurb: string;
  group: PathGroup;
  level: string; // "Beginner", "Intermediate → Advanced", ...
  time: string; // rough learner-facing estimate
  goal: string; // what you can do when you finish
  color: string; // hex accent for the path header
  steps: CourseId[];
};

export const PATH_GROUPS: { id: PathGroup; icon: string; tagline: string }[] = [
  { id: "Foundations", icon: "🧱", tagline: "Start here — the mental models everything else stands on." },
  { id: "Build", icon: "🛠️", tagline: "Become the person who can actually ship the thing." },
  { id: "Data & AI", icon: "📈", tagline: "Turn raw data and code into models and decisions." },
  { id: "Secure & Ship", icon: "🛡️", tagline: "Protect systems and run them in production." },
];

export const PATHS: LearningPath[] = [
  // ---- Foundations ----
  {
    id: "foundations",
    title: "Foundations First",
    icon: "🧱",
    group: "Foundations",
    level: "Beginner",
    time: "4 courses · ≈ 20 hrs",
    color: "#8b7cf6",
    blurb: "Absolute beginner? Start here: how numbers and logic work, the command line, how the web carries data, and your first real programs.",
    goal: "Read code with comprehension, use a terminal without fear, and write your own Python.",
    steps: ["math_foundations", "command_line", "how_the_web_works", "python_programming"],
  },
  {
    id: "git-github",
    title: "Git & GitHub",
    icon: "🌿",
    group: "Foundations",
    level: "Beginner",
    time: "1 course · ≈ 3 hrs",
    color: "#f97316",
    blurb: "The one skill every team takes for granted: version control. From your first commit to a clean pull request.",
    goal: "Track, branch, merge, and publish changes the way professional teams do.",
    steps: ["git"],
  },
  {
    id: "ai-literacy",
    title: "AI Explorer",
    icon: "🤖",
    group: "Foundations",
    level: "All levels",
    time: "2 courses · ≈ 8 hrs",
    color: "#22d3ee",
    blurb: "Understand what AI is — and, crucially, what it isn't. A gentle, honest tour before you build or buy any of it.",
    goal: "Talk about AI accurately, spot overclaim, and know when a model is the right tool.",
    steps: ["intro_ai", "genai"],
  },

  // ---- Build ----
  {
    id: "frontend",
    title: "Frontend Engineer",
    icon: "🎨",
    group: "Build",
    level: "Beginner → Advanced",
    time: "5 courses · ≈ 25 hrs",
    color: "#06b6d4",
    blurb: "Pages, interactivity, components, and a production React framework — the modern web-client career ladder in order.",
    goal: "Build and deploy an interactive single-page app in React and Next.js.",
    steps: ["html_css_programming", "js_programming", "react", "nextjs", "typescript"],
  },
  {
    id: "python_backend",
    title: "Python Backend",
    icon: "🐍",
    group: "Build",
    level: "Intermediate",
    time: "5 courses · ≈ 22 hrs",
    color: "#059669",
    blurb: "Serve real data over real HTTP. Python, relational and document databases, and the three frameworks that run the web.",
    goal: "Design a schema and ship a versioned API backed by Postgres and Redis.",
    steps: ["python_programming", "sql", "databases", "fastapi", "django"],
  },
  {
    id: "fullstack",
    title: "Full-Stack Builder",
    icon: "🧑‍💻",
    group: "Build",
    level: "Intermediate",
    time: "5 courses · ≈ 24 hrs",
    color: "#3b82f6",
    blurb: "Every layer at once — from database schema to deployed dashboard — the fastest route to building whole products.",
    goal: "Plan, build and ship a data-driven web app end to end.",
    steps: ["git", "sql", "databases", "flask", "streamlit"],
  },
  {
    id: "typescript-dev",
    title: "TypeScript Developer",
    icon: "🟦",
    group: "Build",
    level: "Intermediate",
    time: "3 courses · ≈ 14 hrs",
    color: "#3178c6",
    blurb: "Level up from JavaScript to typed, tooling-friendly code — the default language of serious frontend and Node teams.",
    goal: "Use types, generics and inference to catch bugs before runtime.",
    steps: ["js_programming", "typescript", "react"],
  },

  // ---- Data & AI ----
  {
    id: "data",
    title: "Data Analyst",
    icon: "📊",
    group: "Data & AI",
    level: "Beginner → Intermediate",
    time: "3 courses · ≈ 14 hrs",
    color: "#a16207",
    blurb: "Get answers out of data. Clean it, query it, and turn it into charts and dashboards people actually read.",
    goal: "Take a messy CSV to a queryable database and a shared Streamlit report.",
    steps: ["spreadsheets", "sql", "data_wrangling", "streamlit"],
  },
  {
    id: "data_ml",
    title: "Data & Machine Learning",
    icon: "📈",
    group: "Data & AI",
    level: "Intermediate → Advanced",
    time: "6 courses · ≈ 35 hrs",
    color: "#7c3aed",
    blurb: "The classic ladder: from queries and numeric analysis to models you train, tune and evaluate honestly.",
    goal: "Build, validate and explain a supervised model without leaking data.",
    steps: ["python_programming", "sql", "data_wrangling", "data_science", "machine_learning", "scikit_learn"],
  },
  {
    id: "ai_engineer",
    title: "ML & Deep-Learning Engineer",
    icon: "🧬",
    group: "Data & AI",
    level: "Advanced",
    time: "6 courses · ≈ 36 hrs",
    color: "#e11d48",
    blurb: "Go deep — the maths, the gradient descent, the neural network frameworks, and the engineering that ships LLM products.",
    goal: "Train a neural network properly — and ship a grounded, evaluated LLM feature.",
    steps: ["math_foundations", "machine_learning", "tensorflow", "genai", "prompt_engineering", "llm_engineering"],
  },

  // ---- Secure & Ship ----
  {
    id: "devops",
    title: "DevOps & Cloud",
    icon: "♾️",
    group: "Secure & Ship",
    level: "Intermediate",
    time: "9 courses · ≈ 40 hrs",
    color: "#0ea5e9",
    blurb: "From the terminal to shipping and running software reliably: Linux, containers, Kubernetes, pipelines and cloud infrastructure.",
    goal: "Package an app in a container, run it on Kubernetes, and deploy it with a reproducible pipeline.",
    steps: ["command_line", "linux_admin", "git", "python_programming", "docker_containers", "kubernetes", "devops", "cloud_computing", "devsecops"],
  },
  {
    id: "platform",
    title: "Platform Engineer",
    icon: "⚙️",
    group: "Secure & Ship",
    level: "Intermediate → Advanced",
    time: "6 courses · ≈ 30 hrs",
    color: "#14b8a6",
    blurb: "The reliability career: own the machine from kernel walls to declared state — Linux, containers, Kubernetes, and the design reasoning that scales them.",
    goal: "Run production services on Kubernetes and argue every scaling decision with numbers.",
    steps: ["linux_admin", "docker_containers", "kubernetes", "devops", "cloud_computing", "system_design"],
  },
  {
    id: "security",
    title: "Cybersecurity Analyst",
    icon: "🛡️",
    group: "Secure & Ship",
    level: "Intermediate → Advanced",
    time: "8 courses · ≈ 32 hrs",
    color: "#b91c1c",
    blurb: "Linux and networks first, then offence-informed defence: application security, hunting, and malware analysis.",
    goal: "Reason about an attack surface and investigate incidents methodically.",
    steps: ["command_line", "linux_admin", "networking", "how_the_web_works", "appsec", "threat_hunting", "malware_analysis", "devsecops"],
  },
  {
    id: "full_brain",
    title: "The Full Brain 🧠",
    icon: "🧠",
    group: "Secure & Ship",
    level: "All levels",
    time: "Every course · ≈ 190 hrs",
    color: "#f59e0b",
    blurb: "The entire catalog in a single dependency-ordered spine. One path to rule them all — go as far as you like.",
    goal: "Genuine, connected fluency across the whole stack of modern computing.",
    steps: [
      "math_foundations",
      "spreadsheets",
      "command_line",
      "how_the_web_works",
      "git",
      "python_programming",
      "algorithms",
      "html_css_programming",
      "js_programming",
      "typescript",
      "system_design",
      "react",
      "nextjs",
      "sql",
      "data_wrangling",
      "databases",
      "nosql",
      "data_science",
      "flask",
      "fastapi",
      "django",
      "streamlit",
      "machine_learning",
      "intro_ai",
      "scikit_learn",
      "tensorflow",
      "genai",
      "llm_engineering",
      "prompt_engineering",
      "cloud_computing",
      "linux_admin",
      "docker_containers",
      "kubernetes",
      "networking",
      "appsec",
      "threat_hunting",
      "malware_analysis",
      "testing",
      "devops",
      "devsecops",
    ],
  },
];

// ---------- helpers (pure) ----------

export const PATHS_BY_ID: Record<string, LearningPath> = Object.fromEntries(
  PATHS.map((p) => [p.id, p]),
);

/** Paths that begin at, or pass through, a given course — for cross-linking. */
export function pathsUsing(courseId: string): LearningPath[] {
  return PATHS.filter((p) => p.steps.includes(courseId) && p.id !== "full_brain");
}

/** Compatibility alias: older imports used `PATHS` items of shape PathStep. */
export type PathStep = LearningPath;
