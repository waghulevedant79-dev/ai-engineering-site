import { Lesson } from "../types";

export const evals: Lesson[] = [
  {
    id: "building-evals",
    section: "evals",
    num: "1",
    title: "Building Evals",
    desc: "You can't improve what you can't measure — golden sets, rubrics, and the regression gate that saves your weekends.",
    minutes: 10,
    difficulty: "Intermediate",
    learn: [
      "What a golden set is and how to build one",
      "Exact-match vs model-graded vs human-graded metrics",
      "How to run an eval and read a delta",
      "The regression gate for every prompt/model change",
      "How to keep evals from overfitting",
    ],
    metrics: [
      { id: "cases", label: "GOLDEN CASES", icon: "doc", values: ["0", "0", "120", "120", "120", "120", "120", "120", "120", "120"] },
      { id: "pass", label: "PASS RATE", icon: "target", values: ["-", "-", "74%", "74%", "81%", "86%", "86%", "86%", "83%", "83%"], tones: [undefined, undefined, "warn", "warn", "warn", "good", "good", "good", "warn", "warn"] },
      { id: "agree", label: "JUDGE-HUMAN AGREEMENT", icon: "users", values: ["-", "-", "-", "82%", "82%", "82%", "82%", "82%", "82%", "82%"] },
      { id: "run", label: "EVAL RUN TIME", icon: "clock", values: ["-", "-", "2.0 min", "2.0 min", "2.0 min", "2.0 min", "2.0 min", "2.0 min", "2.0 min", "2.0 min"] },
    ],
    legend: [
      { label: "input case", color: "#a78bfa" },
      { label: "expected", color: "#38bdf8" },
      { label: "passed", color: "#10b981" },
      { label: "failed", color: "#f43f5e" },
    ],
    steps: [
      {
        title: "The prompt got 'better'. Or did it?",
        badge: "PROBLEM",
        tl: "Vibes",
        body: [
          "You rewrote the prompt, tried it on three emails, and the outputs looked better. Shipped it. Support tickets went up 14% that week.",
          "Three anecdotes is not a measurement. Without a fixed test set, every change is a coin flip you're judging by feel — and 'feel' drifts toward whatever you changed last.",
        ],
        keyIdea: "If you change a prompt without an eval, you're not iterating — you're gambling with extra steps.",
      },
      {
        title: "Start with a golden set",
        badge: "TECHNIQUE",
        tl: "Golden set",
        body: [
          "Collect real inputs — actual emails, tickets, queries — with the output you'd expect. 120 cases spanning the easy majority, the awkward edges, and the adversarial junk users actually send.",
          "Frozen and versioned. The set is the ruler; if the ruler changes, no two measurements are comparable.",
        ],
        changed: ["+ golden set: 120 real cases, versioned and frozen"],
      },
      {
        title: "Pick metrics per case type",
        badge: "TECHNIQUE",
        tl: "Metrics",
        body: [
          "Extract-able answers get `exact_match` or `contains`; free-form answers get graded on a rubric — correctness, completeness, tone — by a judge model or a human.",
          "Baseline pass rate on the set: 74%. Now every change has a number, and numbers end arguments.",
        ],
        changed: ["+ metrics: exact_match for 60 cases, rubric-graded for 60"],
      },
      {
        title: "Model judges need calibration",
        badge: "TECHNIQUE",
        tl: "Calibrate",
        body: [
          "Have humans grade 30 cases; have the judge grade the same 30; measure agreement — here 82%. Under ~80%, fix the rubric before trusting the judge.",
          "Ambiguous rubric items are where judges and humans diverge. Rewrite until the examples decide themselves.",
        ],
        changed: ["+ judge calibrated on 30 human-graded cases: 82% agreement"],
        watchOut: "A judge that agrees 82% with humans is useful. One that agrees 55% is a random number generator with opinions.",
      },
      {
        title: "Run the eval on every change",
        badge: "TECHNIQUE",
        tl: "Run",
        body: [
          "Prompt tweak → run the 120 cases → pass rate 74% → 81%. The new prompt wins on tone cases but you can see exactly which cases regressed, because the runner diffs per-case.",
          "Two minutes of compute replaced a week of vibes. This is the cheapest quality infrastructure you will ever build.",
        ],
        changed: ["+ prompt v2: pass rate 74% → 81%, 9 tone cases fixed"],
      },
      {
        title: "Gate deploys on the delta",
        badge: "TECHNIQUE",
        tl: "Gate",
        body: [
          "Wire the eval into CI: any prompt, model or retrieval change runs the set, and a drop beyond tolerance blocks the merge. Pass rate walks up — 86% — because regressions die in review.",
          "This is the single highest-leverage habit in AI engineering. Evals as tests, tests as gates.",
        ],
        changed: ["+ CI gate: merge blocked if pass rate drops >2%"],
      },
      {
        title: "Feed failures back into the set",
        badge: "TECHNIQUE",
        tl: "Grow",
        body: [
          "Production found a failure mode the set missed? Add it (and its cousins) to the golden set, fix the prompt, prove the fix. The set grows only from real failures.",
          "New pass rate 83% — lower than 86% because the set got harder. That's fine: you're tracking fitness against reality, not a vanity score.",
        ],
        changed: ["+ 12 production failures added; set now 132 cases"],
      },
      {
        title: "Don't tune to the test",
        badge: "PROBLEM",
        tl: "Overfit",
        body: [
          "Iterate too long against one set and you build a prompt that aces it — and drifts on everything else. Keep a held-out slice you never develop against, and check it occasionally.",
          "If dev and held-out scores diverge, you've memorized the exam. Widen the distribution, not the prompt tricks.",
        ],
        watchOut: "A golden set you've iterated against 200 times is no longer a test. It's training data wearing a lab coat.",
      },
      {
        title: "Measure first, improve second",
        badge: "RECAP",
        tl: "Recap",
        body: [
          "Golden set → calibrated metrics → CI gate → feed failures back → held-out check. Every number in every other lesson of this course came from a loop like this.",
          "Evals are to AI engineering what tests are to software engineering — except the failures are fuzzier, so the harness matters more.",
        ],
        keyIdea: "Build the ruler before you build the thing. Every future decision becomes 'which number moved'.",
      },
    ],
  },
  {
    id: "llm-as-judge",
    section: "evals",
    num: "2",
    title: "LLM-as-Judge",
    desc: "Scale human judgment with a model — and keep its biases from silently steering your product.",
    minutes: 9,
    difficulty: "Intermediate",
    learn: [
      "Pointwise scores vs pairwise comparisons",
      "The biases: position, length, self-preference",
      "Calibrating a judge against human labels",
      "Ensemble judges and randomized order",
      "When to judge with code instead",
    ],
    metrics: [
      { id: "agree", label: "HUMAN AGREEMENT", icon: "target", values: ["-", "55%", "68%", "82%", "82%", "87%", "87%", "87%", "87%"], tones: [undefined, "bad", "warn", "good", "good", "good", "good", "good", "good"] },
      { id: "pos", label: "POSITION BIAS", icon: "warn", values: ["-", "31%", "31%", "31%", "31%", "9%", "9%", "9%", "9%"], tones: [undefined, "bad", "bad", "bad", "bad", "good", "good", "good", "good"] },
      { id: "len", label: "LENGTH BIAS", icon: "doc", values: ["-", "+23%", "+23%", "+23%", "+23%", "+23%", "+6%", "+6%", "+6%"], tones: [undefined, "bad", "bad", "bad", "bad", "bad", "good", "good", "good"] },
      { id: "cost", label: "JUDGE COST", icon: "coins", values: ["-", "$0.006", "$0.006", "$0.006", "$0.006", "$0.013", "$0.013", "$0.008", "$0.008"] },
    ],
    legend: [
      { label: "candidate", color: "#38bdf8" },
      { label: "judge", color: "#a78bfa" },
      { label: "verdict", color: "#10b981" },
      { label: "human check", color: "#fbbf24" },
    ],
    steps: [
      {
        title: "Humans don't scale",
        badge: "PROBLEM",
        tl: "Bottleneck",
        body: [
          "Your golden set needs 500 answers graded per prompt iteration. At two minutes per human judgment, that's two days of grading for one experiment.",
          "The obvious move: have a strong model do the grading. The non-obvious part: models bring their own biases to the bench.",
        ],
        keyIdea: "An LLM judge is a replacement for scarce human attention — only as trustworthy as its measured agreement with humans.",
      },
      {
        title: "Ask a model to score 1–10",
        badge: "TECHNIQUE",
        tl: "Pointwise",
        body: [
          "Pointwise grading: one answer, a rubric, a score. Agreement with humans starts at 55% — and the scores pile up in 7–9, compressing the scale you paid for.",
          "Absolute numbers are unstable; rubrics with concrete anchors (what a 3 looks like, what a 9 looks like) help a lot.",
        ],
        changed: ["+ pointwise judge: 55% agreement, scores compress to 7-9"],
      },
      {
        title: "Compare pairs instead",
        badge: "TECHNIQUE",
        tl: "Pairwise",
        body: [
          "Pairwise is easier for models: show two answers, ask which better satisfies the rubric. Agreement climbs to 68% — comparisons are more natural than absolute scores, for models and humans alike.",
          "Win rates across many pairs also give you rankings for model selection and A/B analysis.",
        ],
        changed: ["+ pairwise judge: 68% agreement"],
      },
      {
        title: "Calibrate against humans before trusting",
        badge: "TECHNIQUE",
        tl: "Calibrate",
        body: [
          "Take 100 pairs already graded by humans, run the judge blind, measure agreement: 82% here. That number is your judge's licence — and it needs re-checking whenever rubric or judge model changes.",
          "Below ~80%, the judge is steering your product by its own quirks. Fix the rubric before you fix the model.",
        ],
        changed: ["+ calibration set: 100 human-graded pairs, agreement 82%"],
      },
      {
        title: "Position bias: first gets picked",
        badge: "PROBLEM",
        tl: "Position",
        body: [
          "Given A then B, this judge picks A 31% more than chance — order leaks into the verdict. Your A/B results inherit the leakage.",
          "Cheap fix: run every pair in both orders and require agreement; disagreeing pairs go to humans. Position bias collapses to 9%.",
        ],
        changed: ["+ both-orders rule: position bias 31% → 9%, cost 2×"],
        watchOut: "Any single-order pairwise judge inherits position bias straight into your dashboards. Swap the order or don't trust the sign of the delta.",
      },
      {
        title: "Length bias: longer looks better",
        badge: "PROBLEM",
        tl: "Length",
        body: [
          "Holding quality constant, the judge favours the longer answer 23% more often. Optimize against it and your product gets windier every sprint.",
          "Blind the verdict: strip lengths, or add an explicit tie-breaker — 'if quality is equal, prefer the concise answer' — and length bias drops to +6%.",
        ],
        changed: ["+ conciseness tie-breaker in rubric: length bias +23% → +6%"],
      },
      {
        title: "Self-preference and the ensemble",
        badge: "TECHNIQUE",
        tl: "Ensemble",
        body: [
          "A model grading its own outputs prefers them — use a different family for the judge, or an ensemble of two judges with a human tiebreak. Agreement nudges to 87%.",
          "Ensembles cost more per verdict ($0.013), so spend them on the decisions that gate deploys, not on exploratory sweeps.",
        ],
        changed: ["+ two-judge ensemble: 87% agreement on gating decisions"],
      },
      {
        title: "Judge only what code can't",
        badge: "TECHNIQUE",
        tl: "Cheaper checks",
        body: [
          "Schema validity, required citations present, length limits, banned strings — all cheap deterministic checks. Run those first; save the model judge for tone, correctness and nuance.",
          "A two-layer eval (code then judge) cuts cost ~40% and removes a whole class of flaky verdicts.",
        ],
        changed: ["+ deterministic checks run first; judge cost $0.013 → $0.008"],
      },
      {
        title: "A jury, not an oracle",
        badge: "RECAP",
        tl: "Recap",
        body: [
          "Pairwise over pointwise, calibrated against humans, order-swapped, length-blind, ensembled for gating, layered under deterministic checks: 55% → 87% agreement.",
          "LLM judges are powerful assistants with measurable failure modes. Measure the failure modes, design around them, and never let the jury become the legislature.",
        ],
        keyIdea: "Trust an LLM judge exactly as far as its calibrated agreement with humans — and re-measure whenever anything changes.",
      },
    ],
  },
  {
    id: "tracing-drift",
    section: "evals",
    num: "3",
    title: "Tracing & Drift",
    desc: "Production is where prompts meet reality — span-level traces, cost attribution, and the slow drift nobody notices until it's expensive.",
    minutes: 10,
    difficulty: "Advanced",
    learn: [
      "What a trace is: spans, nesting, attributes",
      "Attributing cost and latency to pipeline stages",
      "Sampling traces without going broke",
      "Detecting quality and cost drift over time",
      "Alerting on the right signals",
    ],
    metrics: [
      { id: "spans", label: "SPANS / REQ", icon: "chip", values: ["-", "1", "9", "9", "9", "9", "9", "9", "9", "9"] },
      { id: "p50", label: "P50 LATENCY", icon: "clock", values: ["3.1 s", "3.1 s", "3.1 s", "3.1 s", "3.1 s", "3.1 s", "3.1 s", "3.4 s", "4.2 s", "4.6 s"], tones: ["good", "good", "good", "good", "good", "good", "good", "warn", "bad", "bad"] },
      { id: "cost", label: "COST / 1K REQ", icon: "coins", values: ["$3.80", "$3.80", "$3.80", "$3.80", "$3.80", "$3.80", "$3.80", "$4.10", "$5.90", "$7.20"], tones: ["good", "good", "good", "good", "good", "good", "good", "warn", "bad", "bad"] },
      { id: "drift", label: "QUALITY SCORE", icon: "target", values: ["86%", "86%", "86%", "86%", "86%", "86%", "86%", "85%", "81%", "78%"], tones: ["good", "good", "good", "good", "good", "good", "good", "warn", "bad", "bad"] },
    ],
    legend: [
      { label: "retrieval span", color: "#fbbf24" },
      { label: "generation span", color: "#38bdf8" },
      { label: "guardrail span", color: "#a78bfa" },
      { label: "regression", color: "#f43f5e" },
    ],
    steps: [
      {
        title: "It works in the demo. Then production",
        badge: "PROBLEM",
        tl: "Blind spots",
        body: [
          "In the demo, every call is one tidy model invocation. In production, one request is embed → search → rerank → assemble → generate → validate, plus retries — and when quality drops you have no idea which stage leaked.",
          "The fix is the same idea distributed systems have used for decades: trace every request as a tree of spans.",
        ],
        keyIdea: "If your pipeline has more than one step and no traces, you're debugging by folklore.",
      },
      {
        title: "One request = one trace",
        badge: "TECHNIQUE",
        tl: "Traces",
        body: [
          "A trace carries an ID across the whole request; each stage opens a span with timings, token counts, model IDs and chunk references. Nesting shows you exactly what waited on what.",
          "The waterfall is the debug view: 3.1 s total, 180 ms retrieval, 2.4 s generation, 90 ms guardrails — nothing hidden.",
        ],
        changed: ["+ trace with 9 nested spans per request"],
      },
      {
        title: "Tag spans with the business context",
        badge: "TECHNIQUE",
        tl: "Attributes",
        body: [
          "Spans get attributes beyond timing: user tier, prompt version, retrieval scores, chunk IDs, `finish_reason`. When a complaint arrives, the trace answers 'what did this user actually see and why?'",
          "This is also your eval dataset seed: traces with bad outcomes become golden-set candidates.",
        ],
        changed: ["+ attributes: prompt_version, tier, top_sim, finish_reason"],
      },
      {
        title: "Cost attribution changes meetings",
        badge: "TECHNIQUE",
        tl: "Cost map",
        body: [
          "Tokens per span → dollars per span. Generation is 83% of the bill; the reranker eats 11% nobody was watching. Optimization arguments end when the cost waterfall is on screen.",
          "Attribute cost to teams and features too — per-tenant spend is the number finance will ask for first.",
        ],
        changed: ["+ per-span cost attribution: generation $3.16, rerank $0.42 of $3.80"],
      },
      {
        title: "Sample traces, keep the bill sane",
        badge: "TECHNIQUE",
        tl: "Sampling",
        body: [
          "Tracing everything at scale is expensive. Sample: keep all errors and slow requests, 10–20% of the rest, and 100% of anything that triggered a guardrail.",
          "You keep near-complete coverage of the interesting tail at a fraction of the storage and cost.",
        ],
        changed: ["+ sampling: 100% of errors/slow/guardrail hits, 15% baseline"],
      },
      {
        title: "P99 is where users live",
        badge: "PROBLEM",
        tl: "Tails",
        body: [
          "P50 latency looks great at 3.1 s — but P99 is 9 s, driven by cold caches, retries and long retrievals. Average-based dashboards hide the users who hate you.",
          "Track percentiles per stage. A stage-level p99 tells you which span owns the tail.",
        ],
        watchOut: "Median dashboards lie by omission. Percentiles per stage, or you'll never see the request that made a user quit.",
      },
      {
        title: "Everything drifts — slowly, then suddenly",
        badge: "PROBLEM",
        tl: "Drift",
        body: [
          "Three weeks later: p50 3.4 s, cost $4.10 per 1k, quality 85%. Nothing broke; the corpus grew, documents got longer, retrieval started returning more text per chunk. A week after that, quality is 78%.",
          "Drift is gradual in dashboards and sudden in user complaints. Watch it explicitly.",
        ],
        changed: ["- quality 86% → 81% over three weeks of corpus growth"],
      },
      {
        title: "Watch inputs, not just outputs",
        badge: "TECHNIQUE",
        tl: "Input drift",
        body: [
          "Instrument leading indicators: average retrieved context length, embedding similarity distributions, token counts, cache hit rate. Those move days before quality scores do.",
          "Pair with a weekly spot-check eval on the golden set — the cheap alarm that catches what metrics miss.",
        ],
        changed: ["+ leading indicators: ctx length, sim distribution, cache hit rate"],
      },
      {
        title: "Alert on signals, not vibes",
        badge: "TECHNIQUE",
        tl: "Alerts",
        body: [
          "Alert rules that hold up: quality score drops >3 points week-over-week, cost per 1k up >20%, p99 latency breach, guardrail-trigger rate spike. Route to a human with the trace attached.",
          "Every alert should link to example traces. Debugging starts from evidence, not from a number in a channel.",
        ],
        changed: ["+ alerts wired: quality -3pts/wk, cost +20%, p99, guardrail rate"],
      },
      {
        title: "Observability is the eval loop, live",
        badge: "RECAP",
        tl: "Recap",
        body: [
          "Traces give you the waterfall; attributes give you context; sampling keeps it affordable; drift metrics give you warning. Together they turn production from anecdotes into signal.",
          "The evals lesson built the offline ruler. This lesson is the same ruler, running forever, on live traffic.",
        ],
        keyIdea: "Ship with traces from day one. Every AI system is a distributed system wearing a chat interface.",
      },
    ],
  },
];
