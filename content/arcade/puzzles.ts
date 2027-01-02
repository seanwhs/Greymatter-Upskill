// Arcade question banks, part 2: puzzle-style games.
// Spot the Bug · Pipeline Puzzle · Regex Rally · Code Tracer.

// ---------- Spot the Bug ----------
// code lines are numbered in the UI; bugLine is the 0-based index of the buggy line.

export type SpotBugPuzzle = {
  id: string;
  title: string;
  lang: "python" | "js" | "ts" | "sql" | "shell";
  code: string; // multi-line
  bugLine: number;
  explain: string;
};

export const SPOT_BUG_BANK: SpotBugPuzzle[] = [
  {
    id: "sb-1", title: "The mutable default", lang: "python",
    code: "def add_item(item, items=[]):\n    items.append(item)\n    return items\n\nprint(add_item(1))\nprint(add_item(2))",
    bugLine: 0,
    explain: "Default arguments are evaluated once. Both calls share the same list — use None and create inside.",
  },
  {
    id: "sb-2", title: "Off by one", lang: "python",
    code: "xs = [10, 20, 30]\nfor i in range(1, len(xs)):\n    print(xs[i])",
    bugLine: 1,
    explain: "range(1, len) skips index 0 — the first element never prints. range(len(xs)) is the intent.",
  },
  {
    id: "sb-3", title: "The floating compare", lang: "python",
    code: "total = 0.1 + 0.2\nif total == 0.3:\n    print('equal')\nelse:\n    print('not equal')",
    bugLine: 1,
    explain: "0.1+0.2 is 0.30000000000000004 in binary floats. Compare with abs(total - 0.3) < 1e-9.",
  },
  {
    id: "sb-4", title: "Shallow copy trap", lang: "python",
    code: "original = [[1, 2], [3, 4]]\ncopy = original.copy()\ncopy[0].append(99)\nprint(original)",
    bugLine: 1,
    explain: ".copy() is shallow — the inner lists are shared. Use copy.deepcopy for nested structures.",
  },
  {
    id: "sb-5", title: "is vs ==", lang: "python",
    code: "a = 'hello world' * 800\nb = 'hello world' * 800\nprint(a is b)",
    bugLine: 2,
    explain: "is compares object identity; long strings aren't guaranteed to be interned. Use == for value comparison.",
  },
  {
    id: "sb-6", title: "The var leak", lang: "js",
    code: "for (var i = 0; i < 3; i++) {\n  setTimeout(() => console.log(i));\n}\n// expected: 0 1 2",
    bugLine: 0,
    explain: "var is function-scoped — all closures share one i (prints 3 3 3). Use let for per-iteration binding.",
  },
  {
    id: "sb-7", title: "Async in a loop", lang: "js",
    code: "const ids = [1, 2, 3];\nconst results = ids.map(async id => await load(id));\nconsole.log(results.length, results[0].id);",
    bugLine: 2,
    explain: "map with an async callback produces an array of Promises, not values. await Promise.all(results) first.",
  },
  {
    id: "sb-8", title: "This-less callback", lang: "js",
    code: "const counter = {\n  count: 0,\n  up: () => { this.count += 1; },\n};\ncounter.up();",
    bugLine: 2,
    explain: "Arrow functions don't bind their own this. A method shorthand (up() { ... }) captures counter as this.",
  },
  {
    id: "sb-9", title: "State mutation", lang: "ts",
    code: "function withTax(items: number[]): number[] {\n  items.push(0); // 0 = placeholder\n  return items.map(n => n * 1.2);\n}",
    bugLine: 1,
    explain: "The parameter is mutated — callers see the placeholder. Copy first: const out = [...items].",
  },
  {
    id: "sb-10", title: "The race", lang: "sql",
    code: "SELECT name, COUNT(*) AS n\nFROM orders\nWHERE n > 5\nGROUP BY name;",
    bugLine: 2,
    explain: "Aliases can't be filtered in WHERE (it runs before SELECT). Use HAVING COUNT(*) > 5.",
  },
  {
    id: "sb-11", title: "Quoting bug", lang: "shell",
    code: "FILE=\"my report.txt\"\ncat $FILE",
    bugLine: 1,
    explain: "Unquoted $FILE word-splits into 'my' and 'report.txt'. Quote it: cat \"$FILE\".",
  },
  {
    id: "sb-12", title: "Cache the world", lang: "python",
    code: "@cache\ndef query(user_id):\n    return db.execute(\"SELECT * FROM users WHERE id = ?\", user_id)",
    bugLine: 0,
    explain: "Caching DB reads without invalidation serves stale data forever. Cache with TTL or invalidate on write.",
  },
  {
    id: "sb-13", title: "Late-binding closures", lang: "python",
    code: "fs = []\nfor i in range(3):\n    fs.append(lambda: i)\nprint([f() for f in fs])\n# expected: [0, 1, 2]",
    bugLine: 2,
    explain: "Closures capture the variable, not its value at creation. All three read the final i=2. Fix: lambda i=i: i.",
  },
  {
    id: "sb-14", title: "Equality shock", lang: "python",
    code: "def check(pw):\n    return pw == SECRET\n\ndef check_safe(pw):\n    import hmac\n    return hmac.compare_digest(pw, SECRET)",
    bugLine: 1,
    explain: "== short-circuits on the first differing byte — a timing side channel. Use constant-time compare for secrets.",
  },
  {
    id: "sb-15", title: "The dead key", lang: "ts",
    code: "const user = { name: 'Ada' };\nif (user['emial']) {\n  notify(user['emial']);\n}",
    bugLine: 1,
    explain: "Typo'd key 'emial' is undefined, silently falsy. Access typed objects by field or validate keys.",
  },
  {
    id: "sb-16", title: "Divide by zero path", lang: "python",
    code: "def average(xs):\n    return sum(xs) / len(xs)\n\nprint(average([]))",
    bugLine: 3,
    explain: "Empty input → ZeroDivisionError. Guard the empty case or return a documented sentinel.",
  },
];

