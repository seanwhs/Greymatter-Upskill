// Hand-written course.
import type { Subject } from "@/lib/content/schema";
import { lesson as L } from "./deep-dives";

const PY = (label: string, source: string, hint: string) =>
  [{ lang: "python" as const, label, source, hint, runnable: true }];

const SHOWN = (label: string, source: string, hint: string, note: string) =>
  [{ lang: "python" as const, label, source, hint, runnable: false, note }];

export const SUBJECT: Subject = {
  id: "genai",
  title: "Generative AI and Large Language Models",
  icon: "🪄",
  color: "#D946EF",
  tagline: "What language models really do, how to build on them, and when not to trust the answer",
  difficulty: "Beginner → Intermediate",
  duration: "≈ 3.5 hours",
  path_tags: ["ai"],
  description:
    "A mechanics-first look at large language models: tokens and next-token prediction, sampling and why answers drift, prompting structure, embeddings and retrieval, tools and agent loops, and the honest part — hallucination, cost, privacy, bias and the jobs Generative AI should not be given. Most lessons ship a small stdlib simulation so you can see the arithmetic behind claims that usually stay vague; the toys are not the models, they are the ideas.",
  prereqs: ["Intro to AI (recommended)", "Python basics (for the simulations)"],
  outcomes: [
    "Explain what a language model outputs at each step, and what it does not have",
    "Control randomness with temperature, top-p and seeds, and predict when answers will drift",
    "Structure a prompt and choose few-shot, reasoning or JSON output deliberately",
    "Build retrieval with embeddings, and judge when RAG beats fine-tuning",
    "Describe tool calling and agent loops, including where their reliability breaks down",
    "Verify model output with a citation workflow and reason about base rates",
    "Judge cost, privacy, bias and safety limits before shipping a feature",
  ],
  units: [
    {
      title: "Unit 1 · What the machine is",
      blurb: "Tokens, probabilities and sampling — the object you are actually talking to.",
      lessons: [
        L(
          "gen-101",
          "Tokens and next-word prediction",
          ["Describe what a language model returns at each step", "Explain why token counts differ from word counts", "State what a context window does and does not buy you"],
          "## The one thing it does\nGiven the text so far, a language model returns a probability for every possible **next token**. Text appears because that step runs again and again, each result fed back in. There is no answer lookup table and no separate box where facts are stored — the arithmetic is the same for a haiku or a capital city.\n\n## Tokens are not words\nA **token** is a chunk of roughly three or four characters, decided by a learned vocabulary. `water` is one token, `contractor` often two, `unbelievable` up to five, and one emoji may cost three. Rare spellings, code and non-Latin scripts cost more tokens per idea, which is why the same question can be dearer in one language than another.\n\n## The context window\nEvery token you send and every token it writes must fit a fixed budget — 128k to over a million in 2026 models — and each token costs money and latency. A bigger window is not a better memory: published long-context evaluations show recall degrading as the window fills, so organising and retrieving still beats dumping.\n\n## Why it seems to understand\nPredicting the next token well forces the system to carry *something* like meaning, intent and register. That is enough to be genuinely useful and not enough to be dependable. It is not a person, and it is not a database either — everything later in this course follows from that.",
          ["It predicts the next token, repeatedly, with no lookup step", "Tokens are subword chunks; cost and limits are counted in tokens, not words", "Context window = budget, not memory; long context recall decays", "Useful behaviour and dependable behaviour are different properties"],
          ["Paste a sentence you actually wrote and compare its word count with the toy tokeniser below; then guess where a real model would spend most tokens on your input.", "Summarise this lesson in two sentences as if explaining it to a colleague who thinks the model searches the internet."],
          [
            ["What does a language model produce at each generation step?", "a probability for each possible next token", "a ranked list of stored answers", "a grammatical parse of the sentence", "a confidence score for the whole document", "Text appears because that step repeats, feeding each choice back in as context."],
            ["Why can a token count and a word count disagree so strongly?", "Tokens are subword chunks, so long or rare words split into several", "The model rounds numbers", "Words above ten characters are ignored", "Tokenisation only happens for images", "Contractor, unbelievable and non-Latin scripts each take several tokens."],
            ["A very large context window mainly gives you:", "room to include more text, at more cost and latency", "perfect recall of everything in it", "faster answers", "a permanent memory between chats", "Recall over long context measurably decays; organisation still wins."],
          ],
          PY(
            "Toy tokeniser: tokens are not words",
            `import re

def toy_tokens(text):
    # toy rule: words, numbers, lone punctuation; then cut anything longer than 4 chars
    parts = re.findall(r"[A-Za-z']+|\\d+|[^\\sA-Za-z0-9]", text)
    out = []
    for w in parts:
        if len(w) > 4:
            out += [w[i:i + 4] for i in range(0, len(w), 4)]
        else:
            out.append(w)
    return out

for line in ["The contractor disputed the invoice.",
             "Invoice #4471 (rev.2) was unbelievable"]:
    print(len(line.split()), "words ->", len(toy_tokens(line)), "toy tokens")

print("long word:", toy_tokens("unbelievable"))
print("three emoji ->", len(toy_tokens("🪄🪄🪄")), "tokens")
print("code and IDs:", toy_tokens("TCK-4471"))
print("40 chars of one letter ->", len(toy_tokens("a" * 40)), "toy tokens")
print("toy rule only: a real vocabulary splits differently, words still split")
`,
            "Change a sentence and predict whether the token/word ratio rises or falls before running.",
          )
        ),
        L(
          "gen-102",
          "Sampling: temperature, top-p and seeds",
          ["Describe the path from logits to a printed word", "Choose a temperature for a task and justify it", "Explain two reasons identical prompts still give different answers"],
          "## Logits to probabilities\nEvery candidate token gets a raw score, a **logit**. Softmax converts scores into probabilities that sum to 1. Something then *draws* from that distribution — and the draw is the whole story of why the same question changes answer.\n\n## Temperature\nLogits are divided by **temperature** first.\n| T | What happens | Use |\n|---|---|---|\n| 0 | always the top token (greedy) | extraction, code you must reproduce |\n| 0.2-0.7 | focused, occasional variety | most work tasks |\n| 1.0 | the model's own distribution | general drafting |\n| 1.5+ | flat, surprising, more wrong | names, brainstorming |\n\n## top-p (nucleus)\nSort candidates, keep them until they cover p of the probability mass, throw the tail away, renormalise. It stops the model picking `sandwich` as a capital city while still allowing decent alternatives. Real defaults are commonly T≈0.7 with top-p≈0.95.\n\n## Seeds, and why drift survives\nA seed fixes the draw sequence, so same input plus same seed plus same model version usually reproduces. Usually, not always: server batching and routing, version updates and any edit to the prompt shift the numbers, and providers document determinism as best-effort. Two identical questions answered differently is sampling, not attitude.\n\nWhy it matters: if a workflow needs repeatability, buy it with low temperature, a fixed prompt, structured output and a test set — and know that you are trading away the flexibility you asked for.",
          ["Temperature rescales the odds, top-p chops the tail; both act before the draw", "Lower temperature buys consistency, not correctness", "Seeds give best-effort replay, not a guarantee", "Variance is a property of the interface, useful for ideas, expensive for pipelines"],
          ["Pick one task you do weekly and write down the temperature you would set, plus what you are giving up.", "Run the toy twice with the seed line removed and compare the counts; then explain the difference in one sentence."],
          [
            ["Setting temperature to 0 means the generator...", "always takes the highest-probability token", "picks uniformly at random", "refuses to answer", "returns several answers at once", "With no rescaling the draw lands on the argmax every time."],
            ["Choosing the top-p (nucleus) option does what?", "drops low-probability tokens before sampling", "lowers every score by a constant", "shortens the output", "re-ranks the context window", "It truncates the tail of the distribution, then renormalises."],
            ["You fixed the seed but the reply changed. Which explanation is weakest?", "The model was unsure this time", "The provider routed or updated the model", "The prompt text differed slightly", "Sampling batches differently on the server", "Outcomes come from the math and the setup, not from the model feeling uncertain."],
          ],
          PY(
            "Temperature, top-p and a seeded draw",
            `import math, random

print("a five-token toy vocabulary, not a real model")
logits = {"Paris": 6.0, "London": 4.7, "Berlin": 4.4, "Madrid": 3.8, "sandwich": 1.2}

def probs(t):
    z = [v / t for v in logits.values()]
    m = max(z)
    e = [math.exp(s - m) for s in z]
    tot = sum(e)
    return {k: p / tot for k, p in zip(logits, e)}

def nucleus(t, p):
    keep, acc = [], 0.0
    for k, v in sorted(probs(t).items(), key=lambda kv: -kv[1]):
        keep.append(k)
        acc += v
        if acc >= p:
            return keep

for t in (0.2, 1.0, 2.0):
    print("T=" + str(t), {k: round(v, 3) for k, v in probs(t).items()})
print("top-p 0.9 at T=1 keeps:", nucleus(1.0, 0.9))

def draw(dist, rng):
    r, acc = rng.random(), 0.0
    for k, v in dist.items():
        acc += v
        if r <= acc:
            return k

rng = random.Random(7)
d = probs(1.0)
got = [draw(d, rng) for _ in range(400)]
print("400 draws at T=1:", {k: got.count(k) for k in sorted(set(got))})
again = random.Random(7)
print("same seed, same first three draws:", [draw(d, again) for _ in range(3)] == got[:3])
`,
            "Predict how the counts change if you switch T=1.0 to T=0.2 before editing anything.",
          )
        ),
      ],
    },
    {
      title: "Unit 2 · Getting work out of it",
      blurb: "Shape the request so the completion you want becomes the likely one.",
      lessons: [
        L(
          "gen-201",
          "Prompt anatomy: role, task, context, format, constraints",
          ["Name the five parts a prompt needs to say", "Tell which parts a model cannot guess", "Explain what ambiguity costs you"],
          "## You are feeding a pattern, not instructions\nA model continues whatever you hand it, so the shape of your message becomes the shape of the work. Anything unsaid is filled by what is statistically common, which is generic. That idea explains most 'it ignored me' complaints.\n\n## The five parts\n| Part | Answers | Example |\n|---|---|---|\n| Role | who is responding | you are a reviewer for a hospital IT team |\n| Task | the verb | list the risks in this design |\n| Context | facts it cannot guess | our data stays in the EU; readers are nurses |\n| Format | the shape of the answer | a table: risk, likelihood, mitigation |\n| Constraints | limits and non-goals | under 200 words; no product names |\n\n## What actually moves quality\n**Context and format** carry most of it. The model can guess what a risk review is; it cannot guess your audit rules, your audience, your stack or your deadline. State the answer's shape, and ask for its assumptions, so you see what it filled in. One worked example beats three adjectives, because showing engages pattern matching; adjectives only debate definitions.\n\n## Where vagueness is fine\nDiscovery: if you want options, leave the shape open and ask for five variants plus what each trades away.\n\nWhy it matters: models change every quarter; clear specification pays off on all of them. The rewrite craft belongs to Prompt Engineering (pe-102).",
          ["Unspecified choices are made by frequency, not by your intent", "Context and format are the two parts a model cannot infer", "Examples beat adjectives because patterns survive ambiguity", "Vagueness is a feature only when you want options"],
          ["Take a request you sent a model recently and mark which of the five parts were present; rewrite the missing two in one line each.", "Write one deliberately vague prompt and three interpretations it invites, so you can feel the lottery."],
          [
            ["The model should be described as doing what with your message?", "continuing a pattern it was given", "parsing your intended meaning", "running a search over its training data", "grading your instructions for clarity", "Everything unstated is filled by what is statistically common."],
            ["Which prompt parts are most often missing, and most valuable?", "context and format", "role and temperature", "greeting and sign-off", "examples of other tasks", "Those two carry facts the model cannot invent."],
            ["Why is one worked example usually stronger than several adjectives?", "It shows the pattern instead of debating the description", "It is much shorter", "It raises the temperature", "It forces greedy decoding", "Models continue demonstrated shapes more reliably than they define praise words."],
          ],
        ),
        L(
          "gen-202",
          "Few-shot, chain of thought, structured output",
          ["Decide when examples are the right lever", "Explain what reasoning tokens cost", "Design an output your pipeline can actually parse"],
          "## Examples are the specification\nA model reproduces patterns far more reliably than it interprets praise. Two or three input→output pairs fix tone, length, structure and edge-case handling at once — properties that take paragraphs to describe and still get argued about. This is **few-shot prompting**; with no examples it is zero-shot. Three good ones usually buy most of the gain, and long example lists start costing more than they teach.\n\n## Chain of thought\nAsking for steps before the answer raises accuracy on arithmetic, multi-hop and some planning tasks. In 2026 the picture is more complicated: many frontier models already reason internally, and **thinking tokens are billed as output**, so 'let's think step by step' is often redundant, and many providers expose an effort or budget setting instead. Also honest: a reasoning trace shown to you is a narrated summary, not a transcript of the computation. Verify the answer, not the fluent explanation.\n\n## Structured output\nAnything feeding a program needs a shape: JSON mode or a schema, plus validation in your code. Models sometimes add chatter, rename a key or write a number as a string, so a pipeline needs *both* the schema and the rejection path. The block below is that unglamorous half.\n\nWhy it matters: examples set the shape, reasoning buys the hard steps, schemas make the result usable — and each one adds tokens, so choose per task instead of by habit.",
          ["Few-shot teaches form and edge cases that adjectives cannot", "Reasoning helps hard steps and costs billed tokens; traces are not proofs", "Schemas plus validation belong in your code, not in hope", "Every technique buys accuracy with tokens; price it per task"],
          ["Choose one output you copy out of a chat daily and write the JSON you wish a pipeline handed you, keys and types included.", "Run the block below, then delete the validation loop and predict which bad row would slip into production."],
          [
            ["Why does a few-shot example usually outperform adjectives?", "It demonstrates the exact pattern to continue", "It is always shorter", "It lowers the token bill", "It changes the model weights", "Continuation of a shown shape beats debating a description."],
            ["Reasoning tokens in a modern model are usually:", "billed as output tokens and often controllable", "free and invisible", "counted as input context", "rejected by the API", "Thinking is generated text, so it is charged and it adds latency."],
            ["A schema in the request guarantees that...", "nothing — you still validate in code", "the output parse always succeeds", "the answer is factually right", "the model will cite a source", "Models occasionally wrap, rename or mistype, so a rejection path is required."],
          ],
          PY(
            "Your half of structured output: parse, validate, reject",
            `import json

raw = """Sure, here is the JSON you wanted:
[{"name": "Ada", "role": "engineer"}, {"name": "Ada", "role": 42}, {"name": "Grace"}]
Let me know if that helps!"""

def extract(text):
    start, end = text.find("["), text.rfind("]")
    if start == -1 or end == -1:
        raise ValueError("no JSON array in the response")
    return json.loads(text[start:end + 1])

required = {"name", "role"}
rows, kept, rejected = extract(raw), [], []
for r in rows:
    ok = isinstance(r, dict) and required <= set(r)
    ok = ok and isinstance(r.get("name"), str) and isinstance(r.get("role"), str)
    (kept if ok else rejected).append(r)

print("rows received:", len(rows), "| kept:", len(kept))
print("kept:", kept)
print("rejected:", rejected)
print("next step: re-ask for the rejected rows, log them, never repair silently")
`,
            "Add a rule that rejects duplicate names, then decide what your pipeline should do when everything gets rejected.",
          )
        ),
      ],
    },
    {
      title: "Unit 3 · Building on top",
      blurb: "Embeddings, retrieval, tools and the agent loop that everyone ships too early.",
      lessons: [
        L(
          "gen-301",
          "Embeddings and retrieval",
          ["Explain what an embedding vector captures", "Rank documents by cosine similarity", "Name two jobs embeddings do badly"],
          "## Coordinates of meaning\nAn embedding model maps text to a list of numbers — hundreds to a few thousand — arranged so that similar meanings land close together. You get them from an API or a small local model; either way the model is a fixed snapshot, so your index and your embedding version must match or scores drift silently.\n\n## Comparing vectors\n**Cosine similarity** measures the angle between two vectors, roughly −1 to 1, ignoring length. Rank documents by it and you have search by meaning: the query 'access denied after VPN change' finds a page that says 'VPN re-auth loops on 403', with no shared keywords. Exact identifiers, error codes and names still favour keyword matching, so production retrieval usually blends both, then reranks.\n\n## Other jobs\nClustering tickets, deduplicating documents, related-item suggestions, cheap classification: a nearest labelled neighbour often beats training a model.\n\n## What it gets wrong\nEmbeddings carry topic and style better than logic. Negation, order and quantities are weak — 'invoice not paid' and 'invoice paid' can sit almost on top of each other. Rare names, dates and numbers are poorly represented. And retrieval only finds *related* text; it never decides whether that text answers the question.\n\nWhy it matters: a large share of bad Generative AI answers are retrieval failures wearing a model's face. Before blaming the model, print what the retriever handed it.",
          ["Embeddings put similar meanings near each other in vector space", "Cosine similarity ranks candidates; hybrid search adds exact-match coverage", "Index and embedding model version must stay aligned", "Negation, numbers and rare names are weak spots, and relevance is not sufficiency"],
          ["List five queries a real user might send your product, then guess which one a pure keyword search would miss and which one retrieval cannot answer.", "Rank three of your own sentences by hand as vectors of two invented dimensions, then check your intuition against the block below."],
          [
            ["Cosine similarity between two embeddings measures...", "the angle between them, a shape-of-meaning match", "how many tokens each has", "the number of documents found", "the model's confidence in an answer", "Length is ignored; direction carries the similarity signal."],
            ["Why keep keyword search alongside vector search?", "Exact codes, IDs and names are matchable but not embeddable well", "Vector search cannot handle English", "Keyword search is more modern", "It removes the need for an index", "Hybrid retrieval plus a reranker covers both meanings and literals."],
            ["Which pair is hardest for embeddings to tell apart?", "'invoice paid' and 'invoice not paid'", "'refund policy' and 'server maintenance'", "'cat' and 'banana'", "'hello' and 'good morning today is Tuesday'", "Negation changes meaning while leaving the topic vector nearly unchanged."],
          ],
          PY(
            "Cosine similarity ranking, by hand",
            `import math

def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    return dot / (na * nb) if na and nb else 0.0

# invented 4-d 'meaning': [support volume, billing, networking, bug report]
queries = {
    "why are refunds slow": [0.3, 1.0, 0.1, 0.1],
    "vpn keeps dropping at login": [0.2, 0.1, 1.0, 0.3],
}

docs = {
    "Failed card charges and refund timing": [0.25, 0.95, 0.05, 0.1],
    "Re-auth loops and 403 after VPN change": [0.4, 0.05, 0.95, 0.25],
    "Changing your billing address": [0.05, 0.8, 0.05, 0.0],
    "Crash when exporting to CSV": [0.7, 0.1, 0.05, 0.95],
}

for q, qv in queries.items():
    ranked = sorted(docs.items(), key=lambda kv: -cosine(qv, kv[1]))
    print("query:", repr(q))
    for name, v in ranked:
        print("  ", round(cosine(qv, v), 3), name)
print()
a = [1, 0]
b = [50, 0]
c = [0, 1]
print("same direction, 50x longer:", round(cosine(a, b), 3), "| orthogonal:", round(cosine(a, c), 3))
`,
            "Edit one vector so the second query prefers the billing page, and see the ranking flip.",
          )
        ),
        L(
          "gen-302",
          "RAG, tools and agents",
          ["Describe the RAG loop and what grounding buys", "Judge when RAG beats fine-tuning", "Explain why multi-step agents lose reliability"],
          "## Retrieval-augmented generation\nAsk, retrieve the relevant chunks from *your* documents, paste them into the prompt, require an answer with citations. The model is demoted from oracle to reader, which is exactly why it works. Two rules belong in the instructions: say so when the context does not answer it, and quote rather than paraphrase.\n\n**RAG beats fine-tuning for facts**, because facts change weekly, claims need provenance, and private content baked into weights is brittle, hard to delete, hard to audit. Retrieve for knowledge; fine-tune for style or a domain voice.\n\n## Chunks must be citable\nSplit on headings and paragraphs, keep roughly 200-800 tokens, store the document ID and section, return a verbatim quote. 'Source: the handbook' is not a citation.\n\n## Tools\nA model runs nothing. It emits a structured request — function name plus JSON arguments — and your code decides whether to obey, checks the arguments, executes with least-privilege credentials, feeds the result back. Treat those arguments as untrusted: the text being read can steer what gets requested.\n\n## Agents\nAn agent loops: plan, call a tool, read, repeat. Failures multiply — 95% per step is about 60% over ten — and every step re-pays for a growing context. Keep loops short, cap retries and spend, keep a human on consequential writes.\n\nWhy it matters: RAG is cheap and auditable; agents are flexible and unreliable in the situations that count. Most products need the first and a fenced slice of the second.",
          ["RAG turns the model into a reader of supplied evidence, with citations", "Facts belong in retrieval; style and format belong in fine-tuning", "The model requests a tool call; your code decides and executes", "Per-step reliability multiplies down; cost per answer compounds with it"],
          ["Sketch a RAG flow for one question your team answers constantly: sources, chunk rule, citation rule, and the message when nothing relevant is found.", "Name the three tool calls your assistant may make, and for each: who approves it, what it can touch, what happens if an argument is wrong."],
          [
            ["In RAG, what is the model's job?", "answer using the retrieved passages and cite them", "memorise the company documents", "rank the documents by importance", "generate the documents at query time", "Retrieval supplies the evidence; the model reads and reports it."],
            ["A fact changes every week. Which mechanism fits?", "retrieval over an updated index", "fine-tuning the weights weekly", "raising the temperature", "a longer context window", "Indexes update cheaply and keep provenance; weights do not."],
            ["Ten steps at 95% reliability each give roughly what success rate?", "about 60%", "95%", "near 100%", "9.5%", "Independent step failures multiply, which is why short loops win."],
          ],
          PY(
            "Agent loop math: per-step odds and token bills",
            `import random

p_step = 0.95
for steps in (1, 3, 5, 10, 20):
    print(steps, "steps -> finish OK:", round(p_step ** steps, 3))

rng = random.Random(3)
runs, ok = 4000, 0
for _ in range(runs):
    if all(rng.random() < p_step for _ in range(6)):
        ok += 1
print("simulated 6-step success:", round(ok / runs, 3), "| theory:", round(p_step ** 6, 3))

print()
context, steps = 1200, 6
bill = [context * i for i in range(1, steps + 1)]
print("input tokens re-paid per step:", bill)
print("total input tokens for a 6-step run:", sum(bill))
print("one-shot equivalent:", context)
print("so the agent costs about", round(sum(bill) / context, 1), "x a single call")
`,
            "Try p_step = 0.99 and twenty steps: is the loop trustworthy, or just more expensive?",
          )
        ),
      ],
    },
    {
      title: "Unit 4 · Honest use",
      blurb: "Verification as a workflow, and the costs, privacy, bias and safety lines.",
      lessons: [
        L(
          "gen-401",
          "Hallucination and verification",
          ["Explain why fluent wrongness is structural, not accidental", "Apply base-rate thinking to a model answer", "Run a cite-and-check workflow on your own task"],
          "## Why made-up answers happen\nThe system is trained to produce text a human rates as plausible. Where knowledge is thin, the *plausible* continuation and the *true* one disagree, and nothing notices. A fabricated reference looks exactly like a real one, because both are the same kind of object. Hallucination is not a bug a vendor forgot; it is the objective working as designed.\n\n## Two shapes\n| Shape | Sounds like | Counter |\n|---|---|---|\n| missing knowledge | an answer nobody wrote down | retrieval, plus 'say you do not know' |\n| loose reasoning | numbers that nearly work | ask for the check, then do it |\n\n## Base rates, again\nApply the counting habit from math_foundations (mf-901) to your safety net. A checker catching 80% of fabrications while wrongly flagging 2% leaves about 2% of *passing* answers wrong when the model is right 90% of the time, and 12% when it is right 60%. The tool did not change; the workload did, and users only see the passing pile.\n\n## A workflow that holds\n1. Ask for verbatim quotes and locatable sources.\n2. Open at least one source before acting.\n3. Turn advice into checkable claims: numbers, names, dates.\n4. Ask what would have to be true for this to be wrong, then test it.\n5. Human sign-off on legal, medical, financial and production changes.\n\nWhy it matters: fluent and 1% wrong is safe; fluent and 15% wrong in the same tone is a liability with your name on it.",
          ["Plausible-text training makes fabricated detail structurally indistinguishable", "Separate missing knowledge from loose reasoning; the counters differ", "Checker accuracy must be judged against the base rate of bad answers", "Verification is a workflow: quotes, one opened source, checkable claims, human sign-off"],
          ["Take one answer from your own last day of model use and convert it into three checkable claims. Verify one.", "Using counts out of 100 instead of the numbers above, redo the citation math with a 50% base rate and describe what changes."],
          [
            ["Why are fabricated citations hard to spot by style?", "They are generated by the same process as real ones", "They are always misspelled", "Models warn you when guessing", "They only appear in long answers", "Plausibility is the training target, so the surface features match."],
            ["If most of your requests are on rare topics, an answer that looks confident is...", "less likely to be right than the overall benchmark suggests", "more likely right than on common topics", "unaffected by the base rate", "always a hallucination", "Benchmarks average over topics; your rare-topic slice has its own rate."],
            ["Which is the strongest verification habit for consequential output?", "open and read at least one cited source", "raise the temperature and compare tone", "ask the model whether it is sure", "trust it if the answer is short", "Independent, checkable evidence beats another sampling of the same guess."],
          ],
          PY(
            "Citation checker: base rates, out of 1000",
            `model_right = 0.90           # your estimate for THIS kind of request
checker_hits = 0.80          # of the wrong ones it flags
false_alarm = 0.02           # of the right ones it wrongly flags
total = 1000

right = round(total * model_right)
wrong = total - right
missed = round(wrong * (1 - checker_hits))
flagged_right = round(right * false_alarm)
passed = (right - flagged_right) + missed
flagged = total - passed

print("answers:", total, "| actually right:", right, "| actually wrong:", wrong)
print("flagged for a human:", flagged, "| of which real errors:", round(wrong * checker_hits))
print("precision of the flag:", round(100 * wrong * checker_hits / flagged), "%")
print("unflagged answers:", passed, "| still wrong among them:", missed, "->", round(100 * missed / passed, 1), "%")
print()
for base in (0.90, 0.60, 0.30):
    ok = round(total * base)
    bad = total - ok
    still = round(bad * (1 - checker_hits))
    passes = (ok - round(ok * false_alarm)) + still
    print("model right", base, "-> passes the check:", passes,
          "| wrong inside those:", still, "->", str(round(100 * still / passes, 1)) + "%")
`,
            "Read the last three lines: the checker is unchanged, the passing pile is not.",
          )
        ),
        L(
          "gen-402",
          "Cost, privacy, bias and safety",
          ["Name the levers that control inference spend", "State what must never be pasted into a model", "Explain two ways bias enters and one feedback loop", "Give two tasks Generative AI should not get"],
          "## Two different bills\n**Training** a frontier model is a one-off spend in the tens to hundreds of millions of dollars, with energy and water footprints providers report unevenly. **Inference** is the cost you control, charged per token in and out; retrieval context, long prompts and generated reasoning are all inference spend.\n\n| Lever | Saves |\n|---|---|\n| trim the prompt | input tokens |\n| route easy work to a small model | money and latency |\n| cap output, skip reasoning | output tokens |\n\n## Privacy\nTreat a hosted model as a printer in someone else's building. Nothing sensitive goes in: credentials, API keys, client names, health or HR detail, code you have no licence to send. Check retention and training-use settings, honour your organisation's policy, and assume a person may read consumer-tool input.\n\n## Bias and feedback loops\nModels inherit patterns from text — names, roles, diagnoses come back skewed — and human feedback reinforces whatever reviewers preferred. Then the loop closes: the answers most used become the answers most trained on next. Audit on the groups you serve, supply your own context, log outcomes.\n\n## Safety edges, and the exit\nRead the provider's model or system card before promising a product on top of it, and remember that prompt injection becomes real the moment a model reads someone else's content (pe-302).\n\nWhy it matters: skip Generative AI for arithmetic, lookups, deterministic formatting, anything audited line by line, and anything where 1% wrong is unacceptable while a twenty-line script is reliably right.",
          ["Training cost is a headline; inference cost is your line item, per token both ways", "Hosted prompts are data exports: apply the printer test before pasting", "Bias comes from text, from reviewer feedback, and from usage loops", "If a script would do it exactly, do not pay for approximate"],
          ["Write your own three-item 'never paste' list and check it against your employer's policy this week.", "Name one task you use GenAI for that a plain function would handle; estimate what it costs you per month."],
          [
            ["A prompt plus its retrieved context mainly costs you...", "input tokens, charged on every call", "training budget", "output tokens only", "nothing, context is free", "Long context is priced per request, which is why retrieval design is cost design."],
            ["You want to analyse a spreadsheet of customer records with a hosted model. First step?", "check policy and remove identifying data, or use an approved deployment", "paste it and ask for care", "raise the temperature", "ask the model to forget afterwards", "Retention means the text leaves your control; policy comes first."],
            ["Which is a genuine feedback-loop risk?", "answers most used shape future training data", "models get slower over time", "citations expire", "cache misses cost more", "Usage selects which behaviour gets reinforced next."],
          ],
          SHOWN(
            "The shape of a real API call",
            `resp = client.chat.completions.create(
    model="some-2026-model",                # plus a dated snapshot id
    messages=[{"role": "system", "content": SYSTEM_PROMPT},
              {"role": "user", "content": user_text}],
    temperature=0.2,
    response_format={"type": "json_schema", "json_schema": ANSWER_SCHEMA},
    max_tokens=400,                         # output tokens cost more than input
)
usage = resp.usage                      # prompt_tokens, completion_tokens
# Everything you send may be logged; the schema here is what makes it parseable.
`,
            "Read the two cost lines: what could you shorten before you ship this?",
            "Display only: needs the provider SDK, network access and your key. It is here so the request body — and where your data goes in it — is concrete."
          )
        ),
      ],
    },
  ],
  capstone: {
    title: "Design a trustworthy RAG assistant",
    brief: "Specify an assistant that answers from a real corpus you are allowed to use — for one audience, with citations, an evaluation set and an honest refusal policy. Written design only; no API key needed.",
    checklist: [
      "Define the audience and the twenty questions it must never get wrong",
      "List the approved sources, their refresh cadence, and what must be excluded",
      "Set the chunking rule and prove a citation resolves to a passage, not a document",
      "Choose retrieval (vector, keyword or hybrid), stating the case each mode wins",
      "Write the answer contract: format, citation style, and what 'I cannot answer' looks like",
      "Build a fifteen-case evaluation set with pass criteria written before any run",
      "Report expected cost per answer and the prompt size driving it",
      "State the refusal and escalation policy, and who reviews contested answers",
    ],
  },
  cheatsheet: `## Pick the lever

| Situation | Do this |
|---|---|
| Same answer needed every run (extraction, code, pipelines) | temperature 0-0.3, fixed prompt, JSON schema, validate |
| Drafting, ideas, names | temperature 0.7-1.1, ask for several variants |
| Oddly phrased output you cannot kill | set top-p ≈ 0.9, or sample at T and filter |
| Answers must come from *your* documents | RAG: retrieve, paste, cite, refuse without evidence |
| Style, tone, format is consistently wrong | few-shot examples first; fine-tune only after that fails |
| Facts change weekly, provenance required | retrieval, never fine-tuning |
| Whole workflow is one deterministic task | write the function instead |

## Fine-tune vs retrieve vs prompt

| Need | First | Then |
|---|---|---|
| Known facts, cited | better prompt + examples | RAG |
| Domain voice, fixed format | few-shot (8-20 examples) | fine-tune |
| New skills, general reasoning | stronger model | RAG plus tools |

## RAG settings that usually matter

1. Chunk on headings, 200-800 tokens, keep ~10% overlap
2. Hybrid retrieval plus a reranker; top 5 is a common start
3. Store doc id, section and URL; return verbatim quotes
4. Instruct: answer only from context, else say what is missing
5. Measure recall on 15 real questions before touching the prompt

## Verification checklist before you ship

- [ ] Ten real requests run by hand, failures written down
- [ ] Citation rule: every claim maps to a passage you can open
- [ ] Refusal path tested (an empty retrieval result)
- [ ] Cost per answer and per 1,000 answers computed
- [ ] Sensitive-data rule: never this, only that, checked against policy
- [ ] Prompt-injection review: what happens if a source document says 'ignore prior instructions'?
- [ ] Human owner named for wrong answers, plus how they are logged
- [ ] Model/prompt version recorded so a regression is diagnosable
`,
  glossary: [
    ["token", "A subword chunk of roughly three or four characters; the unit models read, write and charge for"],
    ["vocabulary", "The fixed set of tokens a model can output; out-of-vocabulary text is split into pieces"],
    ["context window", "The maximum tokens of prompt plus completion a call may use"],
    ["logit", "The raw score for a candidate token before it becomes a probability"],
    ["softmax", "The function turning logits into probabilities that sum to one"],
    ["temperature", "A divisor on logits that flattens (high) or sharpens (low) the next-token distribution"],
    ["top-p (nucleus sampling)", "Keeping the most likely tokens until cumulatively covering p, then dropping the tail"],
    ["embedding", "A numeric vector placed so that similar texts sit near each other"],
    ["cosine similarity", "The angle between two vectors, used to score how close two embeddings are"],
    ["zero-shot / few-shot", "A task requested plainly versus requested after example input-output pairs"],
    ["chain of thought", "Emitting intermediate steps before the answer; billed as output tokens"],
    ["structured output", "Constraining responses to a schema such as JSON so code can parse them"],
    ["retrieval-augmented generation (RAG)", "Fetching relevant passages and prompting the model to answer from them with citations"],
    ["vector database", "A store indexed by embedding similarity for fast nearest-neighbour lookup"],
    ["grounding", "Requiring the answer to be supported by supplied evidence"],
    ["hallucination", "Fluent output that is fabricated or unsupported"],
    ["tool (function) calling", "The model emitting a structured request for your code to execute"],
    ["agent", "A loop where a model plans, calls tools, reads results and repeats until done"],
    ["fine-tuning", "Continuing training on your examples to shift style or format, not to store facts"],
    ["prompt injection", "Hostile text in data that the model follows as if it were an instruction"],
    ["system card", "A provider's documentation of a model's capabilities, limits, evaluations and risks"],
    ["evaluation set (eval)", "Fixed test cases with pass criteria, rerun after every change"],
  ],
};
