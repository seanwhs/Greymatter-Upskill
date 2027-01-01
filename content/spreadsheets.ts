// Hand-written course.
import type { Subject } from "@/lib/content/schema";
import { lesson as L } from "./deep-dives";

/**
 * Spreadsheet 'recipes' are cells you type, not programs the browser can run,
 * so they ship as display-only blocks (runnable: false) with an explicit note.
 * Every lesson pairs one with Python doing the same job, to foreshadow graduating.
 */
const RECIPE_NOTE =
  "Not a terminal: these are formulas you type into cells. Open any spreadsheet app (LibreOffice Calc, Google Sheets, Excel) and type these in.";
const recipe = (label: string, source: string, hint: string, note = RECIPE_NOTE) => [
  { lang: "shell" as const, label, source, hint, runnable: false, note },
];
const py = (label: string, source: string, hint: string) => [
  { lang: "python" as const, label, source, hint, runnable: true },
];

export const SUBJECT: Subject = {
  id: "spreadsheets",
  title: "Spreadsheets That Scale",
  icon: "📗",
  color: "#16A34A",
  tagline: "Your first real programming is a grid of formulas — and knowing when to leave it",
  difficulty: "Beginner",
  duration: "≈ 2.5 hours",
  path_tags: ["data", "math"],
  description:
    "Start with the grid you already know and take it seriously: values versus formulas, references that lock, functions that summarise, lookups that decide, pivots that group, charts that tell the truth. Then meet the traps that only appear at scale — hidden formats, drifting copies, fifteen-digit rounding — and learn the honest dividing line between a spreadsheet that serves you and a spreadsheet that has quietly become production.",
  prereqs: ["_none — the true starting line_", "Any spreadsheet app: LibreOffice Calc, Google Sheets or Excel"],
  outcomes: [
    "Read a formula as a declaration of intent, not a button press",
    "Choose relative and absolute refs deliberately instead of by accident",
    "Summarise, filter, group and chart data without corrupting it",
    "Explain float precision and copy-drift as the real spreadsheet risks",
    "Decide, from a repeatable checklist, when to move from cells to code",
  ],
  units: [
    {
      title: "Unit 1 · Thinking in grids",
      blurb: "What a cell holds, what a range means, and why the fill handle is your first loop.",
      lessons: [
        L(
          "sp-101",
          "Cells, ranges, and the two things you type",
          [
            "Tell a value from a formula at a glance",
            "Predict what drag-fill does to relative and absolute references",
            "Explain why a spreadsheet recomputes without being re-run",
          ],
          "## The two things you can type\nA cell holds **data** (a number, some text) or a **formula**: a recipe that starts with `=`. That `=` is the entire signal — you are declaring how a value is *made*, not what it says. Type `12*3` and the cell keeps text; type `=B2*1.2` and the cell keeps a dependency, which is why a spreadsheet re-answers you every time an input changes. You are not clicking a calculator, you are stating a rule.\n\n| You type | The cell holds |\n|---|---|\n| `2025` | the number 2025 |\n| `=SUM(B2:B9)` | a calculation over a rectangle |\n| ` =A1+1` | text — a stray space hid your intent |\n\n## Ranges are geometry\n`A1:B9` names the **rectangle**, so `SUM` sees eighteen cells whether or not you can see them. `A1,B1` names two separate cells. Functions consume ranges, never the rows you happen to be looking at.\n\n## Fill is your first loop\nDrag a cell's **fill handle** and **relative** references shift (`A2` becomes `A3`) while **absolute** references stay put. `$` locks a part: `$B$2` locks both, `B$2` locks the row, `$B2` locks the column. One pay formula, copied down 500 rows, reading one shared rate — that is the same deal a `for` loop offers in code.",
          [
            "A formula is a dependency; a value is just a fact",
            "Ranges name rectangles, not the rows on screen",
            "`$` locks the column, the row, or both — choose on purpose",
            "Drag-fill applies one rule per row, which is what a loop does",
          ],
          [
            "Type a rate into one cell, write twelve formulas that reference it with `$B$2`, then change the rate once and watch all twelve move.",
            "Toggle the view that shows formulas instead of results and check that no cell hides a typed number where you expect a calculation.",
          ],
          [
            [
              "Typing = at the start of an entry tells the app that",
              "the cell holds a recipe to compute, not the text you typed",
              "the cell is locked against future edits",
              "the cell should be formatted as currency",
              "the cell now depends on other cells and recalculates with them",
              "The equals sign is intent: from here on it is a formula.",
            ],
            [
              "Dragging a cell containing $B$2 one column right and two rows down leaves",
              "$B$2",
              "B4",
              "$B4",
              "D$2",
              "Both parts are locked, so the reference cannot drift.",
            ],
            [
              "Why is drag-fill genuinely like a loop?",
              "one rule is re-applied to each row with that row's own references",
              "it copies only the numbers currently displayed",
              "it records your keystrokes for later playback",
              "it asks the server to recalculate the sheet",
              "You wrote the rule once; the grid runs it per row.",
            ],
          ],
          [
            ...recipe(
              "Formula anatomy and fill",
              `A1  Hours      B1  Rate      C1  Pay
A2  7.5          B2  24          C2  =A2*$B$2
A3  6                          C3  drag C2 down with the fill handle
=SUM(C2:C9)        the rectangle is summed, not the visible rows
=COUNT(A2:A9)      numeric entries only
=SUM(A2:A9,A12:A19)   a comma unions two separate stretches of the same column`,
              "Predict what C3 contains before you drag, then check the formula bar.",
            ),
            ...py(
              "The same grid, written as a loop",
              `hours = [7.5, 6, 8, 9.25]
rate = 24                      # one cell everything points at, like $B$2
pay = [h * rate for h in hours]  # drag-fill written out as a loop
for h, p in zip(hours, pay):
    print(f"{h:>5} hours -> {p:6.2f}")
print("total pay", round(sum(pay), 2))`,
              "Change `rate` once and every line moves — exactly like editing the absolute reference.",
            ),
          ],
        ),
        L(
          "sp-102",
          "Format, order, and trust",
          [
            "Separate what a cell stores from what it displays",
            "Explain why sorting one column alone can destroy a dataset",
            "Build a habit that checks a result before you believe it",
          ],
          "## Display is not truth\nA **number format** changes the paint, never the value. A cell showing `0.00` can hold 0.0041 and still be inside your sum; a cell showing `£12.00` can be left-aligned text, which no `SUM` will ever include. Imported files are full of numbers stored as text, and they sum to zero without complaining.\n\n## Dates are numbers\nA date is a **day count** from an epoch (Calc and Excel count from a 1899-ish day zero; type a date and change the format to General to see the integer). That is why `=A2-A1` gives you days elapsed, and why a wrong format turns 45123 back into a raw number in front of your manager.\n\n## Sort the row, not the column\nSelect one column and sort, and only that column moves: each person keeps their old name, the old score, the old diagnosis. Nothing errors. This is how files get silently ruined — and it is why **structured tables** matter, because sorting inside a real table moves whole records together.\n\n## Trust, then verify\nRun a **mental round-trip** before you send anything: estimate the answer in your head, then ask whether the cell agrees to within an order of magnitude. Add a checks row (count of rows, sum by category against sum by team). A spreadsheet that cannot be spot-checked is a spreadsheet nobody should ship.",
          [
            "Formats hide; values persist — check the formula bar, not the pixels",
            "Dates are integers wearing a date costume",
            "Sort whole records, ideally inside a structured table",
            "A checks row (totals, counts) is the cheapest review you will ever buy",
          ],
          [
            "Type today's date, copy it, paste as unformatted text and see the serial number. Then compute days-until-a-deadline with subtraction.",
            "Add a checks row to any sheet you already own: count of rows, and two independent totals that should agree.",
          ],
          [
            [
              "A cell displays 0.00 but is counted in the SUM because",
              "the format rounds the display while the stored value stays 0.0041",
              "the format rounds the stored value too",
              "SUM treats blank-looking cells as one",
              "the sheet recalculated in the wrong order",
              "Formats are paint; the number underneath is what arithmetic sees.",
            ],
            [
              "Sorting only the Score column of a student table is dangerous because",
              "each row keeps its old neighbours, quietly mismatching names and scores",
              "it deletes duplicate scores",
              "it converts dates to text",
              "it changes the sort order of every other sheet",
              "Nothing errors: only the selected column moved, so records are torn apart.",
            ],
            [
              "Subtracting one formatted date cell from another works because",
              "dates are day counts from an epoch, so subtraction gives days",
              "the app converts both to text and compares them",
              "dates are stored as time strings in milliseconds",
              "formats apply arithmetic rules to calendars",
              "The format renders the integer; the integer is what is stored.",
            ],
          ],
          [
            ...recipe(
              "Trust checklist to run on any sheet",
              `=ISNUMBER(A2)             is this really a number, or text wearing a number?
=COUNT(A2:A9)             numbers counted
=COUNTA(A2:A9)            everything non-empty counted
=COUNT(A2:A9)=COUNTA(A2:A9)   false means blanks or text are hiding in the column
select the date column, format as General -> you see day-count integers
select any cell, Ctrl+A then Data > Sort by a key column: whole rows move`,
              "Run the two COUNT checks first: the gap between them is the size of your invisible problem.",
            ),
            ...py(
              "A date is an integer in disguise",
              `from datetime import date, timedelta

epoch = date(1899, 12, 30)      # the day zero spreadsheets count from
d = date(2025, 3, 1)
serial = (d - epoch).days
print(d, "is stored as", serial)
print("minus 7 days:", epoch + timedelta(days=serial - 7))
print("days elapsed:", (date(2025, 3, 9) - d).days)`,
              "Same mechanism, visible: the store is a number, the format is the costume.",
            ),
          ],
        ),
      ],
    },
    {
      title: "Unit 2 · The functions that matter",
      blurb: "Summarise, decide, look up: three verbs cover most real spreadsheet work.",
      lessons: [
        L(
          "sp-201",
          "SUM, AVERAGE, COUNT and COUNTIF: the summary family",
          [
            "Explain what a function does with a blank, a zero and a text cell",
            "Pick the right counter for the question being asked",
            "Compute a weighted average with SUMPRODUCT",
          ],
          "## What a range really feeds in\nSummary functions take a **rectangle** and fold it to one number. The trap is that blanks, zeros and text are three different things. `SUM` ignores blanks and text. `AVERAGE` divides by the cells it *used*, so a blank score is skipped rather than counted as zero — your class average quietly rises because someone was absent. `COUNT` counts numeric entries, `COUNTA` counts anything non-empty, and the gap between the two is your missing-data report.\n\n| Function | Skips | Answers |\n|---|---|---|\n| `SUM` | blanks, text | how much in total |\n| `AVERAGE` | blanks, text | typical value of what exists |\n| `COUNT` | blanks, text, zero-as-text | how many are measured |\n| `COUNTIF(range,\"Refund\")` | — | how many match a condition |\n\n## Weighted averages\nAveraging three percentages is only fair when they carry equal size. If one exam is 30%, another 20%, another 50%, the honest answer is a **weighted average**: multiply each score by its weight, sum, divide by total weight. `SUMPRODUCT(weights,scores)` does it in one line. This is not spreadsheet trivia — it is the difference between a true grade and a flattering one (the same care the Math Foundations course asks of percentages).\n\n## Say the question out loud\n`SUMIF` and `SUMIFS` exist because 'how much' and 'how much, for this one thing' are different questions. Pick the function the way you would pick a sentence.",
          [
            "Blank is not zero: AVERAGE skips blanks and inflates your result",
            "COUNT versus COUNTA is a missing-data report you get for free",
            "Unequal sizes need a weighted average, not AVERAGE",
            "Name the question first, then choose SUM, COUNTIF or SUMIFS",
          ],
          [
            "Build a five-row score table with one blank, one zero and one typo like 'ninety'. Read AVERAGE, COUNT and COUNTA and explain the three different stories they tell.",
            "Recompute your weighted average two ways — SUMPRODUCT, and the long multiply-then-divide form — and confirm they agree.",
          ],
          [
            [
              "AVERAGE over 10, 20 and one blank cell returns",
              "15, because the blank is skipped entirely",
              "10, because the blank counts as zero",
              "30, because blanks are treated as maximum",
              "an error until every cell is filled",
              "AVERAGE divides by the cells it used, so absentees vanish from the denominator.",
            ],
            [
              "Which counts rows where the Status column says Refund?",
              "COUNTIF",
              "COUNT",
              "SUMIF over the amounts",
              "COUNTA over the whole table",
              "COUNTIF is count with a condition attached.",
            ],
            [
              "A plain AVERAGE misleads when",
              "the values carry very different weights or sizes",
              "the values are all integers",
              "one value is a zero you typed",
              "the range has more than ten cells",
              "Equal treatment of unequal sizes is the error, not the arithmetic.",
            ],
          ],
          [
            ...recipe(
              "Summary family, typed into a sheet",
              `Scores in A2:A7, weights in B2:B7
=SUM(A2:A7)                    total of what exists
=AVERAGE(A2:A7)                mean of what exists (blanks skipped, not zeroed)
=COUNT(A2:A7)                  numeric entries only
=COUNTA(A2:A7)                 non-empty entries, text included
=COUNTIF(A2:A7,\">=70\")          how many pass
=SUMPRODUCT(B2:B7,A2:A7)/SUM(B2:B7)   weighted average`,
              "Leave one score blank and one as 0, then re-read every line and explain each change.",
            ),
            ...py(
              "SUMPRODUCT as an ordinary loop",
              `scores = [9, 7, 0, None]        # None is a blank cell; 0 is a typed zero
nums = [s for s in scores if isinstance(s, int)]
print("SUM-like", sum(nums), "| counted", len(nums),
      "| blanks", scores.count(None))
print("AVERAGE the sheet sees", round(sum(nums) / len(nums), 2))
weights, values = [0.3, 0.2, 0.5], [80, 90, 70]
weighted = sum(w * v for w, v in zip(weights, values)) / sum(weights)
print("SUMPRODUCT-like weighted", round(weighted, 2),
      "| naive mean", round(sum(values) / len(values), 2))`,
              "Note how many lines it takes to state the blank-cell rule once, honestly.",
            ),
          ],
        ),
        L(
          "sp-202",
          "IF, XLOOKUP/VLOOKUP: the logic family",
          [
            "Write a decision as one formula, and read nesting without panic",
            "Explain why classic VLOOKUP can return a near miss instead of nothing",
            "Treat #N/A and #DIV/0! as messages about data",
          ],
          "## A decision, stated declaratively\n`IF(score>=70,\"Pass\",\"Fail\")` is not a button, it is a claim about every row at once. Stack them and you get rules: `IF(a, x, IF(b, y, z))` works but hides the order, and one forgotten bracket is a bad week. **IFS** puts each test on its own line and still stops at the first match, so keep the tests ordered from tightest to loosest.\n\n## Lookups move information between tables\n`VLOOKUP(needle, table, col, FALSE)` finds a row and reaches to a column on its **right**; the match column must be leftmost, and inserting a column shifts the index in every formula. Its classic **approximate match** default is the famous ambush: with `TRUE` (or the argument omitted) it returns the nearest row *below* the needle instead of reporting nothing, which is how a tax band silently becomes the wrong band. **XLOOKUP** matches exactly by default, looks either direction, and lets you name the not-found answer.\n\n## Errors are data\n`#N/A` says 'no match', `#DIV/0!` says 'zero denominator', `#VALUE!` says 'text where math was expected'. Errors are informative but sticky: they propagate through arithmetic into your totals. `IFERROR` can replace them — use it to give a *better answer*, never to hide a question, or you have built a sheet that reports nothing when the data is broken. Missing SKUs are a real finding worth counting.",
          [
            "IF states a rule for every row at once; IFS keeps multi-way rules readable",
            "Approximate match is a feature for banded scales and a bug everywhere else",
            "Errors spread through arithmetic, so handle them deliberately",
            "IFERROR should answer a question, not silence one",
          ],
          [
            "Make a lookup table of five SKUs, then look up a SKU that is not there and read what each function answers.",
            "Write one classification three ways: nested IF, IFS, and a lookup table — and compare how each reads six months later.",
          ],
          [
            [
              "VLOOKUP with approximate match can surprise you because it",
              "returns the nearest lower row instead of reporting no match",
              "always returns the first row of the table",
              "only matches text, never numbers",
              "requires the answer column to be leftmost",
              "Approximate match is meant for sorted bands, and quietly wrong elsewhere.",
            ],
            [
              "An #N/A inside a column of line totals means",
              "the lookup found no matching row, and the error will spread into totals",
              "the sheet is corrupt and must be rebuilt",
              "the cell is formatted as text",
              "the value is zero",
              "It is a message from the data: a key is missing, not that arithmetic broke.",
            ],
            [
              "IFS is usually clearer than deeply nested IF because",
              "each test sits on its own line in reading order",
              "it evaluates every branch and picks the best",
              "it does not need a fallback value",
              "it is faster to calculate",
              "Same first-match behaviour, far less bracket archaeology.",
            ],
          ],
          [
            ...recipe(
              "Logic and lookup recipes",
              `=IF(B2>=70,"Pass","Fail")
=IFS(B2>=85,"Distinction", B2>=70,"Merit", TRUE,"Pass")   TRUE = the fallback
=VLOOKUP(A2, Products!$A:$D, 3, FALSE)   exact match, answer to the right
=XLOOKUP(A2, Products!A:A, Products!C:C, "NOT FOUND")    either direction
=IFERROR(XLOOKUP(A2, Products!A:A, Products!C:C), "check the SKU")
to count the misses: helper column =ISNA(D2), then COUNTIF that column for TRUE`,
              "Leave the fallback out of XLOOKUP once and watch the error travel into your total.",
            ),
            ...py(
              "IF and a lookup, in the open",
              `def band(score):                 # IFS: first match wins, so order matters
    if score >= 85: return "Distinction"
    if score >= 70: return "Merit"
    return "Pass"

for score in (91, 74, 42):
    print("score", score, "->", band(score))

prices = {"widget": 2.5, "gadget": 7.0}   # your lookup table
rows = [("widget", 4), ("gadget", 1), ("sprocket", 2)]
total = 0
for sku, qty in rows:
    price = prices.get(sku)               # a missing key is #N/A, not zero
    if price is None:
        print(sku, qty, "-> N/A, kept out of the total")
        continue
    total += qty * price
    print(sku, qty, "->", round(qty * price, 2))
print("total", round(total, 2))`,
              "`prices.get` returns None instead of inventing a number — the same honesty #N/A offers.",
            ),
          ],
        ),
      ],
    },
    {
      title: "Unit 3 · Doing real work",
      blurb: "Filter, group and draw — without quietly changing what the data says.",
      lessons: [
        L(
          "sp-301",
          "Tables, filters, pivot: slice without destroying",
          [
            "Name three advantages of a structured table over a loose range",
            "Explain why a filtered total can disagree with the sum",
            "Describe a pivot table as grouping plus aggregating",
          ],
          "## Make it a real table\nTurning a block of cells into a **structured table** (one row per thing, one column per attribute, headers on row 1) buys you three things at once: formulas can say `Amount` instead of `G2:G4000`, the table grows when you type a new row, and filters and sorts always move whole records. Data Wrangling repeats the same advice: tidy rows before clever formulas.\n\n## Filters hide, they do not delete\nA filter is a curtain. `=SUM(Amount)` still includes every hidden row, so the status bar total and your total cell disagree and one of them is lying. **SUBTOTAL** (or AGGREGATE) sums only visible rows, which is the honest pairing for an on-screen subset, and `SUBTOTAL(3,...)` counts only the rows still visible.\n\n## A pivot is a question\nDrop categories into rows and amounts into values and you asked: total spend per category. That sentence is exactly `SELECT category, SUM(amount) FROM t GROUP BY category` — the Database and SQL course does it with keywords; a **pivot table** does it with a mouse, and only lets you pick aggregations that actually make sense (sum, count, average, max) so you cannot invent nonsense the way a bad formula can. Two warnings a pivot owner always needs: the source range can be frozen while new rows arrive below it, and pivots must be refreshed. Aggregate first; never judge by eye.",
          [
            "Structured tables give named columns, auto-growing ranges and safe sorts",
            "Filters hide rows: SUM counts hidden ones, SUBTOTAL does not",
            "A pivot is GROUP BY with aggregation options and a refresh step",
            "Check the pivot source range before you trust the totals",
          ],
          [
            "Build a twenty-row expense table, filter it to one category, then compare SUM and SUBTOTAL and explain the difference in one sentence.",
            "Pivot your expense table by category, add a new category row underneath, refresh, and describe exactly what changed.",
          ],
          [
            [
              "A pivot of category against total amount is performing",
              "a group-by followed by an aggregation",
              "a sort plus a filter",
              "a lookup into another sheet",
              "a conditional format over rows",
              "Groups collapse rows and aggregate each group: SQL GROUP BY in a GUI.",
            ],
            [
              "After filtering to one region, =SUM exceeds the visible total because",
              "SUM includes the hidden rows the filter only concealed",
              "the filter rounded the visible rows",
              "SUBTOTAL ran instead of SUM",
              "filters delete filtered-out rows",
              "Use SUBTOTAL when you mean the visible rows only.",
            ],
            [
              "Which is a real structural advantage of a structured table?",
              "formulas can reference column names and grow with new rows",
              "it stores history so nothing can be overwritten",
              "it locks cells against editing",
              "it converts dates into numbers automatically",
              "Named columns and auto-expanding ranges are the day-to-day wins.",
            ],
          ],
          [
            ...recipe(
              "Slice and group without wrecking anything",
              `select the data, insert a structured table, give it a name
filter: header arrow > uncheck all > pick Food
=SUM(Amount)                 hidden rows are still included
=SUBTOTAL(109, Amount)       visible rows only (109 = SUM, ignore hidden)
pivot: rows = Category, values = SUM of Amount, then filter one month
right-click the pivot > Refresh after adding rows`,
              "Deliberately hide rows with a filter and watch SUM and SUBTOTAL disagree — that gap is the lesson.",
            ),
            ...py(
              "A pivot table is a dictionary loop",
              `rows = [("Food", 42.5), ("Travel", 18), ("Food", 30.1),
        ("Software", 9.99), ("Travel", 7)]
totals = {}
for cat, amt in rows:                       # GROUP BY cat, SUM(amt)
    totals[cat] = totals.get(cat, 0) + amt
for cat in sorted(totals, key=totals.get, reverse=True):
    print(f"{cat:<9} {totals[cat]:8.2f}")
print("rows", len(rows), "-> groups", len(totals))`,
              "Six lines, no menu, and the grouping rule is visible for review.",
            ),
          ],
        ),
        L(
          "sp-302",
          "Charts that don't lie",
          [
            "Explain why bar charts must start at zero",
            "Match chart type to what the x-axis actually is",
            "State the single message a chart is carrying",
          ],
          "## Bar length is a ratio claim\nReaders do not read bar labels, they judge **length against length**. Chop the axis at 97 and a 3% rise is drawn as four times taller. A bar chart that does not start at **zero** is not emphasis, it is a different number — the shape claims multiplication while the data says addition.\n\n## Pick the type from the axis\nA **line** chart implies the x-axis is ordered and continuous, so time belongs there. Product names, teams and countries are categories: use bars. Put categories on a line and the eye invents a trend where no order exists. A **dual axis** is subtler and worse: it lets you rescale either side until any two shapes cross, agree, or diverge on request. Two axes are two rulers, and mixing rulers turns a chart into an argument.\n\n## One message, honestly dressed\nBefore drawing, finish this sentence: 'This chart shows that ___.' Put the answer in the title. Then sort categories by value rather than alphabetically, keep one unit per axis, label the interesting point instead of adding an eighth legend colour, and footnote what is excluded. That is the honesty rule the Data Science course applies to numbers — and its warning to compare groups rather than blended totals applies here too.",
          [
            "Bars start at zero because length is read as a ratio",
            "Lines need an ordered, continuous axis; categories get bars",
            "Dual axes are two rulers and can support almost any story",
            "Finish the sentence 'this chart shows that...' and make it the title",
          ],
          [
            "Take a chart you made recently, zero the axis, sort the categories by value and write a one-line title that states the finding.",
            "Draw the same two series twice on one shared axis and on two separate axes, and describe the two different impressions.",
          ],
          [
            [
              "A bar chart must start at zero because readers",
              "compare bar lengths as ratios, so a truncated axis multiplies the difference",
              "cannot read numbers off an axis",
              "expect bars to be evenly spaced",
              "need room for the chart title",
              "Truncation turns a 3% change into a visual four-fold one.",
            ],
            [
              "A line chart across five product names misleads mainly because",
              "the segments imply an order and continuity the data does not have",
              "line charts cannot show more than three values",
              "it cannot display negative values",
              "the legend becomes unreadable",
              "Line segments assert 'what happened next'; categories have no next.",
            ],
            [
              "Dual axes are risky because",
              "rescaling either series can make nearly any two shapes agree",
              "they cannot show dates",
              "one axis always has to be percentages",
              "the chart stops recalculating",
              "Two independent scales remove the constraint that makes comparison meaningful.",
            ],
          ],
          [
            ...recipe(
              "Chart honesty settings worth locking in",
              `bar chart: set vertical axis minimum to 0 (never auto-trim to fit)
sort the source rows by value before inserting, not alphabetically
chart title = the finding, e.g. "Travel doubled while Food stayed flat"
one unit per axis; if two units are needed, split into two small charts
label the one interesting point on the chart, drop the extra legend entry
footnote exclusions: what is missing, what month range, what is estimated`,
              "Insert the same chart twice: once with a trimmed axis, once from zero. Which claim does each make?",
            ),
            ...py(
              "What a trimmed axis actually claims",
              `before, after = 98, 101
real = after / before
print("real ratio", round(real, 4), "| change pct", round(100 * (after - before) / before, 2))
for low in (0, 90, 97):
    drawn = (after - low) / (before - low)
    print(f"axis starts at {low:2} -> drawn height ratio {drawn:.2f}")`,
              "One true number, three visual claims: the axis minimum is doing the arguing.",
            ),
          ],
        ),
      ],
    },
    {
      title: "Unit 4 · When the grid gets heavy",
      blurb: "The failures that grow with the file, and the moment code becomes cheaper.",
      lessons: [
        L(
          "sp-401",
          "The 15-digit trap and the silent-error census",
          [
            "Explain why 0.1 + 0.2 is not 0.3 in a cell",
            "Describe how a copied formula drifts without any error appearing",
            "Run an error census over a sheet you own",
          ],
          "## Fifteen significant digits\nNumbers live as **binary floating point**: about fifteen reliable significant decimal digits. Some familiar decimals have no exact form, so `0.1+0.2` displays 0.3 while failing `=A1=0.3`. Past 15 digits there is nowhere for the digit to go: add 1 to `1e16` and the answer is unchanged. Because a cell *displays* rounded, wrongness in the last bits never shows its face — totals land at 103.31 against an invoice of 103.30, a failure nobody can point at. Decimal care and deliberate rounding (the discipline Math Foundations builds) is the fix; a tolerance test, not `=` equality, is the habit.\n\n## Errors that make no noise\nReal spreadsheet damage is quiet. A copy changes shape when a row is inserted. Someone types `*1.2` in row 40 and `*1.15` in row 41. A **hard-coded value** — a tax rate typed inside a formula — survives five edits nobody can see. A pasted total replaces a live formula, and the file becomes a picture of arithmetic.\n\n## The folklore is real\n'Somewhere, a spreadsheet became production' is funny because it is true: forty tabs, three owners, one copy named FINAL_v7, no history, no review, a process nobody can delete. The protections are boring and effective: inputs on a dedicated sheet, rates in **named ranges**, no typed constants inside formulas, and a **checks row** where two independent totals must agree — one cell that goes red when the file has lied.",
          [
            "Floating point is exact in binary, approximate in your decimals, and invisible thanks to display rounding",
            "Test with a tolerance, never `=` on computed decimals",
            "A constant typed inside a formula is invisible to every reviewer",
            "Two independent totals that must agree give you a real warning light",
          ],
          [
            "Count three things in one of your own files: error cells, formulas containing a typed number, and formulas differing from their neighbours' shape.",
            "Add a checks row where a category total and a team total must match, and format it red on mismatch.",
          ],
          [
            [
              "=0.1+0.2=0.3 can be FALSE because",
              "those decimals have no exact binary form, so the sum differs in low-order bits",
              "the sheet adds left to right only",
              "0.3 rounds down internally",
              "the cell needs more decimal places shown",
              "Display rounding hides it; a tolerance test is the reliable check.",
            ],
            [
              "Hard-coding a rate inside a formula is dangerous mainly because",
              "reviewers cannot see or update it, and copies can drift apart row by row",
              "it slows recalculation noticeably",
              "the sheet refuses to reference it later",
              "it converts the formula to text",
              "Invisible constants are how two rows silently disagree.",
            ],
            [
              "'Became production' spreadsheets are risky because they usually lack",
              "version history, review, and any check that must pass",
              "enough columns",
              "charts, which hide problems",
              "auto-save, so edits are lost",
              "Nothing asserts correctness, so a wrong number simply looks like a result.",
            ],
          ],
          [
            ...recipe(
              "A 20-minute silent-error census",
              `Go To Special > Errors -> count error cells by type
find in formulas: any typed number that is not an input (*1.2, /1000000)
select a column of formulas, compare shapes; a different neighbour is a finding
=ROUND(x,2) for money; =ABS(a-b)<0.005 instead of =a=b
=SUMIF(checks) style row: total by category vs total by team, both must match
named range for every rate: TaxRate, FY27Days -> formulas read like sentences`,
              "Count, do not fix, on the first pass: the census number is the metric that should fall over time.",
            ),
            ...py(
              "The precision story, printed",
              `print("0.1 + 0.2 =", repr(0.1 + 0.2), "| equals 0.3?", 0.1 + 0.2 == 0.3)
print("three tenths equal 0.3?", 0.1 + 0.1 + 0.1 == 0.3)
print("1e16 + 1 == 1e16?", 1e16 + 1 == 1e16)   # nowhere left for the 1
raw = (10.105, 92.105, 1.09)
print("sum of rounded parts", sum(round(x, 2) for x in raw))
print("rounded total", round(sum(raw), 2))
print("tolerance test", abs((0.1 + 0.2) - 0.3) < 1e-9)`,
              "Two defensible totals for the same invoice — which one your finance team quotes is a policy, not arithmetic.",
            ),
          ],
        ),
        L(
          "sp-402",
          "Graduating to code",
          [
            "Translate spreadsheet operations into code one at a time",
            "Argue when a spreadsheet is still the right tool",
            "Apply the migration rule to your own files",
          ],
          "## The phrasebook is short\nAlmost every spreadsheet move already has a name in code. **XLOOKUP** is a join. A **pivot table** is a group-then-aggregate: in pandas, `df.groupby('category').amount.sum()`. Drag-fill is *vectorisation*: one operation on a whole column. A filter is a boolean mask, data validation is a schema check, and 'save a copy before touching it' is version control. Learn one column operation and one join in the Python Programming course and the vocabulary transfers; Data Wrangling then covers the messy parts.\n\n## Where the grid stays best\nThe grid is not the embarrassing option here. Spreadsheets win when the question is small, the data fits one file, the answer is visual, and one person owns it: a quoted price, a rota, a budget conversation across a table. Direct manipulation is a genuine feature — nobody reviews twenty cells better than a human eye on twenty cells.\n\n## When code becomes cheaper\nCode wins when the job repeats, when the input outgrows one person's eyeballs, when several people must work safely, and when the result must be argued about. There the advantages are procedural: work is **repeatable**, a change is a **reviewable diff** rather than 'trust me, I checked', and tests assert a total that must hold (the testing habits taught in Python Programming and DevOps).\n\nFour lines to keep: *if you did it twice, template it; if thrice, script it.*",
          [
            "Lookup joins, pivots group, fill vectorises, filters mask — the translation is one-to-one",
            "Small, visual, single-owner files are legitimately spreadsheets, not failures",
            "Code's edge is repeatable work and reviewable diffs, not superior maths",
            "Twice: template. Thrice: script.",
          ],
          [
            "Pick a sheet you rebuild monthly and write its phrasebook: the operations it performs in one line each.",
            "Rewrite one pivot as a Python script and compare which version you would rather defend in six months.",
          ],
          [
            [
              "The closest code idea to a pivot table is",
              "group the rows, then aggregate each group",
              "sort rows then filter rows",
              "a lookup into a second table",
              "a conditional format per group",
              "GROUP BY, groupby, pivot: three spellings of group-then-aggregate.",
            ],
            [
              "The strongest reason to move a model from cells into code is",
              "changes become reviewable diffs and assertions that tests can check",
              "code uses less memory than any grid",
              "spreadsheets cannot represent percentages",
              "code does not have rounding error",
              "Reviewability and enforced checks are the wins; floats are still floats.",
            ],
            [
              "A spreadsheet remains the right tool when",
              "the question is small, visual, and owned by one person who must see the inputs",
              "the data exceeds a million rows",
              "three teams edit it concurrently each day",
              "the output must recompute unattended nightly",
              "Direct manipulation and visible inputs are features at that size.",
            ],
          ],
          [
            ...recipe(
              "Decision checklist before you graduate a file",
              `does it run more than once?         once -> stay in the grid
more than one owner?                yes  -> move to code
needs an audit trail?               yes  -> move to code
rows past what you can eyeball?     yes  -> move to code
input is a live form / many files?  yes  -> move to code
if twice, template it; if thrice, script it
graduate one job at a time: keep the grid as the input screen, script the summary`,
              "The usual landing spot is a hybrid: humans type inputs in the grid, a script owns the calculation.",
            ),
            ...py(
              "Your first migration: same answer, reviewable",
              `rows = [
    ("Food", "2027-01", 42.50, True), ("Travel", "2027-01", 18.00, True),
    ("Food", "2027-01", 30.10, False), ("Software", "2027-02", 9.99, True),
]
paid = [r for r in rows if r[3]]                    # the filter/IF step
tot = sum(r[2] for r in paid)                       # the SUM step
print("claimable total", round(tot, 2))
assert tot > 0 and all(r[2] >= 0 for r in paid)     # the check cell, enforced
claim_by_cat = {}
for cat, _m, amt, ok in paid:                       # the pivot step
    claim_by_cat[cat] = claim_by_cat.get(cat, 0) + amt
print("by category", sorted(claim_by_cat.items()))
print(f"{len(rows)} rows -> {len(paid)} claimable")`,
              "The assert is the checks row you can no longer accidentally delete; the script reruns identically.",
            ),
          ],
        ),
      ],
    },
  ],
  capstone: {
    title: "The honest budget spreadsheet",
    brief:
      "Build a monthly personal or project budget in one workbook that a stranger could audit. Put every number a human types (rent, income, tax rate, category names) on an Inputs sheet, styled differently from calculations, and reference those cells absolutely or by name so no formula contains a typed constant. Include a lookup table mapping each transaction to a category, a transactions sheet using a lookup for the category, a category summary via a pivot table, and one chart that states its single message in the title. Add a checks area where two independent totals must agree. Then prove the sheet is not a black box: export or copy the transactions and recompute the same category totals with a short Python script, and confirm the two answers match to the cent. Finally write three short notes in cells: one formula you would defend, one silent error you hunted down, and one job in this file that should move to code first, and why.",
    checklist: [
      "Inputs sheet holds every typed number, styled so inputs and formulas are visually distinct",
      "No typed constants inside formulas: rates and thresholds referenced absolutely or by named range",
      "A lookup table assigns each transaction a category, with a visible not-found answer",
      "Category totals come from a pivot table over a structured table, refreshed after edits",
      "One chart starts at zero, carries a finding in its title, and needs no legend to understand",
      "Checks cells compare two independent totals and flag any disagreement",
      "A Python script recomputes the same category totals and matches the workbook",
      "Three notes name one defensible formula, one silent error found, and one job to graduate to code",
    ],
  },
  cheatsheet: `## Type this, not that
| Question | Formula | Watch out |
|---|---|---|
| How much in total? | \`=SUM(A2:A9)\` | includes hidden rows and typed zeros, skips blanks |
| Typical value? | \`=AVERAGE(A2:A9)\` | blanks are skipped, so absentees inflate it |
| How many measured? | \`=COUNT(A2:A9)\` | text cells are not numbers; compare with COUNTA |
| How many match? | \`=COUNTIF(A2:A9,">=70")\` | criteria are text: \`"Refund"\`, \`"<"&target\` |
| Weighted average? | \`=SUMPRODUCT(w,s)/SUM(w)\` | plain AVERAGE lies when sizes differ |
| Visible subset only? | \`=SUBTOTAL(109,Amount)\` | plain SUM ignores your filter |
| Look it up | \`=XLOOKUP(k,keys,vals,"none")\` | VLOOKUP's approximate default near-matches |
| Decide per row | \`=IFS(t1,r1, t2,r2, TRUE,fallback)\` | first match wins; TRUE is the fallback |
| Compare decimals | \`=ABS(a-b)<0.005\` | never \`=\` on computed floats |
| Money | \`=ROUND(x,2)\` | display rounding is not rounding |

## The grid's real risks
Formats hide values · dates are integers · text-numbers sum to nothing · sorting one column tears records apart · a constant typed inside a formula is invisible · copies drift by row · fifteen significant digits is the ceiling.

## Graduating phrasebook
| Sheet | Code |
|---|---|
| XLOOKUP / VLOOKUP | join / merge |
| pivot table | group-then-aggregate (\`groupby\`) |
| drag-fill | vectorised column operation |
| filter | boolean mask |
| data validation | schema / type check |
| copy before editing | version control |
| checks row | assertion / test |

*If you did it twice, template it; if thrice, script it.*

## Keep learning
Introduction to SQL for \`GROUP BY\` and joins · Introduction to Data Wrangling for cleaning and repeating · Python Programming for the phrasebook and tests · Introduction to Data Science for honest comparison of groups · Math Foundations for decimals, percentages and rounding.`,
  glossary: [
    ["cell", "The single addressed box that holds one value or one formula"],
    ["range", "A named rectangle of cells such as A1:B9 that functions consume as a group"],
    ["formula", "An entry starting with = that declares how a value is computed from others"],
    ["absolute reference", "A reference with $ (as in $B$2) that does not move when copied"],
    ["fill handle", "The corner grip that copies a formula down or across, shifting relative references"],
    ["SUM", "Adds the numeric cells in a range, ignoring blanks and text"],
    ["COUNTIF", "Counts cells in a range that match one condition"],
    ["IF / IFS", "One test with a then/else answer; IFS tests several in order and stops at the first match"],
    ["XLOOKUP", "Finds a key in one column and returns the matching row from another, exact by default"],
    ["#N/A", "Error meaning the lookup matched nothing; it spreads through arithmetic"],
    ["structured table", "A named, header-topped range whose formulas use column names and grow with the data"],
    ["autofilter", "Header dropdowns that hide rows temporarily without deleting them"],
    ["pivot table", "Groups rows by a field and aggregates each group: group-by with a GUI"],
    ["SUBTOTAL", "Aggregation that respects filters, so hidden rows are excluded"],
    ["float precision", "About 15 reliable significant decimal digits in binary floating point, so some decimals are approximate"],
    ["hard-coded value", "A number typed inside a formula instead of referenced from an input cell"],
  ],
};