// ---------- Pipeline Puzzle ----------

export type PipelinePuzzle = {
  id: string;
  title: string;
  steps: string[]; // canonical order
  tag: string;
};

export const PIPELINE_BANK: PipelinePuzzle[] = [
  { id: "pp-1", title: "Data analysis lifecycle", tag: "Data", steps: ["Collect the raw data", "Clean and validate it", "Explore and visualise", "Model / analyse", "Communicate the result"] },
  { id: "pp-2", title: "A git change reaches main", tag: "Git", steps: ["Create a feature branch", "Commit changes", "Push and open a PR", "Review and approve", "Merge into main"] },
  { id: "pp-3", title: "A log-line pipeline", tag: "Linux", steps: ["grep selects matching lines", "awk projects a field", "sort groups identical lines", "uniq -c counts duplicates", "sort -rn orders by count"] },
  { id: "pp-4", title: "A CSS style is applied", tag: "Web", steps: ["HTML element matches a selector", "Specificity picks the winning rule", "Cascade order breaks ties", "Computed values resolve", "Browser paints the box"] },
  { id: "pp-5", title: "A Docker build ships", tag: "Docker", steps: ["docker build from the Dockerfile", "Tag with a version", "Push to the registry", "Pull on the server", "Run the new container"] },
  { id: "pp-6", title: "ML: from data to prediction", tag: "ML", steps: ["Split train/test", "Fit the scaler on train", "Train the model", "Evaluate on test", "Deploy and monitor"] },
  { id: "pp-7", title: "A DNS lookup", tag: "Web", steps: ["Check local cache", "Ask the resolver", "Resolver asks root", "Root points to the TLD", "Authoritative server answers"] },
  { id: "pp-8", title: "A request through TLS", tag: "Security", steps: ["TCP handshake", "ClientHello with ciphers", "Server certificate chain", "Key agreement", "Encrypted application data"] },
  { id: "pp-9", title: "RAG at query time", tag: "AI", steps: ["Embed the user question", "Retrieve candidate chunks", "Rerank to the best few", "Generate with citations", "Return answer + sources"] },
  { id: "pp-10", title: "A cache-aside read", tag: "System Design", steps: ["App asks the cache", "Cache misses", "App reads the database", "App fills the cache", "Response returns"] },
  { id: "pp-11", title: "Test-driven development", tag: "Testing", steps: ["Write a failing test", "Run it (red)", "Write minimal code", "Run it (green)", "Refactor safely"] },
  { id: "pp-12", title: "A systemd service restart loop", tag: "Linux", steps: ["Process crashes", "systemd notices failure", "RestartSec delay passes", "Service starts again", "Logs land in journald"] },
  { id: "pp-13", title: "A k8s rolling update", tag: "Kubernetes", steps: ["New ReplicaSet created", "New Pods scheduled", "Readiness probe passes", "Old Pods terminate", "Rollout marked complete"] },
  { id: "pp-14", title: "ETL into a warehouse", tag: "Data", steps: ["Extract from sources", "Transform and validate", "Load into the warehouse", "Index / optimise", "Dashboards query it"] },
  { id: "pp-15", title: "A password reset flow", tag: "Security", steps: ["User requests reset", "Single-use token generated", "Email sent (no user-existence leak)", "User submits token + new password", "Token invalidated, password rehashed"] },
  { id: "pp-16", title: "Big-O analysis of nested loops", tag: "Algorithms", steps: ["Identify the repeated operation", "Count iterations of the inner loop", "Count iterations of the outer loop", "Multiply the counts", "Drop constants and lower-order terms"] },
];

// ---------- Regex Rally ----------

