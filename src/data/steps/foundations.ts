import { Lesson } from "../types";

export const foundations: Lesson[] = [
  {
    id: "how-llm-answers",
    section: "foundations",
    num: "1",
    title: "How an LLM Answers",
    desc: "Follow one prompt through the model, token by token — and see where latency actually comes from.",
    minutes: 10,
    difficulty: "Beginner",
    learn: [
      "What a model actually computes per token",
      "Why text arrives word by word, not all at once",
      "The full path: text → tokens → vectors → logits → text",
      "Where temperature and stop tokens fit in",
      "Why the first token is slower than the rest",
    ],
    metrics: [
      { id: "tokensIn", label: "PROMPT TOKENS", icon: "doc", values: ["-", "6", "6", "6", "6", "6", "6", "8", "8"] },
      { id: "ttft", label: "TTFT", icon: "clock", values: ["-", "-", "480 ms", "510 ms", "520 ms", "530 ms", "540 ms", "545 ms", "545 ms"], tones: [undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined] },
      { id: "tps", label: "TOKENS / S", icon: "bolt", values: ["-", "-", "-", "-", "-", "38", "38", "41", "41"] },
      { id: "out", label: "OUTPUT TOKENS", icon: "spark", values: ["-", "-", "-", "-", "-", "1", "6", "24", "24"] },
    ],
    legend: [
      { label: "prompt", color: "#f43f5e" },
      { label: "compute", color: "#38bdf8" },
      { label: "token out", color: "#10b981" },
    ],
    steps: [
      {
        title: "A one-sentence answer takes a machine the size of a warehouse",
        badge: "PROBLEM",
        tl: "Type prompt",
        body: [
          "You type `Explain RAG in one sentence.` and press Enter. About half a second later, words start streaming back.",
          "Between those two moments, your text is chopped up, turned into numbers, pushed through billions of weights, and rolled back into text one piece at a time. Let's follow it.",
        ],
        keyIdea: "An LLM never sees your text. It sees token IDs — integers — and everything downstream is tensor math on those integers.",
      },
      {
        title: "Split the text into tokens",
        badge: "TECHNIQUE",
        tl: "Tokenize",
        body: [
          "The tokenizer splits the prompt into subword tokens using a learned vocabulary — roughly `Ex` · `_explain` · ` RAG` · ` in` · ` one` · ` sentence`. Each token maps to an integer ID via a fixed lookup table.",
          "Six tokens here. The rule of thumb for English: about 4 characters or ¾ of a word per token.",
        ],
        changed: ["+ Prompt becomes 6 token IDs: [1281, 4412, 9013, 262, 512, 8891]"],
      },
      {
        title: "Turn each ID into a vector",
        badge: "TECHNIQUE",
        tl: "Embed",
        body: [
          "Each ID indexes a row in the embedding matrix and becomes a vector — thousands of numbers describing what the token means.",
          "Position encodings are added on top, so the model can tell `_explain` in position 1 from position 30. Meaning and order now live in one big grid of numbers.",
        ],
        changed: ["+ 6 IDs → 6 embedding vectors, one per position"],
      },
      {
        title: "Push the vectors through the stack",
        badge: "TECHNIQUE",
        tl: "Forward pass",
        body: [
          "The vectors flow through the transformer stack — dozens of layers where `attention` lets every token look at every other token, and MLP blocks transform each position independently.",
          "This is the expensive part. Attention cost grows with the square of sequence length, which is why long prompts hurt latency and memory more than long outputs.",
        ],
        changed: ["+ 32 layers of attention + MLPs run over all 6 positions"],
        watchOut: "A prompt that doubles in length can quadruple the attention work. Cost per token is not linear.",
      },
      {
        title: "Read out the logits",
        badge: "TECHNIQUE",
        tl: "Logits",
        body: [
          "The final position produces a `logit` for every token in the vocabulary — one raw score per possible next token, often 100,000+ of them.",
          "A softmax turns scores into probabilities: `Retrieval` 41%, `RAG` 22%, `It` 11%, and a long tail of unlikely words.",
        ],
        changed: ["+ softmax over the whole vocabulary → next-token probabilities"],
      },
      {
        title: "Pick one token",
        badge: "TECHNIQUE",
        tl: "Sample",
        body: [
          "Sampling picks the next token from that distribution. At `temperature 0` the top token always wins; at higher temperatures the model rolls a weighted dice.",
          "This one roll is why the same prompt can give different answers — and why `seed` and temperature matter when you need reproducibility.",
        ],
        keyIdea: "Temperature 0 makes output near-deterministic; anything higher trades reliability for variety.",
      },
      {
        title: "Append it and go again",
        badge: "TECHNIQUE",
        tl: "Loop",
        body: [
          "The chosen token is appended to the sequence and the whole thing runs again to produce the next token. `Retrieval` → `-Augmented` → ` Generation` → ` is` → …",
          "One token per forward pass is why answers stream word by word. The GPU is not getting faster — it's just being called over and over.",
        ],
        changed: ["+ autoregressive loop: each output token becomes input for the next pass"],
      },
      {
        title: "Stop when the model says so",
        badge: "RESULT",
        tl: "Stop",
        body: [
          "When the model emits an end-of-sequence token — or hits your `max_tokens` or a custom stop string — the loop ends.",
          "Final bill: 6 prompt tokens, 24 output tokens, ~545 ms to first token and 41 tokens/s after. Output tokens usually cost 3–4× more than input ones because every one re-runs the model.",
        ],
        changed: ["+ EOS token emitted — generation stops", "+ 24 output tokens billed at output rates"],
      },
      {
        title: "The whole journey",
        badge: "RECAP",
        tl: "Recap",
        body: [
          "`text → tokens → vectors → layers → logits → sample → append → repeat → stop`. Every LLM call you will ever make is this loop.",
          "Everything later in this course — caching, batching, context management, structured output — is a way of making some stage of this loop cheaper, faster, or more reliable.",
        ],
        keyIdea: "Latency = TTFT (the full forward pass) + tokens × per-token time. Both terms are under your control.",
      },
    ],
  },
  {
    id: "tokens",
    section: "foundations",
    num: "2",
    title: "Tokens & Tokenization",
    desc: "The invisible currency of LLMs — what counts, what it costs, and where budgets break.",
    minutes: 9,
    difficulty: "Beginner",
    learn: [
      "How subword tokenization actually splits text",
      "Why 1,000 tokens ≈ 750 words of English",
      "Where tokenization taxes you: non-English, numbers, code",
      "How to estimate a prompt budget before it fails",
      "Why token counts differ between models",
    ],
    metrics: [
      { id: "chars", label: "CHARACTERS", icon: "doc", values: ["13", "13", "13", "13", "13", "13", "34", "34", "34"] },
      { id: "tok", label: "TOKENS", icon: "chip", values: ["-", "13", "4", "4", "4", "9", "12", "12", "12"] },
      { id: "vocab", label: "VOCAB USED", icon: "target", values: ["-", "10k+", "50k", "50k", "100k", "100k", "100k", "100k", "100k"] },
      { id: "cost", label: "RELATIVE COST", icon: "coins", values: ["1×", "2.6×", "1×", "1×", "1×", "2.3×", "3×", "3×", "3×"] },
    ],
    legend: [
      { label: "word tokens", color: "#10b981" },
      { label: "subword tokens", color: "#38bdf8" },
      { label: "byte fallback", color: "#f43f5e" },
    ],
    steps: [
      {
        title: "Billing, limits and memory all count the same invisible unit",
        badge: "PROBLEM",
        tl: "Why tokens",
        body: [
          "Your prompt is 13 characters — `hello, world!`. But the meter that matters isn't characters. Every API bills in tokens, every context limit is in tokens, and GPU memory scales with tokens.",
          "Guess tokens wrong and you overpay, get truncated mid-sentence, or blow a context limit at the worst time.",
        ],
        keyIdea: "Tokens are the exchange rate between your text and the model's compute. Everything in the bill is denominated in them.",
      },
      {
        title: "Per-character is the naive first guess",
        badge: "TECHNIQUE",
        tl: "Chars",
        body: [
          "Splitting into characters gives 13 tokens for `hello, world!` — easy, but wasteful. Common strings like `the` or `ing` would each burn three positions of compute for one concept.",
          "Character-level sequences are also much longer, so every forward pass gets slower and more expensive.",
        ],
        changed: ["- character split: 13 tokens — too granular, too long"],
      },
      {
        title: "Subwords are the sweet spot",
        badge: "TECHNIQUE",
        tl: "Subwords",
        body: [
          "Real tokenizers (like Byte Pair Encoding) learned their splits from data: `hello` · `,` · ` world` · `!` — four tokens. Frequent words stay whole; rare words break into reusable pieces.",
          "For `unbelievable` that might be `un` · `believ` · `able`. The pieces are the atoms every model reads and writes.",
        ],
        changed: ["+ BPE split: 4 tokens for the same 13 characters"],
      },
      {
        title: "The vocabulary is fixed at training time",
        badge: "TECHNIQUE",
        tl: "Vocab",
        body: [
          "The tokenizer ships with a fixed vocabulary — typically 50k–200k entries, each with its own embedding row. That table is frozen: the model can never learn a token it doesn't have.",
          "This is why a model can't count the letters in `strawberry`: it doesn't see letters, it sees token IDs like `2361`.",
        ],
        watchOut: "You cannot add tokens to a trained model without surgery. The vocabulary is baked in.",
      },
      {
        title: "Roughly 4 characters or ¾ of a word",
        badge: "TECHNIQUE",
        tl: "Rule of thumb",
        body: [
          "For English, estimate `1 token ≈ 4 chars ≈ 0.75 words`. So 1,000 tokens ≈ 750 words ≈ 3 pages. A 4,000-token context holds this whole lesson plus its source code.",
          "That estimate is good enough for budgeting — until your text stops being typical English.",
        ],
        keyIdea: "1 token ≈ 4 characters ≈ ¾ of an English word. Use it for estimates, then measure with the real tokenizer.",
      },
      {
        title: "Other languages pay a token tax",
        badge: "TECHNIQUE",
        tl: "Language tax",
        body: [
          "The same sentence in Hindi, Japanese or Thai can take 2–3× the tokens, because the vocabulary is mostly English and rare scripts fall back to longer subword pieces — or raw bytes.",
          "Same meaning, same answer quality ceiling — but 2–3× the cost, latency and memory. Budget accordingly if you serve multilingual users.",
        ],
        changed: ["+ non-English text: 9 tokens vs 4 in English for equivalent content"],
      },
      {
        title: "Numbers and code are expensive too",
        badge: "TECHNIQUE",
        tl: "Code & numbers",
        body: [
          "Digits often split one per token or in odd chunks — `1234567` can cost 5–7 tokens. JSON, YAML and heavily indented code add whitespace and punctuation tokens that carry little meaning.",
          "A big JSON payload can easily cost 2× the same data in compact CSV. Format is a cost decision, not just a style one.",
        ],
        watchOut: "A 40k-token JSON blob inside a prompt can cost more than the model call itself. Compact or paginate before you paste.",
      },
      {
        title: "Budget before you send",
        badge: "TECHNIQUE",
        tl: "Budget",
        body: [
          "Estimate with `chars ÷ 4`, verify with the model's tokenizer endpoint or library, and keep a safety margin of 10–20% — tokenizers disagree between models.",
          "Set `max_tokens` explicitly on every call. It caps runaway outputs and makes cost per request predictable.",
        ],
        changed: ["+ budget: estimate ÷4, verify with real tokenizer, cap with max_tokens"],
      },
      {
        title: "Tokens rule everything",
        badge: "RECAP",
        tl: "Recap",
        body: [
          "Subword tokens are the unit of cost, memory and limits. English rides at ~4 chars/token; other languages, numbers and code pay more.",
          "From here on, every diagram in this course counts in tokens — context windows, caches, bills, all of them.",
        ],
        keyIdea: "Measure with the real tokenizer, budget with ÷4, and always set max_tokens.",
      },
    ],
  },
  {
    id: "context-window",
    section: "foundations",
    num: "3",
    title: "Context Windows",
    desc: "The model's entire working memory — how it fills, what overflows, and where attention gets lost.",
    minutes: 10,
    difficulty: "Beginner",
    learn: [
      "What fits inside a context window and what doesn't",
      "Why the window fills faster than you expect",
      "Truncation vs summarization as overflow strategies",
      "The 'lost in the middle' attention pattern",
      "How to spend your window budget deliberately",
    ],
    metrics: [
      { id: "used", label: "CONTEXT USED", icon: "doc", values: ["0%", "12%", "31%", "58%", "100%", "64%", "47%", "47%", "47%"] },
      { id: "limit", label: "LIMIT", icon: "chip", values: ["8,192", "8,192", "8,192", "8,192", "8,192", "8,192", "8,192", "8,192", "8,192"] },
      { id: "recall", label: "MIDDLE RECALL", icon: "target", values: ["-", "94%", "93%", "88%", "61%", "78%", "88%", "88%", "88%"], tones: ["neutral", "good", "good", "good", "bad", "warn", "good", "good", "good"] },
      { id: "cost", label: "INPUT COST", icon: "coins", values: ["$0.00", "$0.00", "$0.01", "$0.02", "$0.04", "$0.03", "$0.02", "$0.02", "$0.02"] },
    ],
    legend: [
      { label: "system", color: "#a78bfa" },
      { label: "history", color: "#38bdf8" },
      { label: "retrieved docs", color: "#fbbf24" },
      { label: "question", color: "#10b981" },
    ],
    steps: [
      {
        title: "Every call starts with an empty window",
        badge: "PROBLEM",
        tl: "The window",
        body: [
          "The context window is the model's whole working memory for one call — here, `8,192 tokens`. System prompt, conversation history, retrieved documents and the user's question all live in this one box.",
          "Nothing outside the box exists for the model. No memory of yesterday's chat, no files it hasn't been given. The window is the world.",
        ],
        keyIdea: "The context window is not a database. It is scratch memory that starts from zero on every single call.",
      },
      {
        title: "The system prompt claims a fixed slice",
        badge: "TECHNIQUE",
        tl: "System prompt",
        body: [
          "First in: the system prompt — persona, rules, output format. Say ~1,000 tokens, and it's re-sent on every call of the conversation.",
          "Keep it tight. A bloated system prompt is a tax on every request you will ever make in this thread.",
        ],
        changed: ["+ system prompt: 1,000 tokens (12% of window)"],
      },
      {
        title: "History compounds both ways",
        badge: "TECHNIQUE",
        tl: "History",
        body: [
          "Each turn appends the user message and the model's reply — and because the model is stateless, every new call re-sends the entire history from the top.",
          "10 turns at ~2,000 tokens each and you're spending 1,600 tokens of compute per turn on old context. Long conversations get slower and pricier on their own.",
        ],
        changed: ["+ 6 turns of history: 2,500 tokens (31%)"],
      },
      {
        title: "Retrieved documents eat the rest",
        badge: "TECHNIQUE",
        tl: "RAG docs",
        body: [
          "Now RAG: 5 retrieved document chunks at ~600 tokens each — 3,000 more tokens. Together with history and system prompt you're at 58% and climbing.",
          "This is the normal way windows fill: useful stuff first, until 'useful' becomes 'everything we might need'.",
        ],
        changed: ["+ 5 document chunks: 3,000 tokens (58% total)"],
      },
      {
        title: "The window hits its ceiling",
        badge: "PROBLEM",
        tl: "Overflow",
        body: [
          "At 92% the next turn cannot fit. What happens depends on the API: some reject the call, some silently truncate the middle of your prompt.",
          "Either way the failure is quiet and expensive — a truncated middle looks like sudden amnesia, not an error.",
        ],
        watchOut: "Hitting the limit is rarely a clean error. Silent truncation drops content and the model just pretends it never saw it.",
      },
      {
        title: "Truncation: drop the old, keep the fresh",
        badge: "TECHNIQUE",
        tl: "Truncate",
        body: [
          "The blunt fix: keep the system prompt and the newest turns, drop the oldest. Conversation feels recent, but referenced decisions from turn 2 are gone.",
          "Cheap and instant — good for support bots, dangerous when earlier context carries decisions you still need.",
        ],
        changed: ["- dropped oldest 3 turns: window back to 64%"],
      },
      {
        title: "Summarization: compress instead of delete",
        badge: "TECHNIQUE",
        tl: "Summarize",
        body: [
          "The smarter fix: roll old turns into a short summary — 'User wants streaming; chose SSE; rejects API keys in URLs' — a few hundred tokens standing in for thousands.",
          "You keep decisions and lose detail. For most agents that trade is exactly right.",
        ],
        changed: ["+ old turns compressed to a 400-token summary (47% total)"],
        keyIdea: "Summarize to keep decisions, truncate when only recency matters. Most production agents do both.",
      },
      {
        title: "Attention is weakest in the middle",
        badge: "TECHNIQUE",
        tl: "Lost middle",
        body: [
          "Even when it fits, placement matters. Models recall best from the start and end of the context and measurably worse from the middle — the `lost in the middle` pattern.",
          "So stage your prompt: rules and question at the edges, bulk reference material in the middle. Recall of middle-stuffed facts recovers from 61% to 88% here.",
        ],
        changed: ["+ key facts moved to edges → middle recall 61% → 88%"],
      },
      {
        title: "The window is a budget, not a bin",
        badge: "RECAP",
        tl: "Recap",
        body: [
          "System prompt, history, documents and question compete for the same 8,192 tokens. Treat the window like a budget you allocate, not a bag you stuff.",
          "Next time someone says 'just paste it all in', you'll know what it costs: quadratic attention, weak middle recall, and a bill that grows every turn.",
        ],
        keyIdea: "Plan the window in slices: fixed rules, compressed history, only the docs this turn actually needs.",
      },
    ],
  },
];
