// Arcade question banks, part 1: the Daily Drill pool + True/False Blitz.
// Compact tuple authoring: [question, right, wrong, wrong, wrong, explain, tag].
// Answer placement is derived per question (deterministic, spread by hash).
import { hashString } from "@/lib/arcade/engine";
import type { QuizQuestion } from "@/lib/arcade/engine";

type Entry = [q: string, right: string, w1: string, w2: string, w3: string, explain: string, tag: string];

const RAW: Entry[] = [
  // --- python ---
  ["Which collection type is immutable?", "tuple", "list", "dict", "set", "Tuples can't be modified after creation.", "Python"],
  ["What does len('hello') return?", "5", "4", "6", "None", "len counts characters.", "Python"],
  ["How do you start a docstring convention-wise?", "Triple quotes", "// comment", "# comment", "-- comment", "Module/class/function docs use \"\"\"triple quotes\"\"\".", "Python"],
  ["Which keyword defines an anonymous function?", "lambda", "func", "def", "anon", "lambda x: x*2 needs no name.", "Python"],
  ["What is the result of 7 // 2?", "3", "3.5", "4", "2", "// is floor division.", "Python"],
  ["Which statement exits a loop immediately?", "break", "continue", "pass", "exit", "break leaves the loop; continue skips to the next iteration.", "Python"],
  ["What does dict.get('k', 0) do when 'k' is missing?", "Returns 0", "Raises KeyError", "Returns None", "Inserts 0", "The second argument is the default.", "Python"],
  ["Which is NOT a valid variable name?", "2fast", "fast2", "_fast", "fast_2", "Names cannot start with a digit.", "Python"],
  ["What does 'abc'.upper() return?", "'ABC'", "'abc'", "error", "'Abc'", "upper() uppercases every letter.", "Python"],
  ["Which tool formats code per PEP 8 automatically?", "Black", "Pylint", "Pydoc", "Pip", "Black is the opinionated formatter.", "Python"],
  // --- algorithms ---
  ["Binary search requires the input to be…", "sorted", "unique", "numeric", "small", "Halving logic assumes the discarded half can't hold the answer.", "Algorithms"],
  ["Big-O of dict lookup on average?", "O(1)", "O(log n)", "O(n)", "O(n log n)", "Hash tables compute the bucket index directly.", "Algorithms"],
  ["Which sort is stable by construction?", "Merge sort", "Quicksort", "Heap sort", "Selection sort", "Merging prefers the left run on ties.", "Algorithms"],
  ["BFS uses which structure?", "Queue", "Stack", "Heap", "Trie", "First-in-first-out explores by distance layer.", "Algorithms"],
  ["Memoisation converts naive fibonacci from exponential to…", "O(n)", "O(log n)", "O(n²)", "O(1)", "Each subproblem computed once, cached.", "Algorithms"],
  ["Top-k of a stream with a size-k heap costs", "O(n log k)", "O(n)", "O(n log n)", "O(k log n)", "Each item does one O(log k) heap operation.", "Algorithms"],
  ["Union-find with path compression gives near-", "constant-time finds", "linear finds", "quadratic finds", "sorted output", "Chains flatten toward the root as they're traversed.", "Algorithms"],
  ["0/1 knapsack's capacity loop runs", "downwards to avoid item reuse", "upwards for speed", "in either direction", "only once", "Upward iteration would allow taking an item twice.", "Algorithms"],
  // --- git ---
  ["Which command stages a file?", "git add", "git commit", "git push", "git stage", "add copies the file's current state into staging.", "Git"],
  ["A branch in git is", "a movable pointer to a commit", "a copy of the files", "a remote", "a patch", "Branches are 41-byte pointers, not folder copies.", "Git"],
  ["Which undoes a pushed commit without rewriting history?", "git revert", "git reset --hard", "git rebase -i", "git clean", "Revert adds a forward cancellation commit.", "Git"],
  ["git reflog shows", "where HEAD has been", "the remote's history", "stashed files", "untracked files", "It's the local safety net for lost commits.", "Git"],
  ["git bisect helps you", "find the commit that broke something", "split a commit", "merge branches", "ignore files", "Binary search over history to the first bad commit.", "Git"],
  ["The staging area is also called", "the index", "the cache", "the vault", "the shelf", "git add writes into the index.", "Git"],
  // --- sql ---
  ["Which clause filters rows BEFORE grouping?", "WHERE", "HAVING", "ORDER BY", "LIMIT", "HAVING filters groups after aggregation.", "SQL"],
  ["INNER JOIN returns", "rows matching in both tables", "all rows from the left table", "all rows from both", "only NULL matches", "Non-matching rows are dropped.", "SQL"],
  ["COUNT(*) vs COUNT(col): COUNT(col)", "skips NULLs in that column", "is identical", "counts tables", "is slower always", "NULL values don't count in COUNT(col).", "SQL"],
  ["What does UNION ALL do compared to UNION?", "keeps duplicates", "sorts results", "is slower", "joins tables", "UNION dedupes; UNION ALL streams everything.", "SQL"],
  ["A foreign key enforces", "referential integrity", "uniqueness", "not-null", "default values", "The child value must exist in the parent table.", "SQL"],
  ["Which index type do Postgres/MySQL use by default?", "B-tree", "Hash only", "Bitmap", " LSM-tree always", "B-trees give ordered range scans too.", "SQL"],
  ["GROUP BY dept with SELECT dept, COUNT(*) returns", "one row per department", "one row per employee", "one row total", "an error", "Each group collapses into a single row.", "SQL"],
  // --- html/css ---
  ["Which tag creates a hyperlink?", "<a>", "<link>", "<href>", "<url>", "anchor tag with href attribute.", "Web"],
  ["display: none vs visibility: hidden — the first", "removes the element from layout", "keeps its space", "only blurs it", "moves it offscreen", "visibility:hidden keeps the box; display:none doesn't.", "Web"],
  ["The CSS box model order from inside out:", "content, padding, border, margin", "margin, border, padding, content", "padding, margin, border, content", "border, content, margin, padding", "Center outward.", "Web"],
  ["Which selector has higher specificity?", "#id", ".class", "div", "*", "IDs beat classes beat elements.", "Web"],
  ["flex-direction: column makes the main axis", "vertical", "horizontal", "diagonal", "z-axis", "Main axis follows the direction.", "Web"],
  ["Semantic HTML exists mainly for", "accessibility and meaning", "smaller files", "faster CSS", "older browsers", "Screen readers and SEO rely on structure.", "Web"],
  // --- js/ts ---
  ["const x = [] is…", "a mutable array bound to a constant binding", "fully immutable", "an error", "a tuple", "const binds the name; array contents can change.", "JavaScript"],
  ["=== differs from == in that it", "checks type and value", "coerces types", "compares references only", "is slower", "== coerces; === doesn't.", "JavaScript"],
  ["Array.prototype.map returns", "a new array of transformed items", "undefined", "the same array", "a single value", "map transforms each element into a new array.", "JavaScript"],
  ["A Promise that neither resolves nor rejects leaves", "the awaiter hanging", "the thread blocked", "the event loop stopped", "a syntax error", "Async awaits just wait forever.", "JavaScript"],
  ["TypeScript's 'any' compared to 'unknown': unknown", "requires narrowing before use", "disables checking the same way", "is deprecated", "is only for functions", "unknown is the type-safe any.", "TypeScript"],
  ["Which is TypeScript's structural check?", "Shapes must match, names don't", "Classes must extend", "Types must match by name", "Imports must be relative", "Duck typing at compile time.", "TypeScript"],
  // --- react/next ---
  ["useState's setter with a function argument receives", "the previous state", "the props", "the DOM node", "the context", "setX(prev => prev+1) is safe under batching.", "React"],
  ["The dependency array of useEffect decides", "when the effect re-runs", "what state to create", "the render order", "the component key", "Changed deps → effect runs again.", "React"],
  ["Keys in lists exist to", "help React match items between renders", "sort the list", "style rows", "prevent XSS", "Stable identity per item across renders.", "React"],
  ["Server components (Next.js App Router) ship", "no component JS to the browser", "only HTML strings", "the whole bundle", "WebAssembly", "They run on the server; interactivity needs client islands.", "Next.js"],
  ["'use client' marks", "a component that hydrates in the browser", "a CDN setting", "an API route", "a cache directive", "Opt-in to browser interactivity.", "Next.js"],
  // --- data ---
  ["groupby().transform() returns", "values aligned to original rows", "one row per group", "a MultiIndex", "a groupby object", "Transform keeps the frame's shape.", "Data"],
  ["pandas NaN mean is handled by", "skipna=True by default", "raising errors", "treating NaN as 0", "string conversion", "Aggregations skip NaN by default.", "Data"],
  ["A CSV with a stray comma inside quotes breaks naive parsers because", "quoting must be parsed, not split", "commas are illegal", "CSV is binary", "UTF-8 fails", "Real CSV needs a quoting-aware reader.", "Data"],
  ["In databases, an index makes reads faster and writes", "slower", "faster", "identical", "atomic", "Every write updates each index.", "Data"],
  ["Bloom filters answer", "definitely-not-present", "definitely-present", "exact values", "sorted order", "False positives possible; false negatives never.", "Data"],
  ["Sharding by user_id hash mainly achieves", "even write spread", "faster joins", "strong consistency", "cheaper storage", "Hash spread avoids hot partitions.", "Data"],
  // --- security ---
  ["HTTPS protects against", "network eavesdropping and tampering", "server hacks", "phishing", "weak passwords", "TLS encrypts the transport.", "Security"],
  ["Parameterised queries prevent", "SQL injection", "XSS", "CSRF", "DoS", "Data never becomes code.", "Security"],
  ["HttpOnly cookies can't be read by", "JavaScript", "the server", "curl", "the browser", "That's the XSS-to-session-theft breaker.", "Security"],
  ["A salt in password hashing", "makes identical passwords hash differently", "compresses hashes", "encrypts passwords", "rotates keys", "Per-user random salt defeats rainbow tables.", "Security"],
  ["2FA with TOTP is based on", "time-synchronised codes", "SMS only", "email links", "security questions", "RFC 6238 codes rotate every 30 seconds.", "Security"],
  ["SameSite=Lax defends against", "cross-site request sending (CSRF)", "XSS", "SQLi", "port scans", "Cookies aren't sent on cross-site POSTs.", "Security"],
  // --- devops/docker/k8s ---
  ["A Docker image is", "a layered read-only template", "a running process", "a volume", "a registry", "Containers are its running instances.", "Docker"],
  ["docker run -p 8080:80 maps", "host 8080 → container 80", "container 8080 → host 80", "8080 twice", "nothing", "host:container order.", "Docker"],
  ["Named volumes exist to", "persist data beyond the container", "speed builds", "share images", "limit CPU", "The writable layer dies with the container.", "Docker"],
  ["Multi-stage builds exist to", "keep build tools out of the runtime image", "encrypt images", "speed pushes only", "avoid registries", "COPY --from lifts artefacts across stages.", "Docker"],
  ["A Kubernetes Pod is", "the smallest deployable unit", "a node", "a cluster", "a service mesh", "One or more co-located containers.", "Kubernetes"],
  ["A Deployment manages", "replicated Pods with rollouts", "node hardware", "TLS secrets", "DNS zones", "Desired state: N replicas of a template.", "Kubernetes"],
  ["A readiness probe failing means the Pod", "is removed from Service endpoints", "restarts immediately", "is deleted", "crashes the node", "Traffic stops; the container keeps running.", "Kubernetes"],
  ["In a compose file, services reach each other by", "service name DNS", "published ports", "host IPs", "MAC addresses", "Compose creates a network with embedded DNS.", "Docker"],
  ["kubectl describe's most useful section is", "Events", "Labels", "Annotations", "Kind", "Events explain ImagePullBackOff etc.", "Kubernetes"],
  ["HPA scales", "replica count on metrics", "node count", "image size", "CPU limits", "Horizontal = more Pods; nodes are the cluster autoscaler.", "Kubernetes"],
  // --- cloud/system design ---
  ["A load balancer health check exists to", "stop routing to failed servers", "compress traffic", "encrypt cookies", "log requests", "Failed members drop out of rotation.", "System Design"],
  ["Cache-aside on a miss does", "DB read → fill cache → return", "fill cache → DB read", "return null", "write DB", "Lazy fill from the source of truth.", "System Design"],
  ["At-least-once delivery implies consumers must be", "idempotent", "stateless", "single-threaded", "cached", "Duplicates will happen.", "System Design"],
  ["Replication lag causes", "stale reads on followers", "data loss always", "write failures", "index corruption", "Followers trail the leader.", "System Design"],
  ["CAP theorem: during a partition you choose between", "availability and consistency", "latency and cost", "reads and writes", "CPU and disk", "Partition tolerance is assumed.", "System Design"],
  ["A circuit breaker, when open,", "fails fast without calling the dependency", "retries harder", "restarts the service", "clears the cache", "Half-open probes recovery.", "System Design"],
  ["p99 latency is the value", "99% of requests come in under", "of the average", "of the maximum", "of the median", "The tail users actually feel.", "System Design"],
  ["An idempotency key prevents", "double effects from retried writes", "cache stampedes", "session fixation", "DNS rebinding", "Server deduplicates by remembered key.", "System Design"],
  // --- linux ---
  ["chmod 640 means", "owner rw, group r, others none", "everyone rw", "owner rwx", "group w only", "6=rw, 4=r, 0=none.", "Linux"],
  ["systemctl enable differs from start because it", "configures boot, not the live system", "reloads config", "restarts the service", "unmasks units", "enable = at boot; start = now.", "Linux"],
  ["journalctl -u myapp shows", "logs for one unit", "all kernel logs", "boot charts", "cron jobs", "Unit-scoped journal query.", "Linux"],
  ["After editing a systemd unit file, run", "systemctl daemon-reload", "reboot", "systemctl enable", "journalctl --flush", "systemd caches unit files.", "Linux"],
  ["The nofail mount option", "prevents a missing disk from stranding boot", "encrypts the disk", "caches writes", "formats on error", "Boot continues with a warning instead.", "Linux"],
  ["kill -TERM vs kill -9: TERM", "lets the process clean up", "is uncatchable", "is faster", "needs root", "-9 (KILL) skips cleanup handlers.", "Linux"],
  // --- math ---
  ["Order of operations: what comes first?", "Parentheses", "Addition", "Multiplication", "Subtraction", "Brackets before × ÷ before + −.", "Math"],
  ["0.25 as a fraction is", "1/4", "1/2", "2/5", "1/5", "25/100 simplifies to 1/4.", "Math"],
  ["20% of 60 is", "12", "6", "30", "3", "0.20 × 60 = 12.", "Math"],
  ["A fair coin flipped twice: probability of two heads?", "1/4", "1/2", "1/3", "3/4", "1/2 × 1/2 independent events.", "Math"],
  ["The mean of 2, 4, 6 is", "4", "3", "6", "12", "12 ÷ 3 = 4.", "Math"],
  ["Which is deterministic across runs with a fixed seed?", "Seeded PRNG output", "Date.now()", "Math.random()", "Thread scheduling", "Same seed → same stream.", "Math"],
  // --- fastapi/flask/django ---
  ["FastAPI validates request data using", "Pydantic models", "JSON Schema files", "decorators only", "YAML", "Type hints become runtime validation.", "FastAPI"],
  ["Flask's app factory pattern exists to", "defer app construction for tests/config", "speed routing", "add async", "register CLI", "create_app(config) per environment.", "Flask"],
  ["Django's select_related prevents", "N+1 queries via SQL JOIN", "migrations", "CSRF", "template errors", "FK relations join in one query.", "Django"],
  ["Django's ORM QuerySet is", "lazy — executed on iteration", "eager always", "a raw string", "a migration", "Chaining builds a plan; iterating executes.", "Django"],
  ["Streamlit reruns", "the whole script on each interaction", "only the changed widget", "nothing after first load", "the browser", "Top-to-bottom rerun is the execution model.", "Streamlit"],
  ["Streamlit @st.cache_resource is for", "shared objects like loaded models", "dataframes", "session state", "page config", "cache_data returns copies; resources are singletons.", "Streamlit"],
  // --- testing/algorithms/misc ---
  ["A unit test's key property is", "isolated from slow externals", "it uses the real DB", "it tests the UI", "it runs in production", "Mocks/stubs replace I/O at the seams.", "Testing"],
  ["Testing 9.99/10/100/100.01 targets", "boundaries", "randomness", "performance", "styles", "Behaviour flips at range edges.", "Testing"],
  ["encode(decode(x)) == x is a", "roundtrip property", "unit case", "smoke check", "lint rule", "Property-based tests assert invariants over generated inputs.", "Testing"],
  ["A capstone in this platform awards", "+25 XP", "+15 XP", "+10 XP", "+50 XP", "Lessons 15, quizzes 10, math 3, capstone 25.", "Platform"],
  ["The platform's XP identity is", "15L + 25C + 10Q + 3M + 5G", "XP is random", "XP equals minutes studied", "XP is client-reported", "Games/drills grant 5 XP each since v2.0.", "Platform"],
  ["Learning paths exist to", "order courses by dependency", "hide courses", "replace quizzes", "sell certificates", "Curated routes through the catalog.", "Platform"],
  ["Certificates verify via", "public verification codes", "email links only", "QR codes only", "honour system", "/certificates/<code> is the public check.", "Platform"],
  ["The Daily Drill is", "the same set of questions for everyone that day", "random per user", "only for members", "math only", "Date-seeded determinism — a shared daily challenge.", "Platform"],
];