export type RegexItem = {
  id: string;
  pattern: string;
  matches: string;
  noMatch1: string;
  noMatch2: string;
  noMatch3: string;
  explain: string;
};

export const REGEX_BANK: RegexItem[] = [
  { id: "rx-1", pattern: "^\\d{4}-\\d{2}-\\d{2}$", matches: "2027-01-05", noMatch1: "2027-1-5", noMatch2: "05-01-2027", noMatch3: "2027/01/05", explain: "Four digits, dash, exactly two, dash, exactly two — anchors pin both ends." },
  { id: "rx-2", pattern: "^[a-z]+@[a-z]+\\.[a-z]{2,}$", matches: "ada@example.com", noMatch1: "Ada@Example.com", noMatch2: "ada@@example.com", noMatch3: "ada@example", explain: "Lowercase local part, one @, domain dot TLD of 2+ letters." },
  { id: "rx-3", pattern: "\\bERROR\\b", matches: "level=ERROR msg=ok", noMatch1: "level=ERRORS", noMatch2: "error in lowercase", noMatch3: "ERRORISH", explain: "\\b word boundaries stop ERRORS and ERRORISH from matching." },
  { id: "rx-4", pattern: "^1[3-9]\\d{9}$", matches: "13812345678", noMatch1: "12345678901", noMatch2: "1381234567", noMatch3: "23812345678", explain: "Starts 1, second digit 3-9, exactly 11 digits total." },
  { id: "rx-5", pattern: "^#([0-9a-fA-F]{6})$", matches: "#a1b2c3", noMatch1: "#a1b2c", noMatch2: "a1b2c3", noMatch3: "#a1b2c3ff", explain: "Hash + exactly six hex digits, nothing else." },
  { id: "rx-6", pattern: "\\d+(?:\\.\\d+)?%", matches: "12.5%", noMatch1: "12%%", noMatch2: "%12", noMatch3: "12.5", explain: "Digits, optional decimal part, then a literal %." },
  { id: "rx-7", pattern: "^[A-Z]{2,3}\\d{3,}$", matches: "AB1234", noMatch1: "A1234", noMatch2: "AB12", noMatch3: "ab1234", explain: "2-3 uppercase letters then 3+ digits." },
  { id: "rx-8", pattern: "(cat|dog)s?", matches: "dogs", noMatch1: "birds", noMatch2: "do", noMatch3: "cars", explain: "Literal 'cat' or 'dog', optional plural s — substring search, so 'catss' would even match 'cats' inside it. 'cars' matches neither branch." },
  { id: "rx-9", pattern: "^v\\d+\\.\\d+\\.\\d+$", matches: "v2.1.0", noMatch1: "2.1.0", noMatch2: "v2.1", noMatch3: "v2.1.0-beta", explain: "Semver-ish: v + three dot-separated number groups." },
  { id: "rx-10", pattern: "\\s{2,}", matches: "a  b", noMatch1: "a b", noMatch2: "a-b", noMatch3: "ab", explain: "\\s matches spaces AND tabs; we need two or more in a row — 'a b' (single space), 'a-b' and 'ab' all fail." },
  { id: "rx-11", pattern: "^[^@]+@[^@]+$", matches: "a@b", noMatch1: "a@b@c", noMatch2: "ab", noMatch3: "@b", explain: "Something, one @, something — two @s or none fail; '@b' fails the leading [^@]+." },
  { id: "rx-12", pattern: "^\\w+$", matches: "user_42", noMatch1: "user 42", noMatch2: "user-42", noMatch3: "user!", explain: "\\w = letters, digits, underscore — space, hyphen and ! are not in the class." },
  { id: "rx-13", pattern: "^\\$(\\d+)(\\.\\d{2})?$", matches: "$19.99", noMatch1: "19.99", noMatch2: "$19.9", noMatch3: "$ 19.99", explain: "Literal $, digits, optional dot + exactly two decimals." },
  { id: "rx-14", pattern: "^0x[0-9a-f]{1,4}$", matches: "0xff", noMatch1: "0Xff", noMatch2: "0xg1", noMatch3: "0x12345", explain: "Lowercase 0x prefix (case matters!) and 1-4 hex digits." },
];

// ---------- Code Tracer ----------

export type TracerItem = {
  id: string;
  lang: "python" | "js";
  code: string;
  options: [string, string, string, string];
  answer: number;
  explain: string;
};

