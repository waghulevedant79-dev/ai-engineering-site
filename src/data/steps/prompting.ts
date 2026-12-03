import { Lesson } from "../types";

export const prompting: Lesson[] = [
  {
    id: "few-shot",
    section: "prompting",
    num: "1",
    title: "Zero-shot vs Few-shot",
    desc: "Instructions alone often wobble. A handful of worked examples pins down format, tone and edge cases.",
    minutes: 9,
    difficulty: "Beginner",
    learn: [
      "Why 'zero-shot' prompts drift between calls",
      "How examples anchor format more reliably than rules",
      "How many examples you actually need",
      "The order and diversity patterns that matter",
      "When few-shot wastes money instead",
    ],
    metrics: [
      { id: "format", label: "FORMAT OK", icon: "target", values: ["62%", "74%", "88%", "94%", "96%", "96%", "96%", "96%", "96%"], tones: ["bad", "warn", "warn", "good", "good", "good", "good", "good", "good"] },
      { id: "inp", label: "INPUT TOKENS", icon: "doc", values: ["120", "290", "460", "630", "630", "630", "630", "630", "630"] },
      { id: "ex", label: "EXAMPLES", icon: "spark", values: ["0", "1", "2", "3", "3", "3", "3", "3", "3"] },
      { id: "cost", label: "COST / 1K CALLS", icon: "coins", values: ["$1.20", "$2.90", "$4.60", "$6.30", "$6.30", "$6.30", "$6.30", "$6.30", "$6.30"] },
    ],
    legend: [
      { label: "instruction", color: "#a78bfa" },
      { label: "example", color: "#fbbf24" },
      { label: "live input", color: "#10b981" },
    ],
    steps: [
      {
        title: "The format keeps drifting",
        badge: "PROBLEM",
        tl: "Drift",
        body: [
          "You asked for `strict JSON with fields name, score` and 100 calls later, 38 came back with markdown fences, chatty preambles, or a missing field.",
          "Instructions are the model's best guess at what you meant. Different phrasings of the same rule pull it in slightly different directions — format compliance sits at 62%.",
        ],
        keyIdea: "Describing a format and demonstrating it are different things. The model generalizes from descriptions — imperfectly.",
      },
      {
        title: "Add one worked example",
        badge: "TECHNIQUE",
        tl: "1 example",
        body: [
          "Paste one input/output pair into the prompt. Format compliance jumps to 74% — the model now has a concrete pattern to imitate instead of a rule to interpret.",
          "One example is often all it takes to fix the commonest failure: extra chatter around the payload.",
        ],
        changed: ["+ 1 example: compliance 62% → 74%", "+ input 120 → 290 tokens"],
      },
      {
        title: "Add an edge case",
        badge: "TECHNIQUE",
        tl: "2 examples",
        body: [
          "The second example should cover a different case — here, an input with special characters the model used to mangle. Compliance reaches 88%.",
          "Examples work as a tiny spec: each one is a demonstration the model can pattern-match against, no explanation needed.",
        ],
        changed: ["+ 2 examples including one edge case: 88%"],
      },
      {
        title: "Three is usually the knee",
        badge: "TECHNIQUE",
        tl: "3 examples",
        body: [
          "A third example pushes compliance to 94%, but notice the curve flattening. Past three or four well-chosen examples, gains shrink to noise.",
          "Few-shot is called few for a reason: the knee is 2–4 examples for most tasks. After that you're paying tokens for vanity.",
        ],
        changed: ["+ 3 examples: 94% — the knee of the curve"],
      },
      {
        title: "Coverage beats quantity",
        badge: "TECHNIQUE",
        tl: "Coverage",
        body: [
          "When you do need more examples, variety is what pays: one normal case, one edge case, one failure case with the correct recovery. Three diverse beats ten similar.",
          "Order matters less than people fear — but put the most representative example last, closest to the live input.",
        ],
        keyIdea: "Pick examples that each teach something different: the happy path, the edge, and the recovery.",
      },
      {
        title: "Examples leak style, not just format",
        badge: "TECHNIQUE",
        tl: "Style leak",
        body: [
          "The model copies your examples' tone, verbosity and even their mistakes. Casual examples → casual output. An example that rambles → answers that ramble.",
          "Write examples the way you wish the model would always answer. They are the strongest style signal in your prompt.",
        ],
        watchOut: "If your examples contain an error the model will reproduce it faithfully. Examples are demonstrations — of good and bad.",
      },
      {
        title: "Count the cost",
        badge: "TECHNIQUE",
        tl: "Cost",
        body: [
          "Three examples cost ~510 tokens, re-sent on every call. At 1,000 calls a day that's real money for a compliance gain that plateaued at example #2.",
          "Cache what you can, keep examples short, and drop the ones that stopped pulling weight.",
        ],
        changed: ["+ steady state: 630 input tokens per call, $6.30 per 1k calls"],
      },
      {
        title: "When rules beat examples",
        badge: "TECHNIQUE",
        tl: "Alternative",
        body: [
          "Structured outputs (a JSON schema enforced by the API) can fix format compliance without any examples — that's a later lesson.",
          "Examples stay king for tone, judgment calls and fuzzy classification, where a schema can't reach.",
        ],
        changed: ["- schema mode can replace format examples; judgment examples remain"],
      },
      {
        title: "Show, don't tell",
        badge: "RECAP",
        tl: "Recap",
        body: [
          "Zero-shot prompts describe; few-shot prompts demonstrate. Two to four diverse examples buy most of the compliance you'll ever get.",
          "Spend examples on what rules can't express — tone, trade-offs, recovery from failure — and enforce pure format with schemas.",
        ],
        keyIdea: "The model imitates what it sees more faithfully than what it's told. Make what it sees worth copying.",
      },
    ],
  },
  {
    id: "chain-of-thought",
    section: "prompting",
    num: "2",
    title: "Chain of Thought",
    desc: "Ask the model to think in steps and watch accuracy climb — at the cost of tokens, latency and a little honesty.",
    minutes: 11,
    difficulty: "Beginner",
    learn: [
      "Why stepwise reasoning lifts accuracy on hard tasks",
      "How to trigger it: 'think step by step' vs few-shot",
      "The token and latency bill you pay for thinking",
      "When CoT hurts: simple tasks and fluency traps",
      "Why spoken reasoning isn't always the real computation",
    ],
    metrics: [
      { id: "acc", label: "ACCURACY", icon: "target", values: ["58%", "58%", "79%", "84%", "86%", "86%", "86%", "86%", "86%", "86%"], tones: ["bad", "bad", "good", "good", "good", "good", "good", "good", "good", "good"] },
      { id: "out", label: "OUTPUT TOKENS", icon: "spark", values: ["45", "45", "180", "240", "260", "260", "260", "260", "260", "260"] },
      { id: "lat", label: "P50 LATENCY", icon: "clock", values: ["1.2 s", "1.2 s", "3.8 s", "4.6 s", "4.9 s", "4.9 s", "4.9 s", "4.9 s", "4.9 s", "4.9 s"] },
      { id: "cost", label: "COST", icon: "coins", values: ["$0.004", "$0.004", "$0.009", "$0.012", "$0.013", "$0.013", "$0.013", "$0.013", "$0.013", "$0.013"] },
    ],
    legend: [
      { label: "reasoning step", color: "#38bdf8" },
      { label: "final answer", color: "#10b981" },
      { label: "wrong answer", color: "#f43f5e" },
    ],
    steps: [
      {
        title: "One hop is fine, two hops are not",
        badge: "PROBLEM",
        tl: "Failure",
        body: [
          "`A train leaves at 14:40 and takes 2h 25m. Another leaves 35 min later and takes 1h 50m. Which arrives first?` The direct answer is wrong 42% of the time.",
          "The model must subtract durations, offset a start time, and compare arrivals — and asked to answer in one shot, it commits to an arithmetic slip halfway through with no chance to recover.",
        ],
        keyIdea: "Multi-step problems fail in the middle. A single confident token stream has no room to catch its own slips.",
      },
      {
        title: "Answering in one breath has no brakes",
        badge: "TECHNIQUE",
        tl: "Why it fails",
        body: [
          "An LLM generates left to right. Once `The first train` is emitted, that early commitment shapes every following token — errors lock in.",
          "Humans do the same thing without scratch paper. The fix isn't a better model; it's giving the generation process room to work.",
        ],
        changed: ["- direct answer: 58% accuracy, 45 output tokens"],
      },
      {
        title: 'Say: "think step by step"',
        badge: "TECHNIQUE",
        tl: "Zero-shot CoT",
        body: [
          "The cheapest trigger: append `Let's think step by step.` The model writes intermediate steps — `depart 14:40 + 2:25 = 17:05` — then answers. Accuracy jumps to 79%.",
          "Each written step becomes context for the next token, so the arithmetic is computed on paper instead of in one risky leap.",
        ],
        changed: ['+ zero-shot trigger: "think step by step" → 79%'],
      },
      {
        title: "Show the steps you want",
        badge: "TECHNIQUE",
        tl: "Few-shot CoT",
        body: [
          "For more control, give one worked example with the exact step style you want — `Step 1: arrival time. Step 2: offset. Step 3: compare.` — and let the model imitate it. Accuracy 84%.",
          "The example also fixes the output format: steps first, then `Answer: X`, which makes the result parseable downstream.",
        ],
        changed: ["+ worked example with fixed step format → 84%"],
      },
      {
        title: "Break it into explicit stages",
        badge: "TECHNIQUE",
        tl: "Decompose",
        body: [
          "For gnarlier problems, prescribe the decomposition: `First compute both arrival times. Then compare them. Then answer.` The model can't skip a stage you've listed. 86%.",
          "You're no longer hoping the model thinks well — you're telling it what thinking looks like for this task.",
        ],
        keyIdea: "The strongest CoT prompt names the stages. 'Decompose then solve' beats 'think harder'.",
      },
      {
        title: "Now the bill",
        badge: "TECHNIQUE",
        tl: "The bill",
        body: [
          "Accuracy 58% → 86%, but output went `45 → 260 tokens` and p50 latency `1.2s → 4.9s`. You pay for thinking in tokens and in seconds — and you pay it on every call.",
          "For a support bot answering 'where is my order', that's 4× latency for nothing. For a math pipeline, it's the difference between useless and correct.",
        ],
        changed: ["+ cost: $0.004 → $0.013 per call (~3×)"],
      },
      {
        title: "Simple tasks get worse, not better",
        badge: "PROBLEM",
        tl: "When it hurts",
        body: [
          "Run CoT on trivial retrievals or single-fact lookups and accuracy can dip — the model talks itself out of right answers, inventing complications it then must resolve.",
          "Route by difficulty: direct answers for easy classes, CoT only where multi-step reasoning actually occurs.",
        ],
        watchOut: "CoT is not free accuracy. On easy tasks it adds latency and new ways to be wrong.",
      },
      {
        title: "Reasoning tokens ≠ the real computation",
        badge: "TECHNIQUE",
        tl: "Faithfulness",
        body: [
          "The written steps are generated text, not a window into the model's internal math. Models can rationalize: they decide the answer early and write plausible steps toward it.",
          "Treat CoT as scaffolding that improves results, not as an honest audit trail. Verify outcomes with evals, not by reading the model's self-report.",
        ],
        keyIdea: "CoT helps because it changes the computation, not because it explains it. Judge the answer, not the narration.",
      },
      {
        title: "Modern reasoning models do this internally",
        badge: "TECHNIQUE",
        tl: "Reasoning models",
        body: [
          "Newer 'reasoning' models are trained to produce long private chains before answering — same principle, baked into training and billed as reasoning tokens.",
          "You trade manual prompt engineering for a `reasoning_effort` dial. The bill still exists; it just moved inside the model.",
        ],
        changed: ["+ internal reasoning tokens replace prompted CoT"],
      },
      {
        title: "Room to think, price to pay",
        badge: "RECAP",
        tl: "Recap",
        body: [
          "CoT turns one risky leap into a sequence of small, verifiable steps: 58% → 86% on our task, paid in tokens and seconds.",
          "Trigger it with a phrase, an example, or a named decomposition — and switch it off wherever the task is easy enough to answer straight.",
        ],
        keyIdea: "Use CoT where errors come from multi-step slips; skip it where the answer is one lookup away.",
      },
    ],
  },
  {
    id: "structured-output",
    section: "prompting",
    num: "3",
    title: "Structured Output",
    desc: "From prose to parseable JSON — schemas, validation and the retry loop that keeps pipelines alive.",
    minutes: 9,
    difficulty: "Intermediate",
    learn: [
      "Why free text breaks every pipeline it touches",
      "How JSON schemas constrain generation",
      "Field-level validation beyond syntax",
      "The repair-and-retry loop that saves 5–10% of calls",
      "When to fix with prompting vs with schema mode",
    ],
    metrics: [
      { id: "valid", label: "VALID JSON", icon: "target", values: ["71%", "71%", "93%", "93%", "99%", "99%", "99%", "100%", "100%"], tones: ["bad", "bad", "warn", "warn", "good", "good", "good", "good", "good"] },
      { id: "schema", label: "SCHEMA MODE", icon: "chip", values: ["off", "off", "off", "off", "off", "on", "on", "on", "on"] },
      { id: "lat", label: "LATENCY", icon: "clock", values: ["1.1 s", "1.1 s", "1.3 s", "1.3 s", "1.6 s", "1.4 s", "1.4 s", "1.4 s", "1.4 s"] },
      { id: "cost", label: "EFFECTIVE COST", icon: "coins", values: ["$0.011", "$0.011", "$0.011", "$0.013", "$0.014", "$0.012", "$0.012", "$0.012", "$0.012"] },
    ],
    legend: [
      { label: "model output", color: "#38bdf8" },
      { label: "validator", color: "#fbbf24" },
      { label: "accepted", color: "#10b981" },
      { label: "rejected", color: "#f43f5e" },
    ],
    steps: [
      {
        title: "The pipeline dies on a comma",
        badge: "PROBLEM",
        tl: "Broken parse",
        body: [
          "You asked for JSON. The model replied `Sure! Here's your JSON:` followed by an object with a trailing comma. Your parser throws, the job fails, the queue stalls.",
          "71% of calls parse. The other 29% are fences, preambles, single quotes, trailing commas — and one creative YAML.",
        ],
        keyIdea: "An LLM is a text generator. Nothing in it tries to satisfy your parser unless you make it expensive not to.",
      },
      {
        title: "Show the exact shape you want",
        badge: "TECHNIQUE",
        tl: "Show shape",
        body: [
          "Paste a literal example of the JSON you want — real field names, real value types, no prose around it — and add `Return only JSON, no commentary`. Parse rate climbs to 93%.",
          "You're back to few-shot logic: a concrete shape beats a description of a shape.",
        ],
        changed: ["+ literal example + 'only JSON' instruction → 93% parse"],
      },
      {
        title: "Describe types, not just fields",
        badge: "TECHNIQUE",
        tl: "Types",
        body: [
          "Now the model returns valid JSON — but `score` arrives as \"high\" when your code expects a number, and `items` is sometimes a bare object instead of a list.",
          "Syntax was never the whole problem. Field-level type errors need a validator that checks types, enums and ranges, not just `JSON.parse`.",
        ],
        changed: ["+ validator catches type errors: score must be number, items must be array"],
      },
      {
        title: "The retry loop",
        badge: "TECHNIQUE",
        tl: "Retry",
        body: [
          "When validation fails, send the error back: `score must be a number 0–1. Fix this JSON.` The model repairs its own output in one more cheap call. Effective success: 99%.",
          "One retry max. If a call needs three, the prompt is broken — fix the schema or the examples, not the loop.",
        ],
        changed: ["+ repair loop: 93% → 99% effective success"],
        watchOut: "Cap retries at 1–2 and alert when repairs exceed ~5%. Chronic repairs mean a prompt or schema bug.",
      },
      {
        title: "Constrained decoding: the API does it",
        badge: "TECHNIQUE",
        tl: "Schema mode",
        body: [
          "Most APIs now accept a JSON schema and force every generated token to keep the output grammatically valid against it — no fences, no preamble, types guaranteed. 100% parse.",
          "This is not the model being smarter; it's the sampler being constrained. Invalid tokens simply cannot be emitted.",
        ],
        keyIdea: "Schema mode moves correctness from the model's intentions to the sampler's rules. Use it whenever the API offers it.",
      },
      {
        title: "Schema mode isn't a correctness guarantee",
        badge: "PROBLEM",
        tl: "Garbage in shape",
        body: [
          "The schema guarantees structure, not truth. `score: 1.0` is valid — even when the review was scathing. Enums can hold nonsense; strings can be empty; dates can be fabricated.",
          "Keep business validation on top of the schema. Structure is free now; meaning still isn't.",
        ],
        changed: ["- schema mode guarantees syntax, not semantics"],
      },
      {
        title: "Design schemas the model can hit",
        badge: "TECHNIQUE",
        tl: "Schema design",
        body: [
          "Short field names, flat objects over deep nesting, enums for anything categorical, and every field documented in its description. Models fill what they understand.",
          "Give the model an escape hatch — `\"confidence\": 0.3` or an `\"unsure\": true` flag — so it declines honestly instead of inventing values.",
        ],
        changed: ["+ flat schema + enum fields + unsure flag"],
      },
      {
        title: "Streaming still works — validate at the end",
        badge: "TECHNIQUE",
        tl: "Streaming",
        body: [
          "Schema mode and streaming compose: tokens stream in as JSON, your UI renders progressively, and the final object validates when the stream closes.",
          "Partial JSON parsers let you even render incomplete objects live. Complexity, but worth it for chat UX.",
        ],
        changed: ["+ streaming + final validation compose"],
      },
      {
        title: "Make correctness structural",
        badge: "RECAP",
        tl: "Recap",
        body: [
          "Free text broke 29% of calls. Example + instruction got to 93%; validation + repair to 99%; schema mode to 100% parse — with meaning still your job.",
          "The pattern generalizes: every place the model touches your system should sit behind a contract, and the cheapest place to enforce a contract is the sampler.",
        ],
        keyIdea: "Prompt for shape, validate for meaning, constrain for syntax — in that order, and only as much as you need.",
      },
    ],
  },
];