export const DRILL_BANK: QuizQuestion[] = RAW.map(([q, right, w1, w2, w3, explain, tag]) => {
  const slot = hashString(q) % 4;
  const wrongs = [w1, w2, w3];
  const options = [...wrongs];
  options.splice(slot, 0, right);
  return { q, options: options as QuizQuestion["options"], answer: slot, explain, tag };
});

// ---------- True/False Blitz ----------

export type TrueFalseItem = { statement: string; isTrue: boolean; explain: string };

const TF_RAW: [statement: string, isTrue: boolean, explain: string][] = [
  ["Python lists can contain mixed types.", true, "Heterogeneous by design — [1, 'a', None] is valid."],
  ["Tuples in Python can be appended to.", false, "Tuples are immutable; use lists."],
  ["In JavaScript, '2' + 2 equals 4.", false, "It's '22' — string concatenation wins when either operand is a string."],
  ["Array.prototype.forEach returns a new array.", false, "It returns undefined; use map to transform."],
  ["git merge creates a merge commit even on fast-forward-able branches by default.", false, "Fast-forward just moves the pointer unless --no-ff is used."],
  ["git pull is fetch plus merge.", true, "It fetches the remote then integrates it."],
  ["An INNER JOIN can return fewer rows than either table.", true, "Non-matching rows drop."],
  ["HAVING can appear without GROUP BY in standard SQL.", true, "It then treats the whole result as one group."],
  ["CSS specificity: an ID selector beats ten class selectors.", true, "IDs outweigh any number of classes."],
  ["Flexbox can wrap items onto multiple lines.", true, "flex-wrap: wrap."],
  ["A Promise can resolve twice.", false, "Settles exactly once; later calls are ignored."],
  ["TypeScript types exist at runtime.", false, "They're erased at compile time."],
  ["React state updates are always synchronous in the DOM.", false, "They're batched; effects run after commit."],
  ["In Next.js App Router, server components can read a database directly.", true, "No /api hop needed for your own UI."],
  ["Docker containers share the host kernel.", true, "Unlike VMs, there's no guest OS."],
  ["Docker images become smaller when you delete files in a later layer.", false, "Deletions don't shrink earlier layers — flatten or rebuild."],
  ["Kubernetes Deployments keep old ReplicaSets to enable rollback.", true, "rollout undo re-activates the previous one."],
  ["A liveness probe failure removes the Pod from Service endpoints.", false, "That's readiness; liveness failure restarts the container."],
  ["systemctl enable immediately starts a service.", false, "It only wires it into boot; start does the live start."],
  ["Running processes as root inside a container is common by default.", true, "Which is why USER 10001 is the hardening habit."],
  ["HTTPS guarantees the site is trustworthy.", false, "It proves encryption, not honesty."],
  ["Password hashing with a per-user salt defeats rainbow tables.", true, "Precomputed tables no longer match."],
  ["A cache hit rate of 95% means the DB sees 5% of reads.", true, "1 − hit rate reaches the origin."],
  ["Eventual consistency means replicas may briefly disagree.", true, "They converge given time and no new writes."],
  ["Queues make every feature faster.", false, "They trade immediacy for resilience; latency increases."],
  ["The Linux permission bit 'x' on a directory means execute its files.", false, "It means traverse/enter the directory."],
  ["kill -9 allows the process to flush its buffers.", false, "SIGKILL skips all handlers."],
  ["Overfitting means great training scores and poor generalisation.", true, "The classic train/test gap."],
  ["Randomly splitting time-series data is safe.", false, "It leaks the future into training; split by time."],
  ["Amortised O(1) append means every single append is O(1).", false, "One resize is O(n); the average over the sequence is O(1)."],
  ["Binary search works on unsorted arrays.", false, "Sorted order is the precondition."],
  ["A stable sort keeps equal elements in their original order.", true, "Merge sort and Timsort are stable."],
  ["idempotent HTTP methods include GET and PUT.", true, "PUT sets state to the same result on repeat."],
  ["JWTs are trivially revocable.", false, "They're valid until expiry without extra revocation machinery."],
  ["Rate limiting protects against credential stuffing.", true, "Slows brute force to a crawl."],
  ["The Daily Drill awards XP twice per day if you replay it.", false, "Once per calendar day — engine idempotency by date."],
  ["Guest progress on this site is stored in Postgres.", false, "Guests use localStorage; accounts use Postgres."],
];

export const TRUE_FALSE_BANK: TrueFalseItem[] = TF_RAW.map(([statement, isTrue, explain]) => ({
  statement, isTrue, explain,
}));