export const TRACER_BANK: TracerItem[] = [
  { id: "ct-1", lang: "python", code: "x = [1, 2, 3]\ny = x\ny.append(4)\nprint(len(x))", options: ["4", "3", "1", "Error"], answer: 0, explain: "y = x shares the same list object — append through either name mutates both." },
  { id: "ct-2", lang: "python", code: "print(2 * '3')", options: ["33", "6", "'333'", "Error"], answer: 0, explain: "int * str repeats the string: '33'." },
  { id: "ct-3", lang: "python", code: "def f(a, b=[]):\n    b.append(a)\n    return b\nprint(f(1)); print(f(2))", options: ["[1] then [1, 2]", "[1] then [2]", "[1, 2] then [1, 2]", "Error"], answer: 0, explain: "Mutable default evaluated once — both calls share one list." },
  { id: "ct-4", lang: "python", code: "xs = list(range(5))\nprint(xs[1:4])", options: ["[1, 2, 3]", "[1, 2, 3, 4]", "[2, 3, 4]", "[1, 4]"], answer: 0, explain: "Slices are half-open: indices 1,2,3." },
  { id: "ct-5", lang: "python", code: "d = {'a': 1}\nprint(d.get('b', d.get('a')))", options: ["1", "None", "'b'", "KeyError"], answer: 0, explain: "'b' missing → default = d.get('a') = 1." },
  { id: "ct-6", lang: "python", code: "print(sorted([3, 1, 2], reverse=True))", options: ["[3, 2, 1]", "[1, 2, 3]", "[3, 1, 2]", "None"], answer: 0, explain: "reverse=True inverts ascending order." },
  { id: "ct-7", lang: "python", code: "n = 5\nresult = 'odd' if n % 2 else 'even'\nprint(result)", options: ["odd", "even", "Error", "None"], answer: 0, explain: "5 % 2 == 1 (truthy) → 'odd'." },
  { id: "ct-8", lang: "python", code: "s = 'abc'\nprint(s[::-1])", options: ["cba", "abc", "a", "Error"], answer: 0, explain: "Negative step -1 reverses the string." },
  { id: "ct-9", lang: "python", code: "def gen():\n    yield 1\n    yield 2\ng = gen()\nprint(sum(g) + sum(g))", options: ["3 (second sum is 0)", "6", "Error", "3"], answer: 0, explain: "Generators are one-pass: the second sum() iterates an exhausted generator → 0." },
  { id: "ct-10", lang: "python", code: "print(bool('False'), bool(0.0))", options: ["True False", "False False", "True True", "False True"], answer: 0, explain: "Non-empty string is truthy; 0.0 is falsy." },
  { id: "ct-11", lang: "js", code: "console.log(typeof null)", options: ["object", "null", "undefined", "number"], answer: 0, explain: "Historical bug in JS: typeof null is 'object'." },
  { id: "ct-12", lang: "js", code: "console.log([1, 2, 3] + [4])", options: ["1,2,34", "10", "[1,2,3,4]", "NaN"], answer: 0, explain: "Both arrays stringify then concatenate: '1,2,3' + '4' = '1,2,34'." },
  { id: "ct-13", lang: "js", code: "let x = 10;\n{\n  let x = 20;\n}\nconsole.log(x);", options: ["10", "20", "undefined", "Error"], answer: 0, explain: "Inner let shadows in its block; outer x untouched." },
  { id: "ct-14", lang: "js", code: "const s = new Set([1, 1, 2]);\nconsole.log(s.size);", options: ["2", "3", "1", "undefined"], answer: 0, explain: "Sets dedupe: {1, 2}." },
  { id: "ct-15", lang: "js", code: "console.log(0.1 + 0.2 === 0.3);", options: ["false", "true", "NaN", "Error"], answer: 0, explain: "Binary floating point: 0.30000000000000004 !== 0.3." },
  { id: "ct-16", lang: "js", code: "const o = { a: 1 };\nconst p = { ...o, a: 2 };\nconsole.log(p.a + o.a);", options: ["3", "4", "2", "undefined"], answer: 0, explain: "Spread copies, then a: 2 overrides in p; o stays 1 → 2+1." },
  { id: "ct-17", lang: "python", code: "print(len({1, 1, 2, 2, 3}))", options: ["3", "5", "2", "Error"], answer: 0, explain: "Sets collapse duplicates: {1, 2, 3}." },
  { id: "ct-18", lang: "python", code: "x = 10\ndef f():\n    x = 20\nf()\nprint(x)", options: ["10", "20", "Error", "None"], answer: 0, explain: "Assignment inside a function creates a local — the global is untouched." },
  { id: "ct-19", lang: "js", code: "async function f() { return 42; }\nf().then(console.log);", options: ["42", "Promise { 42 }", "undefined", "Error"], answer: 0, explain: "Async functions wrap the return value in a resolved promise; then logs 42." },
  { id: "ct-20", lang: "python", code: "print(10 / 3 == 10 // 3 + 1 / 3)", options: ["True", "False", "Error", "Depends on Python version"], answer: 0, explain: "Both sides round to the same double: 10/3 = 10//3 + 1/3 = 3.3333333333333335. A reminder that float 'unequal' intuitions need checking — compare with tolerance in production." },
];
