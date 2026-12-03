import { Lesson } from "../types";

export const serving: Lesson[] = [
  {
    id: "kv-cache-batching",
    section: "serving",
    num: "1",
    title: "KV Cache & Batching",
    desc: "Inside the inference engine: what the KV cache remembers, why prefill differs from decode, and how batching pays the GPU bill.",
    minutes: 11,
    difficulty: "Advanced",
    learn: [
      "What the KV cache stores and what it saves",
      "Prefill vs decode: two very different phases",
      "Prefix caching for repeated prompts",
      "Continuous batching and GPU utilization",
      "The memory trade-off batching makes",
    ],
    metrics: [
      { id: "ttft", label: "TTFT", icon: "clock", values: ["620 ms", "620 ms", "340 ms", "340 ms", "340 ms", "115 ms", "115 ms", "115 ms", "115 ms", "115 ms"] },
      { id: "tps", label: "DECODE SPEED", icon: "bolt", values: ["38 t/s", "38 t/s", "38 t/s", "38 t/s", "38 t/s", "38 t/s", "41 t/s", "41 t/s", "41 t/s", "41 t/s"] },
      { id: "util", label: "GPU UTILIZATION", icon: "cpu", values: ["11%", "11%", "14%", "14%", "14%", "14%", "62%", "86%", "86%", "86%"], tones: ["bad", "bad", "bad", "bad", "bad", "bad", "warn", "good", "good", "good"] },
      { id: "mem", label: "KV CACHE MEM", icon: "chip", values: ["0.4 GB", "0.4 GB", "0.4 GB", "0.4 GB", "0.4 GB", "0.4 GB", "6.2 GB", "14 GB", "14 GB", "14 GB"] },
    ],
    legend: [
      { label: "prefill", color: "#38bdf8" },
      { label: "decode", color: "#10b981" },
      { label: "cached", color: "#a78bfa" },
      { label: "recomputed", color: "#f43f5e" },
    ],
    steps: [
      {
        title: "Second 1 is the expensive one",
        badge: "PROBLEM",
        tl: "Slow start",
        body: [
          "Send a 2,000-token prompt and the first token takes 620 ms; every token after that arrives in 26 ms. Why is the first word so expensive and the rest so cheap?",
          "The answer decides how you architect everything: caching, batching, streaming. Meet the KV cache.",
        ],
        keyIdea: "Two phases, two costs: prefill (read the prompt) is parallel and compute-bound; decode (write the answer) is serial and memory-bound.",
      },
      {
        title: "Attention remembers what it computed",
        badge: "TECHNIQUE",
        tl: "KV cache",
        body: [
          "For each token, attention needs Key and Value vectors from every previous token, in every layer. Recomputing all of them per output token would multiply work by sequence length.",
          "So the engine keeps them: the `KV cache` — a per-request memory block holding K and V for every token so far. 0.4 GB for this prompt.",
        ],
        changed: ["+ KV cache allocated: K/V for 2,000 tokens × 32 layers"],
      },
      {
        title: "Prefill: read the whole prompt at once",
        badge: "TECHNIQUE",
        tl: "Prefill",
        body: [
          "The 2,000 prompt tokens are processed in parallel — one big matrix multiply — and their K/V land in the cache. That single parallel pass is the 340 ms you wait before the first word.",
          "Prompt length sets TTFT. Long documents before the question = long wait for the first token.",
        ],
        changed: ["+ prefill pass: 2,000 tokens in parallel → 340 ms TTFT"],
      },
      {
        title: "Decode: one token at a time",
        badge: "TECHNIQUE",
        tl: "Decode",
        body: [
          "Each output token is one forward pass over the cached context plus itself — compute per token is tiny; the cost is streaming weights and KV cache from memory. Decode is memory-bandwidth-bound.",
          "That's why tokens arrive at a steady ~38 t/s regardless of how long the answer is, and why 'more GPUs' often won't speed up decode.",
        ],
        changed: ["+ decode: 38 tokens/s, memory-bound"],
      },
      {
        title: "Prefix caching: skip the prefill you've done",
        badge: "TECHNIQUE",
        tl: "Prefix cache",
        body: [
          "Every request in your app starts with the same 1,800-token system prompt + tool declarations. With prefix caching, that chunk's KV is stored and reused — only 200 fresh tokens get prefilled. TTFT drops to 115 ms.",
          "Design prompts so the stable part comes first. A changing first paragraph defeats the cache; a changing last one doesn't.",
        ],
        changed: ["+ prefix cache hit: 1,800 tokens reused, TTFT 340 → 115 ms"],
        keyIdea: "Static prefix first, dynamic content last. Prompt order is a caching decision.",
      },
      {
        title: "One request starves the GPU",
        badge: "PROBLEM",
        tl: "Idle GPU",
        body: [
          "During decode, the GPU launches thousands of tiny parallel tasks per token — and a single request uses a sliver of that capacity. Utilization sits at 14%: you're paying for a warehouse to run one sewing machine.",
          "Wasted utilization is wasted money. The fix is sharing the GPU across requests.",
        ],
        watchOut: "Single-stream inference can leave 80–90% of rented GPU capacity idle. Utilization is the metric your finance team feels.",
      },
      {
        title: "Static batching: wait for the slowest",
        badge: "TECHNIQUE",
        tl: "Batch",
        body: [
          "Collect N requests, run them through prefill and decode together. Utilization jumps to 62% — but the batch finishes only when the longest generation does. Short requests wait for the chatty ones.",
          "Better than nothing, but padding waste and head-of-line blocking hurt.",
        ],
        changed: ["+ static batch of 16: utilization 14% → 62%"],
      },
      {
        title: "Continuous batching: join mid-flight",
        badge: "TECHNIQUE",
        tl: "Continuous",
        body: [
          "Modern engines schedule per decode step: finished requests leave, new ones join mid-batch, no waiting for a full 'batch' to complete. Utilization reaches 86%.",
          "This one scheduler change roughly doubles throughput for the same hardware. It's why vLLM-style engines became the default.",
        ],
        changed: ["+ continuous batching: utilization 62% → 86%"],
      },
      {
        title: "Batching buys throughput with memory",
        badge: "TECHNIQUE",
        tl: "Trade-off",
        body: [
          "Every concurrent request holds its own KV cache — 0.4 GB each, 14 GB for the whole batch. The cache becomes the memory constraint that sets max batch size.",
          "Levers: quantize the cache, drop attention precision, or cap context length. All trade quality or capability for room.",
        ],
        changed: ["+ batch of 32: KV memory 14 GB — the new ceiling"],
      },
      {
        title: "The serving mental model",
        badge: "RECAP",
        tl: "Recap",
        body: [
          "Prefill is compute (cache it), decode is memory (batch it), the KV cache is the price of attention (size it). TTFT 620 → 115 ms and utilization 11% → 86% without touching the model.",
          "Every inference optimization you'll ever evaluate is one of these four levers wearing a different name.",
        ],
        keyIdea: "Cache the prefix, batch the decode, budget the cache. The model didn't get faster — the system got smarter.",
      },
    ],
  },
  {
    id: "quantization",
    section: "serving",
    num: "2",
    title: "Quantization",
    desc: "Shrink the weights, keep the smarts — the precision ladder from FP32 to 4-bit and what each rung costs.",
    minutes: 9,
    difficulty: "Advanced",
    learn: [
      "What precision levels mean for weight storage",
      "The size/speed/quality trade at each rung",
      "Post-training quantization vs quantization-aware training",
      "Where quantization hurts most: long tails and precision tasks",
      "How to evaluate a quantized model honestly",
    ],
    metrics: [
      { id: "bits", label: "WEIGHT PRECISION", icon: "chip", values: ["FP32 · 32-bit", "FP16 · 16-bit", "FP16 · 16-bit", "FP16 · 16-bit", "INT8 · 8-bit", "INT4 · 4-bit", "INT4 · 4-bit", "INT4 · 4-bit", "INT4 · 4-bit"] },
      { id: "size", label: "MODEL SIZE", icon: "doc", values: ["560 GB", "280 GB", "280 GB", "280 GB", "140 GB", "70 GB", "70 GB", "70 GB", "70 GB"] },
      { id: "acc", label: "BENCH SCORE", icon: "target", values: ["100%", "100%", "100%", "100%", "99.4%", "97.1%", "97.1%", "97.1%", "97.1%"], tones: ["good", "good", "good", "good", "good", "warn", "warn", "warn", "warn"] },
      { id: "tok", label: "TOKENS / S", icon: "bolt", values: ["18", "21", "21", "21", "29", "38", "38", "38", "38"] },
    ],
    legend: [
      { label: "FP32", color: "#38bdf8" },
      { label: "FP16", color: "#a78bfa" },
      { label: "INT8", color: "#fbbf24" },
      { label: "INT4", color: "#10b981" },
    ],
    steps: [
      {
        title: "560 GB doesn't fit in your server",
        badge: "PROBLEM",
        tl: "The wall",
        body: [
          "The base model stores each weight as 32-bit float — 560 GB for a frontier-size model. It needs a cluster to run, and every token waits on memory bandwidth from that sea of numbers.",
          "The weights carry redundancy: the difference between 0.51234 and 0.512 is rarely meaningful. Precision you can't observe is memory you're renting for nothing.",
        ],
        keyIdea: "Model size is weight precision × parameter count. Precision is the only lever you can pull for free-ish.",
      },
      {
        title: "FP16: the serving default",
        badge: "TECHNIQUE",
        tl: "FP16",
        body: [
          "Halve every weight to 16-bit: 280 GB, no measurable quality change, and modern GPUs have FP16-native hardware that runs it faster. This is what 'full precision serving' almost always means in practice.",
          "The easy win is already taken — everyone ships FP16. Below that, you're quantizing.",
        ],
        changed: ["+ FP16: 280 GB, 21 t/s, quality unchanged"],
      },
      {
        title: "INT8: half the memory, ~nothing lost",
        badge: "TECHNIQUE",
        tl: "INT8",
        body: [
          "Map weights into 8-bit integers with a per-channel scale: 140 GB, ~30% faster decode, bench score 99.4% of FP16. Post-training quantization does this without any retraining.",
          "For most serving workloads INT8 is the sweet spot: half the memory of FP16, negligible quality cost.",
        ],
        changed: ["+ INT8 PTQ: 140 GB, 29 t/s, 99.4% bench"],
      },
      {
        title: "INT4: one GPU, real speed, watch the edges",
        badge: "TECHNIQUE",
        tl: "INT4",
        body: [
          "4-bit groups with shared scales: 70 GB — one 80 GB GPU fits a model that needed eight. Decode 38 t/s, bench 97.1%. Memory savings are transformative; quality cost is small but no longer zero.",
          "QAT (quantization-aware training) recovers much of the gap by exposing the model to quantization during training — if you have the training budget.",
        ],
        changed: ["+ INT4: 70 GB — fits on one GPU, 97.1% bench"],
      },
      {
        title: "Where the quality tax shows up",
        badge: "PROBLEM",
        tl: "Edge damage",
        body: [
          "The 3% isn't uniform. Rare-word handling, arithmetic, long-context needle-finding and code precision degrade first — while casual chat quality looks untouched. Your eval set decides what you'll notice.",
          "Run the quantized model on your actual task evals, not generic benchmarks. '97.1%' is an average; your workload is a slice.",
        ],
        watchOut: "Generic benchmarks hide quantization damage in your domain. Always gate on your own eval set before swapping precision.",
      },
      {
        title: "Not everything quantizes equally",
        badge: "TECHNIQUE",
        tl: "Mixed precision",
        body: [
          "Keep the most sensitive layers — embeddings, first/last layers, attention outliers — in FP16 and quantize the bulk MLP weights to 4-bit. Mixed precision keeps the tail healthy at nearly the same memory.",
          "This is what most production INT4 recipes actually do.",
        ],
        changed: ["+ mixed precision: sensitive layers stay FP16"],
      },
      {
        title: "Quantize the KV cache too",
        badge: "TECHNIQUE",
        tl: "KV quant",
        body: [
          "Weights are half the memory story at scale — the KV cache is the other half, and it grows with concurrency. 8-bit KV doubles batch capacity for ~0.1 quality point.",
          "This connects straight back to the batching lesson: cache bytes are the ceiling on throughput.",
        ],
        changed: ["+ KV cache 8-bit: batch ceiling 32 → 58 requests"],
      },
      {
        title: "The ladder in one picture",
        badge: "TECHNIQUE",
        tl: "Ladder",
        body: [
          "FP32 → FP16 → INT8 → INT4: 560 → 280 → 140 → 70 GB, 18 → 38 t/s, 100% → 97.1%. Each rung trades a measurable sliver of quality for a big serving win.",
          "Choose the rung your evals endorse — and re-check the choice whenever model, task or traffic changes.",
        ],
        changed: ["+ rung chosen per task evals, not per benchmark table"],
      },
      {
        title: "Precision is a serving decision",
        badge: "RECAP",
        tl: "Recap",
        body: [
          "Quantization turned a cluster-sized model into a single-GPU citizen at 97% quality. The smart money: INT8 for quality-sensitive serving, INT4 + mixed precision for scale-out, KV quant for throughput.",
          "And remember the discipline from evals: measure the quantized model on your tasks before your users do.",
        ],
        keyIdea: "Start from the precision your evals can't distinguish from full, not from the smallest number you can survive.",
      },
    ],
  },
  {
    id: "latency-cost",
    section: "serving",
    num: "3",
    title: "Latency, Tokens & Cost",
    desc: "The user experience math: TTFT, streaming, the token bill — and the levers that move each one.",
    minutes: 9,
    difficulty: "Intermediate",
    learn: [
      "Why TTFT dominates perceived speed",
      "How streaming changes the psychology of waiting",
      "The cost formula and what dominates it",
      "Prompt caching as the biggest cost lever",
      "Route by task difficulty, not by habit",
    ],
    metrics: [
      { id: "ttft", label: "TTFT", icon: "clock", values: ["620 ms", "620 ms", "620 ms", "620 ms", "260 ms", "260 ms", "115 ms", "115 ms", "115 ms", "115 ms"] },
      { id: "tps", label: "STREAM RATE", icon: "bolt", values: ["-", "-", "38 t/s", "38 t/s", "38 t/s", "38 t/s", "38 t/s", "41 t/s", "41 t/s", "41 t/s"] },
      { id: "cost", label: "COST / REQ", icon: "coins", values: ["$0.0124", "$0.0124", "$0.0124", "$0.0124", "$0.0098", "$0.0061", "$0.0038", "$0.0038", "$0.0021", "$0.0021"] },
      { id: "sat", label: "TASK SATISFACTION", icon: "target", values: ["61%", "61%", "74%", "74%", "79%", "79%", "84%", "84%", "86%", "86%"], tones: ["warn", "warn", "warn", "warn", "warn", "warn", "good", "good", "good", "good"] },
    ],
    legend: [
      { label: "waiting", color: "#f43f5e" },
      { label: "streaming", color: "#10b981" },
      { label: "cached prefix", color: "#a78bfa" },
      { label: "billed tokens", color: "#38bdf8" },
    ],
    steps: [
      {
        title: "Perceived speed is a first-impression problem",
        badge: "PROBLEM",
        tl: "Perception",
        body: [
          "The request takes 6.9 s end to end — but users judge it 'slow' within the first 620 ms, before a single word appears. Silence reads as broken; progress reads as working.",
          "You can't always make the answer faster. You can almost always make the wait feel shorter — and the levers differ.",
        ],
        keyIdea: "Perceived latency ≈ TTFT + motion. Users forgive a slow stream; they don't forgive a blank screen.",
      },
      {
        title: "TTFT is the patience killer",
        badge: "TECHNIQUE",
        tl: "TTFT",
        body: [
          "TTFT is prefill time: read the prompt, run attention over all of it, produce token one. It scales with prompt length and queue depth.",
          "Shrink it: shorten the prompt, cache the prefix, pick a faster model, or co-locate so the queue is short. Satisfaction jumps 61% → 74% just from showing progress during the same 620 ms.",
        ],
        changed: ["+ progress indicator during prefill: satisfaction 61% → 74%"],
      },
      {
        title: "Stream everything",
        badge: "TECHNIQUE",
        tl: "Stream",
        body: [
          "Stream token by token over SSE instead of waiting for the full completion. Total time is unchanged; perceived responsiveness transforms because the user starts reading immediately.",
          "Also stream tool-call status: 'searching docs…' beats 2.4 s of nothing. Satisfaction climbs to 79%.",
        ],
        changed: ["+ SSE streaming: satisfaction 74% → 79%"],
      },
      {
        title: "Now the bill: it's mostly output",
        badge: "TECHNIQUE",
        tl: "Cost",
        body: [
          "`cost = input_tokens × input_price + output_tokens × output_price`. Output typically costs 3–4× more per token — and this request outputs 260 tokens vs 2,000 input.",
          "The surprise for most teams: at scale, input tokens dominate the bill, because every call re-pays the same long system prompt.",
        ],
        changed: ["+ cost split: $0.0080 input, $0.0044 output of $0.0124"],
      },
      {
        title: "Prompt caching: pay once, reuse many",
        badge: "TECHNIQUE",
        tl: "Cache",
        body: [
          "Providers offer cached-input pricing: the stable 1,800-token prefix is billed at a fraction after the first call. Same prompt order, same bytes → same cache line.",
          "This one change cut input cost 60% across an app where every call carried the same instructions. Cost drops to $0.0061.",
        ],
        changed: ["+ prefix cache: input $0.0080 → $0.0027, total $0.0061"],
        keyIdea: "Sort your prompt: immutable instructions first, per-request content last. Prompt structure is cost structure.",
      },
      {
        title: "Right-size the model per request",
        badge: "TECHNIQUE",
        tl: "Routing",
        body: [
          "A classifier, a short rewrite and an FAQ lookup don't need the frontier model. Route easy classes to a small model (10–20× cheaper, faster TTFT) and keep the frontier for hard ones.",
          "A small classifier or the model's own 'how hard is this?' estimate can do the routing. Cost drops to $0.0038 with satisfaction rising — small models answer faster.",
        ],
        changed: ["+ router: 62% of traffic → small model, cost $0.0038"],
      },
      {
        title: "Trim tokens you don't need",
        badge: "TECHNIQUE",
        tl: "Trim",
        body: [
          "Audit prompts for dead weight: examples that stopped helping, JSON blobs that could be CSV, tool descriptions nobody reads. Every token is billed forever.",
          "Token trimming is boring and compounding — the rare optimization that pays every single day.",
        ],
        changed: ["+ prompt diet: 2,000 → 1,150 input tokens"],
      },
      {
        title: "Watch the ratio, not the invoice",
        badge: "TECHNIQUE",
        tl: "Monitor",
        body: [
          "Track cost per successful task, not raw spend — spend rises with usage; unit cost is the health metric. Alert when it drifts up >20%.",
          "Pair with latency percentiles per route. One dashboard, two axes: the two things users and finance both feel.",
        ],
        changed: ["+ unit metric: cost per successful task, alerted at +20%"],
      },
      {
        title: "Spend where the user is",
        badge: "RECAP",
        tl: "Recap",
        body: [
          "TTFT 620 → 115 ms, cost $0.0124 → $0.0021, satisfaction 61% → 86% — none of it required a better model. Stream early, cache the prefix, route by difficulty, trim the prompt.",
          "The end-to-end math is the job: every millisecond and every token belongs to someone who can feel it.",
        ],
        keyIdea: "Perceived latency is a UX problem, cost is a systems problem, and both are solved with the same list: stream, cache, route, trim.",
      },
    ],
  },
];
