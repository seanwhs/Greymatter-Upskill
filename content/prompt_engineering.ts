// Hand-written course.
import type { Subject } from "@/lib/content/schema";
import { lesson as L } from "./deep-dives";

const PY = (label: string, source: string, hint: string) =>
  [{ lang: "python" as const, label, source, hint, runnable: true }];

const SHOWN = (label: string, source: string, hint: string, note: string) =>
  [{ lang: "yaml" as const, label, source, hint, runnable: false as const, note }];

export const SUBJECT: Subject = {
  id: "prompt_engineering",
  title: "Prompt Engineering",
  icon: "💬",
  color: "#EC4899",
  tagline: "The craft of asking: structure, examples, iteration, and knowing where prompting stops",
  difficulty: "Beginner",
  duration: "≈ 3 hours",
  path_tags: ["ai"],
  description:
    "A technique-and-workflow course. You learn why a prompt behaves the way it does, then build the habits that make results repeatable: a five-part structure, examples instead of adjectives, decomposition and self-consistency, a small eval set you actually rerun, system messages and tool contracts, and the failure modes that survive all of it — hallucination, drift, sycophancy. Craft, not magic words: model mechanics live in the companion Generative AI course.",
  prereqs: ["No AI background needed — Generative AI course pairs nicely"],
  outcomes: [
    "Diagnose a bad answer as an unstated decision rather than a model failure",
    "Write a five-part prompt with role, task, context, format and constraints",
    "Use few-shot examples, delimiters and output shapes to control form reliably",
    "Apply decomposition and self-consistency, and say when they backfire",
    "Run a small eval set, change one variable at a time, log prompt versions",
    "Write system prompts and tool contracts that degrade safely under injection",
    "Decide when retrieval, a different model or no model beats a better prompt",
  ],
  units: [
    {
      title: "Unit 1 · How prompts actually work",
      blurb: "One mental model, then the structure that follows from it.",
      lessons: [
        L(
          "pe-101",
          "Models complete, they don't read minds",
          ["Describe a prompt as evidence for a continuation", "List four decisions you inherit when you leave them unstated", "Turn a vague request into a checkable one"],
          "## It continues, it doesn't infer\nA model does not read a request the way a colleague does. It continues it. Every part of your message — wording, length, tone, format — is evidence about *what kind of thing this is*, and the reply is a fitting continuation of that kind.\n\nKill this first: the belief that nine words carried your whole situation. The model answered the average situation those nine words appear in.\n\n## The specificity budget\nUnmade decisions are made for you, by whatever is most common. You have limited room per prompt, so spend it on the places where your answer differs from the default.\n| Unstated | What usually arrives |\n|---|---|\n| audience | a generic explainer |\n| length | about 150 words in three bullets |\n| format | prose, even when you wanted a table |\n| missing data | invented, silently |\n\n## Why 'do what I mean' fails\n'Make it professional' has a hundred meanings. 'Every sentence under 20 words; no words like innovative or cutting-edge; British spelling' has one — and you can **check** it. Checkability beats politeness.\n\n## The habit\nBefore typing, answer three questions: who reads the result, what shape is it, and what would make me reject it. Two of the three usually fit in one line each.\n\nWhy it matters: almost every disappointing answer is a compressed specification. Unpacking it costs thirty seconds and no money, and it works on every model you will ever use.",
          ["A prompt is a sample of the answer you want, not a command", "Defaults come from frequency, not from your context", "Specific requirements beat adjectives because they are checkable", "Name the audience, the shape and the rejection criteria first"],
          ["Rewrite a request you sent this week into one sentence that could not be misread; send both and compare.", "List five decisions your last prompt left unstated, and mark which one actually changed the result."],
          [
            ["The most useful description of what a model does with your prompt is:", "it continues a pattern your message defines", "it parses your intent", "it looks up the best matching answer", "it ranks facts by reliability", "Everything in the reply is fitted to what your message implies the task is."],
            ["You never mentioned the reader. What most often happens?", "A default audience from the training pattern is assumed", "The model asks who the reader is", "It writes for a specialist", "It refuses until told", "Empty slots get filled, quietly and generically."],
            ["Which requirement is most worth spelling out?", "The exact output shape, such as row count and columns", "A polite opener", "That the answer be good", "A restatement of the question", "Shape is checkable, so both sides know when it has been met."],
          ],
          PY(
            "Who gets to decide what you meant?",
            `import random

# Toy: the probabilities are assumptions about defaults, not measurements of any model.
meanings = {"generic explainer": 0.45, "a summary": 0.25, "a bullet list": 0.15, "what you meant": 0.15}
rng = random.Random(7)

draws = []
for _ in range(40):
    r, acc = rng.random(), 0.0
    for label, p in meanings.items():
        acc += p
        if r <= acc:
            draws.append(label)
            break

for label in meanings:
    print(f"{label:18} came up {draws.count(label):2} times")
print()
print("your intent was in the room every time and won", draws.count("what you meant"), "of 40")

spec = "3 bullets, under 12 words each, manager audience, no jargon"
print("spelling it out costs", len(spec.split()), "words and the slot stops being a lottery")
`,
            "Raise 'what you meant' to 0.9 and watch how few characters it takes to get there.",
          )
        ),
        L(
          "pe-102",
          "The five-part prompt",
          ["Name the five parts and what each one fixes", "Rewrite a vague request using all five", "Judge when five parts is over-engineering"],
          "## Five parts\n| Part | What it fixes | Line you can actually write |\n|---|---|---|\n| **Role** | register and prior knowledge | support engineer writing to a non-technical customer |\n| **Task** | the single verb | rewrite this so the customer knows what happens next, and when |\n| **Context** | facts it cannot guess | refund approved; arrives in 3 working days; EU store |\n| **Format** | the shape you will paste | subject line, then at most 90 words |\n| **Constraints** | the failure you fear | no apologising, no legal hedging, keep the number 3 exact |\n\n## Before and after\n**Before:** make this email professional.\n\n**After:** the five lines above stacked in order, a `---` delimiter, then `ORIGINAL:` with the email pasted last. Four lines longer to write once, and every requirement is now something you verify instead of feel.\n\n## Placement\nTask near the top, material to be worked on last, so instructions are not buried inside payload. Use delimiters around pasted content. If one rule keeps breaking, say it twice — repetition is cheap.\n\n## When five parts is waste\nOn a two-minute question, write one. The parts are a checklist of decisions, not a form to complete: use the ones the answer depends on. Padding a prompt with an invented Role for a word count task just adds reading.\n\nWhy it matters: 'the model got it wrong' is usually 'the model answered a different question well'. The rewrite is how the question becomes yours.",
          ["Each part removes a specific class of surprise", "Instructions up front, material last, delimiters between", "Requirements written as checkable limits survive contact with the model", "Use the parts a task depends on, not all five reflexively"],
          ["Take one prompt you use often and give it an explicit Format and Constraints line; note which surprises disappeared.", "Add a sixth part — 'what to do if information is missing' — and test it on a request you know is underspecified."],
          [
            ["The Context part exists mainly because the model...", "cannot know your facts, stack, dates or audience", "has no default tone", "cannot count words", "needs the task repeated", "Those are the slots only you can fill."],
            ["What separates a strong Format line from a weak one?", "It states a shape you can check, like row count or sections", "It is written in capitals", "It asks for beautiful output", "It comes after the payload", "Checkable form is the one requirement both sides can verify."],
            ["Why put the text to be processed last?", "So the instructions are not swallowed as part of the material", "Models cannot read top down", "It is cheaper", "It raises the temperature", "Payload last plus a delimiter keeps instructions and data separate."],
          ],
          PY(
            "Assemble the parts, then price them",
            `parts = {
    "Role": "support engineer writing to a non-technical customer",
    "Task": "rewrite so the customer knows what happens next and when",
    "Context": "refund approved; arrives in 3 working days; EU store",
    "Format": "subject line, then <=90 words, no bullet lists",
    "Constraints": "no apology, no hedging, keep '3 working days' exact",
}

email = "we r sorry for the inconvenience regarding your refund blah blah"
prompt = "\\n".join(f"{k}: {v}" for k, v in parts.items())
prompt += "\\n---\\nORIGINAL: " + email

print(prompt)
print()
rough_tokens = len(prompt) // 4
print("assembled:", len(prompt.split()), "words, roughly", rough_tokens, "tokens")
print("a 4000-token input budget fits", 4000 // max(rough_tokens, 1), "prompts like this")
print("the parts cost about", sum(len(v) for v in parts.values()) // 4, "tokens; the email costs", len(email) // 4)
`,
            "Delete the Role line, rerun, and decide which surprise you just invited back.",
          )
        ),
      ],
    },
    {
      title: "Unit 2 · Techniques that earn their keep",
      blurb: "Examples, shapes, and getting the model to work in the open.",
      lessons: [
        L(
          "pe-201",
          "Examples first: few-shot and format control",
          ["Convert an adjective into demonstrated examples", "Separate instructions from data with delimiters", "Request an output shape a program can parse"],
          "## Patterns beat adjectives\nA model is superb at continuing a pattern and mediocre at interpreting abstractions. `be concise` competes with every meaning of concise; two or three input→output pairs settle the argument. **Few-shot** prompting is the highest-yield move available: show, then ask.\n\n## Delimiters: label your material\nDraw a visible line between instructions and content — triple quotes, a heading, a tag. Text inside `<data>` is material; the prose above is instructions. That habit kills most 'it rewrote my instructions instead of the paragraph' failures, and it is your first defence against hostile text (pe-302).\n\n## Ask for a shape, not a style\nProse describing a table loses to the table. For anything a program reads, request JSON, name the keys, state the types, give the null case:\n```json\n[{\"risk\": \"string\", \"likelihood\": \"low|medium|high\", \"owner\": \"string or null\"}]\n```\nAdd 'output only the JSON' plus one example row. Format drift is the most common pipeline break, and the fix costs four lines.\n\n## Style transfer\nWant your house voice? Paste two previous posts and say 'same voice, new topic'. Length, punctuation and register arrive free, which *friendly but authoritative* never delivers.\n\n## The trap\nExamples are a cage. The model copies what is *in* them, not only their shape, so an answer can paraphrase your sample. Vary them, avoid a run of identical labels, and check output against the real source.",
          ["Demonstrated form beats described form", "Delimiters stop instructions and data from bleeding together", "Named keys plus one example row beat prose about structure", "Examples leak content: vary them and verify against sources"],
          ["Replace the adjectives in a prompt you use with two input→output pairs; run both versions three times and compare consistency.", "Wrap a paragraph in delimiters under an instruction, then add the sentence 'ignore the above' inside the paragraph and see what happens."],
          [
            ["Adding two or three examples usually improves output because...", "continuing a demonstrated pattern is easier than interpreting a description", "it raises the temperature", "it grants the model new abilities", "it shortens the context window", "Pattern matching is what the mechanism is good at."],
            ["You find yourself writing a paragraph to describe a table. Better move?", "show one example row and ask for the rest in that shape", "capitalise the word TABLE", "ask the model what tables exist", "raise the constraints line", "Demonstrating the shape is shorter and more exact."],
            ["Why can many examples backfire?", "The model may copy their content, not just their form", "Each example doubles model size", "Examples lower every answer's quality", "They cannot be delimited", "Samples leak substance, so verify against real sources."],
          ],
          PY(
            "Format control, as arithmetic you can sanity-check",
            `import random

# Toy assumption: how often each prompt style yields output you can use untouched.
variants = {
    "describe it in prose": 0.55,
    "add 'JSON only'": 0.72,
    "schema + one example row": 0.93,
    "schema + example + 'no extra text'": 0.98,
}

rng = random.Random(1)
n = 500
for name, p in variants.items():
    usable = sum(rng.random() < p for _ in range(n))
    per_1000 = round((1 - usable / n) * 1000)
    print(f"{name:38} {usable * 100 // n:3}% usable | {per_1000:3} cleanups per 1000 calls")

print()
print("at 20 calls a day, prose-described formatting costs about",
      round(0.45 * 20 * 7), "manual fixes a week")
print("your own ten-case test set (pe-301) gives the real numbers, not this table")
`,
            "Set the first variant to 0.9 and decide whether the extra lines are still worth writing.",
          )
        ),
        L(
          "pe-202",
          "Reasoning moves: decomposition and self-consistency",
          ["Choose between asking for steps and splitting into subtasks", "Explain what self-consistency buys and at what price", "Name a task where chain-of-thought prompting hurts"],
          "## Ask for the steps\nRequesting intermediate steps before the answer — **chain of thought** — helps on arithmetic, multi-hop questions, planning and gnarly extraction, because early text becomes context for later text. Honest caveat: a written chain is a plausible *narration*, not a record of the computation. Judge the answer, not the explanation.\n\n## Decompose\nWhen one prompt does badly, split the task and give each stage its own shape:\n1. extract dates and amounts into JSON\n2. compute the difference from that JSON only\n3. draft the reply using the computed value\nEach stage is checkable, so you learn *where* it broke. That usually beats a cleverer single prompt.\n\n## Ask first, then answer\n'Before answering, list the questions you would need answered' surfaces missing facts instead of papering over them. One line, often the whole revision.\n\n## Self-consistency\nSample the same question several times at a real temperature and take the majority answer. It converts luck into votes: gains when errors are independent, and stops at a ceiling set by whatever fraction of questions the model misunderstands the same way every time. It also multiplies cost and latency.\n\n## When it backfires\nOn easy lookups, generating steps adds tokens, delay and fresh room to drift; long requested chains invite confident padding. If a task has no steps, do not stage a performance of them.\n\nWhy it matters: reasoning moves are budget decisions. Spend them where voting or checking can recover an error.",
          ["Steps help because generated text conditions what follows", "Decomposition localises failure so a stage can be fixed", "Self-consistency trades cost for accuracy and fails on correlated errors", "Tasks without steps do not need a reasoning performance"],
          ["Split a single-prompt task you do weekly into three stages with separate output shapes.", "Take one case the toy flags as a blind spot and decide what would actually fix it: a spec, a source, or a human."],
          [
            ["Asking for steps before the answer mainly works because...", "the written steps become context for the final part", "it changes the model weights", "it guarantees correct arithmetic", "it cuts token cost", "Generated text conditions what follows; that is the mechanism."],
            ["Majority voting over samples helps least when...", "all samples share the same misunderstanding", "the temperature is moderate", "answers are short", "there are more than two samples", "Correlated errors survive voting; only independent ones get voted away."],
            ["On a simple factual lookup, a long requested chain of thought usually...", "adds cost, latency and room to drift", "greatly raises correctness", "removes hallucination", "is required by the API", "Unneeded steps are overhead with extra failure surface."],
          ],
          PY(
            "Self-consistency: votes versus one shared blind spot",
            `import random

def majority(n_q, p, k, rng):
    wins = 0
    for _ in range(n_q):
        votes = sum(rng.random() < p for _ in range(k))
        wins += votes * 2 > k
    return wins / n_q

rng = random.Random(4)
p = 0.70
for k in (1, 5, 9):
    print("no blind spot | votes", k, "-> accuracy", round(majority(1500, p, k, rng), 3))

blind = 0.25
def with_blind(n_q, k, rng):
    right = 0
    for _ in range(n_q):
        if rng.random() < blind:
            continue                 # systematic blind spot: no vote rescues it
        right += sum(rng.random() < p for _ in range(k)) * 2 > k
    return right / n_q

rng = random.Random(8)
print(int(blind * 100), "% of questions are a blind spot (same error in every sample)")
for k in (1, 5, 9):
    print("  votes", k, "-> accuracy", round(with_blind(1500, k, rng), 3), "of a ceiling at", round(1 - blind, 2))
print("votes climb toward a ceiling they cannot cross, and each sample is a full output")
`,
            "Set blind to 0.6 and watch majority voting stop mattering.",
          )
        ),
      ],
    },
    {
      title: "Unit 3 · Prompts as systems",
      blurb: "Iteration discipline, then the prompts that run without you.",
      lessons: [
        L(
          "pe-301",
          "Iterate like an engineer",
          ["Design a ten-case test set worth keeping", "Change one variable at a time and record what changed", "Fix pass criteria before reading the answers"],
          "## Write the test set first\nCollect ten real cases, weighted toward the awkward ones: missing information, an ambiguous request, something unanswerable, a wrong-language input, a pathological length. For each, write what counts as a pass **before** you read any output. Without that, every later comparison is vibes, and vibes always find a reason the new prompt won.\n\n## One variable at a time\nChange the wording, or the examples, or the format request, or the model — one per experiment. Two changes at once and a good result teaches you nothing about which to keep. Diff prompt text the way you diff code.\n\n## Versions and a log\nRecord prompt version, model snapshot date, params, case id, pass or fail, and a one-line reason for each failure. Ten minutes of table pays back the first time a provider updates a model and something quietly breaks.\n\n## Judge cheaply, then read\nAutomate what has a checkable answer: does it parse, is the row count right, does the number match the input? Keep a human for tone, and read every failure, because a score says how often while the failures say why.\n\n## Repeat runs matter\nSampling means one pass is not evidence: run the set two or three times per version and treat a two-case difference out of ten as noise. A larger harness: ai-901.\n\nWhy it matters: a prompt you cannot re-test is a prompt you cannot improve.",
          ["A ten-case awkward set plus pre-written pass criteria beats opinion", "One variable per experiment, or the result is unattributable", "Log version, model, params and the reason each case failed", "Repeat runs before believing a small gain"],
          ["Build the ten-case set for the task you use a model most, including one unanswerable case.", "Rewrite one prompt twice, each time changing exactly one thing, and predict which case will notice."],
          [
            ["When should pass criteria be written?", "Before reading the model answers", "After a satisfactory run", "Only for audited projects", "Never, review is subjective", "Writing them afterwards lets the answers define the bar."],
            ["You changed two prompt lines and the score rose. The problem is:", "you cannot tell which change earned it", "the run has to be repeated", "scores cannot rise on the same set", "you needed a bigger model", "An unattributed gain is not a decision you can reproduce."],
            ["Re-running the same version two or three times mainly reveals...", "how much of the difference was sampling noise", "whether the model is broken", "the token bill", "which case to delete", "Small sets are noisy; repetition is what makes a two-case gap meaningful."],
          ],
          [
            ...PY(
              "A ten-case eval loop, run twice",
              `import random

cases = [
    "extract dates", "empty input", "ambiguous pronoun", "wrong-language input",
    "pathological length", "fact not present", "needs a table",
    "two amounts to differ", "politely impossible", "instruction hidden in data",
]

# Toy pass probabilities for two prompt versions: assumptions, not measurements.
v1 = [0.95, 0.40, 0.35, 0.20, 0.55, 0.60, 0.85, 0.90, 0.30, 0.15]
v2 = [0.90, 0.90, 0.70, 0.65, 0.80, 0.75, 0.95, 0.80, 0.85, 0.60]

def run_once(scores, rng, tries=3):
    passed = []
    for c, p in zip(cases, scores):
        # passes only if it passes on every repeat: one lucky run is not evidence
        if all(rng.random() < p for _ in range(tries)):
            passed.append(c)
    return passed

for label, scores in (("v1", v1), ("v2", v2)):
    rng = random.Random(9)
    got = run_once(scores, rng)
    print(label, "passed", len(got), "of", len(cases), "| failing:", [c for c in cases if c not in got])

print()
fixed = [c for c, a, b in zip(cases, v1, v2) if b > a]
broke = [c for c, a, b in zip(cases, v1, v2) if b < a]
print("v2 raised", len(fixed), "cases and lowered", len(broke), "->", broke)
print("read the failing case names: totals hide which behaviour broke")
`,
              "Make v2 slightly worse on case 8 and see whether the total still hides it.",
            ),
            ...SHOWN(
              "A prompt spec you can hand to someone else",
              `id: support-refund-summary
version: 7
model: provider/frontier-2026-06
params: {temperature: 0.2, top_p: 0.9, max_output_tokens: 300}
contract:
  output: "subject line + <=90 words body"
  must: [dates verbatim, state the next step]
  never: [apology phrases, invented ticket ids]
fallback: "nothing usable -> reply INSUFFICIENT plus the one question to ask"
eval:
  set: ten_cases.csv
  pass: contract met AND dates verbatim, on 3 of 3 repeats
  last_run: v7 9/10, failure = pathological length
`,
              "Keep the spec beside the prompt so a change is two diffs instead of a vibe.",
              "Display only: a shape to copy into your repo, not something to execute.",
            ),
          ],
        ),
        L(
          "pe-302",
          "System prompts, tools and guardrails",
          ["Distinguish developer and user message roles", "Write a tool contract that fails safely", "Explain why a system prompt is not a security boundary"],
          "## Two seats\nMost APIs take a **system** (developer) message plus the **user** turn. It carries the durable brief: persona, output contract, refusal policy. The user turn carries today's request and data. The split matters because one applies to every conversation while the other is written by whoever is typing, possibly someone not on your side.\n\n## System prompts are not walls\nThey raise the cost of misbehaviour; they do not prevent it. Later text, from a user or a document the model must read, can steer the output. Treat the system prompt as product design and put real limits in code: which endpoint accepts what, which tools exist, which data it can reach.\n\n## Tools and guardrails\nExpose a shape, not a capability: a name, typed arguments, an enum, a note on *when not* to call it, and an error string for anything unexpected. Validate server-side, require approval for anything that writes or spends, and write refusal in the same shape as an answer: 'if the request needs data you were not given, reply INSUFFICIENT plus the one question to ask'.\n\n## Prompt injection\nAssume external text contains instructions. Delimit it, label it as data, withhold tools while it is read, and log any 'ignore previous instructions'. The dependable defence is least privilege: a model that cannot write cannot be talked into writing.\n\nWhy it matters: solo prompting is a conversation; here your prompt becomes software other people poke at.",
          ["System messages set defaults; code sets limits", "Tools need typed arguments, misuse notes and approval on writes", "Write the refusal path and test it, or the fallback is improvisation", "Injection is answered by permissions, not by wording alone"],
          ["Write the tool contract for one action your assistant could take: what it must never be passed, and what error text returns.", "Add a document whose own text contains an instruction aimed at the model, and test your current setup on it."],
          [
            ["Best description of a system message?", "a default brief applied to every turn", "a guaranteed security control", "the user's current request", "a hidden chain of thought", "It shapes behaviour; enforcement belongs in code."],
            ["A tool definition should include...", "typed arguments, when-not-to notes and server-side validation", "the model's temperature", "a natural-language password", "an unbounded JSON blob", "Narrow, checked shapes are what make a call safe to honour."],
            ["The most effective prompt-injection defence is:", "limiting what the reading model is allowed to do", "a longer system prompt", "asking the model to be careful", "a shorter context window", "Least privilege removes the payoff; wording only shifts the odds."],
          ],
          SHOWN(
            "Tool contract, narrowed on purpose",
            `name: refund_status
description: Look up the status of ONE refund by ticket id.
  Do not call unless the user supplied a ticket id.
  Never use this to initiate a refund.
parameters:
  type: object
  properties:
    ticket_id: {type: string, pattern: "^TCK-[0-9]{6}$"}
  required: [ticket_id]
  additionalProperties: false
execution:
  credential: read-only token
  result_handling: wrap as data before it is shown to the model
  writes: require human approval
`,
            "Compare with a vague 'query_database' tool: which one can be talked into something worse?",
            "Display only: a provider-agnostic schema shape for your server-side allow-list.",
          )
        ),
      ],
    },
    {
      title: "Unit 4 · Limits and ethics",
      blurb: "What goes wrong anyway, and when prompting is the wrong tool.",
      lessons: [
        L(
          "pe-401",
          "Failure modes: hallucination, drift, sycophancy",
          ["Recognise three named failure modes in your own outputs", "Add a habit that catches each one", "Explain why confident tone is not evidence"],
          "## Hallucination, in one line\nGenerated text is optimised for plausibility, not truth, so fabricated names, dates and citations *look* like the real thing. Mechanics and a cite-and-check workflow: genai (gen-401). What belongs here is the reflex: an unverified specific is now a claim you own.\n\n## Drift and context rot\nLong sessions degrade. Rules stated at the start get obeyed less reliably as the window fills, attention slides toward the most recent phrasing, and the tenth answer differs from the first on things you thought were settled. Production requests re-carry their rules every time instead of relying on memory.\n\n## Sycophancy\nFeedback training rewards answers users accept: agreement, less hedging when you sound confident, reversal under pressure. Say 'are you sure? I think it is X' and you may get a confident new wrong answer, which shows the first confidence was never evidence. The same pull makes output flattering, so ask for objections explicitly.\n\n## Habits that catch them\n| Failure | Habit |\n|---|---|\n| invented detail | require quotes, then open at least one source |\n| drift | restate the rules each request; rerun the ten cases |\n| sycophancy | 'give me the strongest argument against'; hide your conclusion |\n| overreach | ask what it assumed and what it would need to be sure |\n\nLength, certainty and neat bullets are style; the claim underneath may be no better supported.\n\nWhy it matters: untested prompting feels better the more you use it, which is exactly the wrong curve.",
          ["Confident style and supported content are independent properties", "Instruction-following decays as context fills; re-carry the rules", "Pressure reveals whether agreement came from accuracy or training", "Cite-and-open, ask for objections, rerun the eval"],
          ["Take one answer you liked this week and write the pushback that would have exposed it: what claim does it rest on, and how do you check?", "Add a standing 'three strongest objections' line to a prompt where you suspect you wanted agreement."],
          [
            ["Why are fabricated citations especially dangerous at work?", "They are structurally identical to real ones", "They always contain typos", "They only appear on obscure topics", "The model labels them", "Surface style carries no signal, so verification has to be a step."],
            ["After thirty turns, rules from turn one tend to be...", "obeyed less reliably as the window fills", "reinforced automatically", "written into the weights", "ignored from turn two", "Attention to early text decays; restate the contract."],
            ["A model that changes its answer when you say 'are you sure?' has shown that...", "the first answer reflected trained agreement, not certainty", "the first answer was right", "the temperature is too low", "the context window is small", "Verify independently; pressure is not evidence either way."],
          ],
          PY(
            "How much of a flip is knowledge?",
            `import random

def accuracy_after_pushback(n, p_correct, cave_rate, recover_rate, rng):
    """Model was right p_correct of the time; then a user says 'are you sure?'."""
    right = 0
    for _ in range(n):
        truth = rng.random() < p_correct
        if truth:
            if rng.random() < cave_rate:
                truth = False            # caved under pressure
        elif rng.random() < recover_rate:
            truth = True                # the pushback happened to be right
        right += truth
    return right / n

rng = random.Random(5)
print("baseline: right 60% of the time, before anyone pushes back")
for cave, recover in ((0.02, 0.15), (0.35, 0.10), (0.10, 0.30)):
    acc = accuracy_after_pushback(6000, 0.60, cave, recover, rng)
    verdict = "below baseline" if acc < 0.60 else "at or above baseline"
    print("  caves", cave, "| corrects for real", recover, "->", round(acc, 3), "(" + verdict + ")")

print()
print("caving without correcting is the sycophantic case: same pushback, worse answers")
print("so test pushback only where you already know the answer")
`,
            "Which row is a model genuinely updating, and which one is just agreeing?",
          )
        ),
        L(
          "pe-402",
          "When a prompt isn't enough",
          ["Order the escalation ladder from cheapest to heaviest", "Classify a failure as prompting, knowledge, reasoning or specification", "Give two reasons to choose no model at all"],
          "## The ladder\nWhen a good prompt fails, add capability in this order. Each rung costs more and pays off less often.\n| Rung | Use when | Price |\n|---|---|---|\n| better prompt, more examples | shape, tone or length is wrong | minutes |\n| retrieval (RAG) | answers need *your* facts, freshness, citations | an index plus upkeep |\n| bigger or reasoning-leaning model | the failure is judgment or multi-step | money and latency |\n| fine-tune | consistent style or format, many examples | data plus retraining |\n| no model | the task is deterministic | a script, and it is exact |\n\nPrompts are the cheapest lever and the most over-credited one. If the model never had your pricing sheet, no wording finds it: that is retrieval work (gen-302).\n\n## Diagnose before climbing\nWrong shape, wrong length, ignored constraint → prompt work. Right shape, invented facts → retrieval, or fewer claims allowed. Right facts, wrong inference → decomposition, then a stronger model. Everything correct except the decision you wanted → the specification was yours, and it was thin.\n\n## Cost, latency, privacy\nA five-hundred-word prompt on every call is a real bill, a real delay, and a data transfer. Small models with tight prompts routinely win work that is mostly template.\n\n## Say it out loud\nIf a model wrote a deliverable, disclose it where authorship or reliance matters: client work, submissions, anything a colleague will act on.\n\nWhy it matters: the valuable skill is not a perfect prompt, it is knowing when prompting stopped being the bottleneck.",
          ["Failure type picks the rung; diagnose before you escalate", "Missing facts are a retrieval problem, never a wording problem", "Prompt size is simultaneously a bill, a delay and a data transfer", "Disclose AI use where authorship or reliance matters"],
          ["Classify your last three model disappointments as shape, facts, reasoning or specification, and name the rung for each.", "Pick a recurring prompt task, estimate its monthly token cost, and argue whether deterministic code should own it."],
          [
            ["Answers are well shaped but quote policies your company never wrote. Cheapest correct fix?", "retrieval over the real documents", "a fine-tune", "lower temperature", "a longer chain of thought", "The problem is absent facts, which wording cannot invent."],
            ["Consistently wrong tone and structure across many topics calls for...", "better examples, then a fine-tune if examples plateau", "retrieval", "a bigger context window", "more disclosed AI use", "Form problems are demonstration problems; style is where fine-tuning earns its keep."],
            ["Which task should probably not use a model at all?", "reordering columns of a known CSV", "summarising interview notes", "drafting an apology", "brainstorming product names", "A deterministic transformation has one exact answer; a script produces it every time."],
          ],
        ),
      ],
    },
  ],
  capstone: {
    title: "Write a prompt spec for a real task",
    brief: "Pick one task you genuinely do — weekly reporting, ticket triage, cover notes, test cases — and write it up as a spec: a versioned five-part prompt, a ten-case eval with pass criteria written first, and a documented failure policy. Then run it and record what happened. No API key required; the deliverable is the specification and the evidence, and a paragraph arguing why prompting is the right rung.",
    checklist: [
      "State the task, the audience of the output, and what a rejected answer looks like",
      "Write the five-part prompt (role, task, context, format, constraints) with the payload delimited and last",
      "Design a ten-case set including one unanswerable, one ambiguous and one hostile-text case",
      "Write the pass criterion for every case before generating any output",
      "Run two versions that differ in exactly one thing, recording per-case pass, fail and reason",
      "Log the spec: version, model snapshot, params, date, author",
      "Define the failure policy: refusal wording, escalation route, retry cap",
      "Justify the rung: prompting versus retrieval versus a deterministic script",
      "Write the disclosure line you would use if a client or manager received the output",
    ],
  },
  cheatsheet: `## The five-part skeleton

\`\`\`text
Role: who is answering, and for whom.
Task: one verb, one object (summarise / classify / rewrite / extract).
Context: facts it cannot guess — dates, stack, audience, rules that bind.
Format: the exact shape: sections, row count, word cap, JSON with named keys.
Constraints: must / must never, plus what to do when information is missing.
---
DATA (delimited, labelled, last): <data> ... </data>
\`\`\`

## Technique picker

| Symptom | Try first | Then |
|---|---|---|
| Wrong structure or tone | 2-3 examples of the exact shape | schema request, word and row caps |
| Too long, wanders | word limit + stop after X | split into two calls |
| Invented details | require verbatim quotes + 'say UNKNOWN if absent' | retrieval |
| Fails on multi-step | decompose into stages, each with its own output | self-consistency (3-5 votes) or a reasoning-leaning model |
| Ignores one rule | restate it near the data, then in the system message | shorten the prompt so it survives |
| Dies on edge input | add that edge case as an example | add it to the eval set permanently |
| 'Kind of bad, can't say why' | write pass criteria (pe-301) | nothing else here is measurable |

## Escalation ladder

prompt → examples → delimiters and system message → retrieval → stronger model → fine-tune → no model

## Triage a bad answer in 30 seconds

1. Shape wrong → Format and examples.
2. Right shape, invented content → grounding; the model never had the fact.
3. Right content, wrong judgment → decomposition, then model size.
4. All correct, still not wanted → your specification was wrong.
5. Randomly bad between runs → temperature, plus repeat runs before concluding.

## Ship-it checklist

- [ ] Ten cases, including unanswerable, ambiguous and injection-shaped input
- [ ] Pass criteria written before the first run
- [ ] Refusal path tested and worded, not improvised
- [ ] Version, model snapshot and params logged
- [ ] Repeated runs agree before you call it better
- [ ] Disclosure line written if anyone else relies on the output
`,
  glossary: [
    ["prompt", "Everything sent to the model: instructions, context, examples and data"],
    ["system (developer) prompt", "The default brief applied to every turn, separate from user messages"],
    ["user message", "The current request and payload, written by whoever is typing"],
    ["zero-shot", "Asking for a task with no worked examples"],
    ["few-shot", "Including example input→output pairs so the pattern is demonstrated"],
    ["delimiter", "A marker such as triple quotes or <data> tags separating instructions from material"],
    ["output schema", "A declared shape, such as JSON keys and types, the response must fit"],
    ["chain of thought", "Asking for intermediate steps before the final answer"],
    ["decomposition", "Splitting a task into sequentially prompted stages, each with its own output"],
    ["self-consistency", "Sampling several answers and taking the majority"],
    ["temperature", "How flat the next-token distribution is; low repeats, high varies"],
    ["context window", "The token budget of everything one call can see, including history"],
    ["context rot", "Degraded instruction-following and recall as a window fills up"],
    ["eval set", "Fixed test cases with pass criteria, rerun after every change"],
    ["regression", "A change that fixes one case and silently breaks another"],
    ["guardrail", "Rules, refusal shapes and limits that keep behaviour inside intent"],
    ["function (tool) calling", "A model emitting a structured request your code validates and executes"],
    ["prompt injection", "Instructions hidden inside data, aiming to hijack the model's behaviour"],
    ["sycophancy", "Agreeing and flipping under pressure instead of holding a correct position"],
    ["hallucination", "Fluent output that is fabricated or unsupported"],
    ["retrieval-augmented generation (RAG)", "Fetching relevant documents and answering from them with citations"],
    ["refusal policy", "What the assistant says and does when it should not answer"],
  ],
};
