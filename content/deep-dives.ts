// Hand-written advanced lessons. Kept separate so content:convert can't overwrite them.
import type { Subject } from "@/lib/content/schema";

type Lesson = Subject["units"][number]["lessons"][number];
type Quiz = [q: string, right: string, w1: string, w2: string, w3: string, explain: string];

export function lesson(id: string, title: string, objectives: string[], body: string, key_points: string[], practice: string[], quiz: Quiz[], code: Lesson["code"] = []): Lesson {
  return {
    id, title, minutes: 20, objectives, body, code, key_points, practice,
    quiz: quiz.map(([q, right, w1, w2, w3, explain], i) => {
      const options = [w1, w2, w3];
      const answer = (i + Number(id.slice(-1))) % 4;
      options.splice(answer, 0, right);
      return { q, options, answer, explain };
    }),
  };
}
const run = (lang: "python" | "python-data" | "js" | "html", label: string, source: string, hint: string) => [{ lang, label, source, hint, runnable: true }];

export const DEEP_DIVES: Record<string, Lesson> = {
  math_foundations: lesson("mf-901", "Base Rates: Reading Probabilities Honestly",
    ["Turn percentages into counts", "Explain why rare events produce false alarms"],
    "## The puzzle\nFraud is 1% of payments. A detector catches 90% of fraud and wrongly flags 9% of honest payments. A payment is flagged. How likely is fraud?\n\n## Count 1,000 payments\n| Group | Total | Flagged |\n|---|---|---|\n| Fraud | 10 | 9 |\n| Honest | 990 | about 89 |\n\nOnly 9 of about 98 flags are fraud: roughly **9%**.\n\n## Why\nThe honest group is so large that a small error rate outnumbers the real cases. This is Bayes' rule, done by counting.",
    ["Start with the base rate", "Counts are easier than percentages", "A good detector can still be mostly wrong on rare events"],
    ["Repeat the table with fraud at 10%."],
    [["In the example, about what share of flags are fraud?", "9%", "90%", "1%", "81%", "9 true flags out of about 98."], ["What makes false alarms dominate?", "The event is rare", "The sample is random", "The detector is slow", "Percentages were rounded", "Most items are honest, so their errors add up."], ["If fraud becomes more common, a flag is", "more likely to be real", "less likely to be real", "equally likely to be real", "always real", "A higher base rate raises the share of true flags."]]),

  python_programming: lesson("py-901", "Generators: Process Data One Item at a Time",
    ["Write a generator with yield", "Chain generators into a pipeline"],
    "## The problem\nA list holds every item in memory at once.\n\n## yield\nA function containing `yield` returns a **generator**. It pauses after each value and resumes when asked for the next.\n\n## Pipelines\n`(n * n for n in source)` is a generator expression. Nothing runs until something consumes it.\n\n## One pass\nAfter a generator is used up, it stays empty. Create a new one to read again.",
    ["yield pauses and resumes", "Generators are lazy", "A generator can be consumed once"],
    ["Add a stage that keeps only even squares."],
    [["What does yield do?", "Produces a value and pauses", "Ends the program", "Prints a value", "Copies a list", "Execution resumes on the next request."], ["When does a generator expression compute?", "When consumed", "When defined", "At import", "Never", "It is lazy."], ["Summing the same generator twice gives what the second time?", "0", "The same total", "An error", "Double", "It is already exhausted."]],
    run("python", "Lazy pipeline", "def count(limit):\n    for n in range(1, limit + 1):\n        yield n\n\nsquares = (n * n for n in count(5))\nprint(sum(squares))\nprint(sum(squares))", "Predict both lines before running.")),

  html_css_programming: lesson("hc-901", "Container Queries: Components That Adapt",
    ["Declare a size container", "Style children by container width"],
    "## Beyond the viewport\nMedia queries ask how wide the **window** is. A card in a narrow sidebar needs to know how wide its **parent** is.\n\n## Two steps\n1. On the parent: `container-type: inline-size`\n2. On the children: `@container (min-width: 400px) { ... }`\n\n## Limit\nA container query styles descendants, not the container itself.",
    ["Media queries read the viewport", "Container queries read an ancestor", "Set container-type first"],
    ["Add a third layout above 600px."],
    [["What does @container check by width?", "A containing ancestor", "The screen", "The printer", "The font", "It follows the component's space."], ["Which property creates a width container?", "container-type: inline-size", "display: block", "width: 100%", "position: relative", "This enables inline-size queries."], ["Can a query restyle the container it measures?", "No, only descendants", "Yes, always", "Only on phones", "Only with JavaScript", "This avoids circular sizing."]],
    run("html", "Resizable card", "<style>.box{container-type:inline-size;resize:horizontal;overflow:auto;border:1px solid;width:250px}.card{display:flex;flex-direction:column}@container (min-width:400px){.card{flex-direction:row;gap:2rem}}</style>\n<div class=\"box\"><div class=\"card\"><h3>Lesson</h3><p>Drag the corner to widen.</p></div></div>", "Drag the box wider than 400px.")),

  js_programming: lesson("js-901", "Concurrency: Promise.all and allSettled",
    ["Run independent tasks together", "Handle partial failure"],
    "## Sequential is slow\nTwo one-second requests awaited in turn take about two seconds. Start both, then await, and they take about one.\n\n## Choose a combinator\n- `Promise.all` rejects as soon as any task fails.\n- `Promise.allSettled` waits for every task and reports each outcome.\n\n## Caution\nRejection does not cancel the other tasks. Use `AbortController` for requests you want to stop.",
    ["Start independent work together", "all fails fast", "allSettled reports everything"],
    ["Make one task reject and compare both methods."],
    [["Two independent 1s tasks run together take about", "1 second", "2 seconds", "0 seconds", "4 seconds", "They wait at the same time."], ["Which reports every outcome?", "Promise.allSettled", "Promise.all", "Promise.race", "await alone", "Each entry has a status."], ["When Promise.all rejects, other tasks", "keep running", "are cancelled", "restart", "are deleted", "Promises do not cancel themselves."]],
    run("js", "Timed tasks", "const wait = (ms, v) => new Promise(r => setTimeout(() => r(v), ms));\nconst t = Date.now();\nPromise.all([wait(500, 'a'), wait(500, 'b')]).then(v => console.log(v, Date.now() - t, 'ms'));", "Compare with two awaits in a row.")),

  data_science: lesson("ds-901", "Simpson's Paradox: When Totals Mislead",
    ["Compare groups before totals", "Spot a confounder"],
    "## Two support teams\n| Cases | Team A | Team B |\n|---|---|---|\n| Easy | 9/10 (90%) | 80/100 (80%) |\n| Hard | 30/100 (30%) | 2/10 (20%) |\n| All | 39/110 (35%) | 82/110 (75%) |\n\nA wins in **both** groups yet loses overall.\n\n## Why\nA received mostly hard cases. Difficulty affects both who got the case and the outcome: it is a confounder.\n\n## Habit\nBefore comparing totals, ask how the groups were assigned.",
    ["Totals can reverse group results", "Case mix matters", "Look for confounders"],
    ["Change the case mix so the totals agree with the groups."],
    [["Who does better on hard cases?", "Team A", "Team B", "Both equal", "Unknown", "30% beats 20%."], ["Why does B win overall?", "B had more easy cases", "B is better in each group", "The sums are wrong", "A had fewer cases", "The mix drives the total."], ["A confounder is", "a factor tied to both assignment and outcome", "a typing error", "a chart type", "a missing row", "Here it is difficulty."]]),

  machine_learning: lesson("ml-901", "Choosing a Threshold: Precision vs Recall",
    ["Compute precision and recall", "Pick a threshold from error costs"],
    "## Scores, then decisions\nA classifier outputs a score. The **threshold** turns it into yes or no.\n\n## Two measures\n- Precision: of those flagged, how many were right?\n- Recall: of the real positives, how many were found?\n\nLowering the threshold never lowers recall, and often lowers precision.\n\n## Choose by cost\nIf a miss is expensive, lower it. If a false alarm is expensive, raise it. Choose on validation data, never the test set.",
    ["0.5 is only a default", "Recall counts misses", "Tune on validation data"],
    ["Find the lowest threshold with precision of 1.0."],
    [["8 true positives and 2 false positives give precision of", "0.8", "0.2", "0.25", "1.0", "8 / (8 + 2)."], ["Lowering the threshold makes recall", "stay the same or rise", "always fall", "become zero", "equal precision", "More items get flagged."], ["Where should the threshold be chosen?", "On validation data", "On the test set", "Before collecting data", "In production only", "The test set stays untouched."]],
    run("python", "Sweep thresholds", "data = [(0.9,1),(0.8,1),(0.7,0),(0.6,1),(0.4,0),(0.3,1),(0.2,0)]\nfor t in (0.25, 0.5, 0.75):\n    tp = sum(y for s,y in data if s >= t)\n    flagged = sum(s >= t for s,y in data)\n    print(t, 'precision', round(tp/flagged,2), 'recall', tp/sum(y for s,y in data))", "Watch the trade-off.")),

  intro_ai: lesson("ai-901", "Testing an AI System Before Trusting It",
    ["Build a small evaluation set", "Compare changes fairly"],
    "## Demos deceive\nOne impressive answer says little about the next hundred.\n\n## Build an evaluation set\nCollect 20 or more real tasks, including awkward ones: missing information, ambiguity and questions with no answer. Write down what counts as a pass **before** running.\n\n## Compare\nChange one thing at a time and rerun the whole set. Repeat runs, because answers can vary.\n\n## Read failures\nA score tells you how often; the failures tell you why.",
    ["Define passing first", "Include hard and unanswerable cases", "Rerun everything after a change"],
    ["Write five test cases for a task you do weekly."],
    [["When should pass criteria be written?", "Before running", "After seeing answers", "Never", "After launch", "This prevents moving the goalposts."], ["Why rerun the whole set?", "A fix can break other cases", "It saves time", "Scores always rise", "It trains the model", "That is a regression."], ["A good test set includes", "unanswerable questions", "only easy questions", "one example", "only past successes", "They reveal invented answers."]]),

  scikit_learn: lesson("sk-901", "Leakage and Honest Cross-Validation",
    ["Recognise preprocessing leakage", "Cross-validate a whole pipeline"],
    "## Leakage\nIf you fit a scaler or select features on all the data, the validation folds have influenced training, and scores look too good.\n\n## Fix\nPut preprocessing and model in one `Pipeline` and pass that to `cross_val_score`. Each fold then fits its steps on training data only.\n\n## Related traps\nUse `TimeSeriesSplit` for ordered data and `GroupKFold` when rows share a person or source.\n\nFurther reading: [scikit-learn common pitfalls](https://scikit-learn.org/stable/common_pitfalls.html).",
    ["Split before fitting anything", "Cross-validate the pipeline", "Match the splitter to the data"],
    ["Add SelectKBest inside the pipeline."],
    [["Fitting a scaler on all data first is", "data leakage", "good practice", "regularisation", "boosting", "Validation data influenced training."], ["What should be cross-validated?", "The whole pipeline", "Only the model", "Only the scaler", "The test labels", "Steps are refit per fold."], ["Rows from one patient in several folds call for", "GroupKFold", "KFold with shuffle", "a bigger model", "no validation", "Groups stay together."]],
    run("python-data", "Pipeline CV", "from sklearn.datasets import load_iris\nfrom sklearn.pipeline import make_pipeline\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.model_selection import cross_val_score\nX, y = load_iris(return_X_y=True)\npipe = make_pipeline(StandardScaler(), LogisticRegression())\nprint(cross_val_score(pipe, X, y, cv=5).mean())", "The scaler is refit in every fold.")),

  tensorflow: lesson("tf-901", "Stopping at the Right Time",
    ["Read training and validation loss", "Use EarlyStopping"],
    "## The curve\nTraining loss usually keeps falling. When validation loss turns upward, the model is memorising.\n\n## Callback\n```python\nstop = tf.keras.callbacks.EarlyStopping(\n    monitor='val_loss', patience=3, restore_best_weights=True)\nmodel.fit(x, y, validation_split=0.2, epochs=100, callbacks=[stop])\n```\n\n## Note\n`validation_split` takes the **last** rows before shuffling. Shuffle ordered data first, except time series, where a later validation period is what you want.",
    ["Watch validation loss", "patience tolerates noise", "Restore the best weights"],
    ["Try patience 1 and 10 and compare the stopping epoch."],
    [["Rising validation loss with falling training loss means", "overfitting", "underfitting", "a finished model", "a syntax error", "The model is memorising."], ["patience=3 means", "wait 3 epochs without improvement", "train 3 epochs", "use 3 layers", "repeat 3 times", "Then training stops."], ["restore_best_weights=True", "returns to the best epoch", "deletes weights", "doubles training", "changes the data", "Otherwise you may keep later, worse weights."]]),
};
