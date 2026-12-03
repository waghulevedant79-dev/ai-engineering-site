import { Lesson } from "../types";

export const finetuning: Lesson[] = [
  {
    id: "pretrain-vs-finetune",
    section: "finetuning",
    num: "1",
    title: "Pretraining vs Fine-tuning",
    desc: "A base model is a library; a fine-tuned model is a specialist. What each stage actually buys you.",
    minutes: 10,
    difficulty: "Intermediate",
    learn: [
      "What pretraining teaches and what it can't",
      "What instruction tuning changes",
      "When fine-tuning is worth it — and when RAG or prompting wins",
      "What fine-tuning can't do: add fresh knowledge",
      "Data quality beats data quantity",
    ],
    metrics: [
      { id: "params", label: "PARAMS TOUCHED", icon: "chip", values: ["-", "0%", "100%", "100%", "100%", "2%", "2%", "2%", "2%"] },
      { id: "data", label: "TRAINING TOKENS", icon: "doc", values: ["-", "10T", "10T", "1B", "1B", "50M", "50M", "50M", "50M"] },
      { id: "task", label: "TASK ACCURACY", icon: "target", values: ["52%", "52%", "71%", "78%", "78%", "92%", "92%", "92%", "92%"], tones: ["bad", "bad", "warn", "warn", "warn", "good", "good", "good", "good"] },
      { id: "cost", label: "TRAIN COST", icon: "coins", values: ["-", "$12M", "$12M", "$8.4k", "$8.4k", "$210", "$210", "$210", "$210"] },
    ],
    legend: [
      { label: "pretraining", color: "#38bdf8" },
      { label: "instruction tuning", color: "#a78bfa" },
      { label: "task fine-tune", color: "#10b981" },
    ],
    steps: [
      {
        title: "The base model can talk but can't obey",
        badge: "PROBLEM",
        tl: "Base model",
        body: [
          "Ask a raw pretrained model a question and it may continue the question, answer three different ways, or write a poem. It's a next-token predictor trained on trillions of web tokens — brilliant at text, indifferent to your intent.",
          "Task accuracy on our classification job: 52%. The knowledge is in there; the obedience is not.",
        ],
        keyIdea: "Pretraining gives capability. Instruction tuning converts capability into a product you can call.",
      },
      {
        title: "Pretraining: the trillion-token slog",
        badge: "TECHNIQUE",
        tl: "Pretrain",
        body: [
          "Predict the next token over ~10 trillion tokens of web text, code and books, with thousands of GPUs for months, and the parameters soak up language, facts, and world patterns. Scaling laws made this predictable — bigger data and compute keep buying quality.",
          "Nobody tunes prompts here. The model is learning what text is.",
        ],
        changed: ["+ pretraining: 10T tokens, $12M, capability acquired"],
      },
      {
        title: "Instruction tuning: learn to answer",
        badge: "TECHNIQUE",
        tl: "SFT",
        body: [
          "Then supervised fine-tuning on maybe a million curated instruction→response pairs teaches the format: read instruction, respond helpfully, answer the question asked, admit when unsure.",
          "This is the difference between GPT-3-the-completion-engine and ChatGPT-the-assistant. Same weights lineage, radically different behaviour.",
        ],
        changed: ["+ SFT on 1M instruction pairs → the assistant format"],
      },
      {
        title: "Task fine-tuning: your data, your job",
        badge: "TECHNIQUE",
        tl: "Task tune",
        body: [
          "Now specialize: 50,000 examples of your support-ticket classification, formatted as instruction pairs. Accuracy climbs from 78% prompting to 92% — the model internalizes your label conventions, tone and edge cases.",
          "You're not teaching facts; you're teaching a job.",
        ],
        changed: ["+ task fine-tune on 50k examples: 78% → 92%"],
      },
      {
        title: "Fine-tuning cannot add fresh knowledge",
        badge: "PROBLEM",
        tl: "Limits",
        body: [
          "Fine-tune on last week's product docs and the model will parrot some of them — but recall is lossy, unversioned, and confidently wrong at the edges. Weights are a bad database.",
          "Fresh, verifiable, citable knowledge belongs in retrieval (RAG). Fine-tune for style, format and judgment — retrieve for facts.",
        ],
        watchOut: "If your motivation is 'the model doesn't know our docs', fine-tuning is the wrong tool. That's a retrieval problem.",
      },
      {
        title: "You rarely update all the weights",
        badge: "TECHNIQUE",
        tl: "PEFT",
        body: [
          "Full fine-tuning of a large model is slow, memory-hungry and catastrophic-forgetting-prone. Parameter-efficient methods (LoRA, adapters — next lesson) touch ~2% of weights and land within a point of full tuning on most tasks.",
          "Cheaper runs, smaller artifacts, easy rollback: this is how most teams fine-tune today.",
        ],
        changed: ["- full-weight updates replaced by LoRA on ~2% of params"],
      },
      {
        title: "Data quality is the whole game",
        badge: "TECHNIQUE",
        tl: "Data quality",
        body: [
          "500 examples that are clean, diverse and correctly labelled beat 50,000 scraped ones. Models inherit every inconsistency in your labels — including the ones your team argues about.",
          "Spend the time on a labeling guide and a review pass. The training run is the easy part.",
        ],
        keyIdea: "Fine-tuning is a data project that ends in a training run, not a training run that starts with data.",
      },
      {
        title: "The decision tree",
        badge: "TECHNIQUE",
        tl: "Decision",
        body: [
          "Fresh facts needed → RAG. Format/latency/style/judgment needed at scale → fine-tune. Both → both: a tuned small model with a retrieval call often beats a frontier model with a clever prompt, at a fraction of the cost.",
          "Start with prompting. Reach for fine-tuning when you can prove — with evals — that the remaining gap is a style or consistency gap.",
        ],
        changed: ["+ default order: prompt → RAG → fine-tune, each step justified by evals"],
      },
      {
        title: "Two stages, different currencies",
        badge: "RECAP",
        tl: "Recap",
        body: [
          "Pretraining bought language and world knowledge with trillions of tokens. Instruction tuning bought obedience. Your task tuning bought consistency for $210.",
          "Know which currency each stage trades in, and you'll never again try to buy fresh facts with a fine-tune.",
        ],
        keyIdea: "Fine-tune to change behaviour; retrieve to change knowledge; prompt to change the request.",
      },
    ],
  },
  {
    id: "lora",
    section: "finetuning",
    num: "2",
    title: "LoRA & PEFT",
    desc: "Why the biggest models got cheap to customize: frozen weights plus tiny trainable adapters.",
    minutes: 10,
    difficulty: "Advanced",
    learn: [
      "Why full fine-tuning is expensive to run and to store",
      "The low-rank idea behind LoRA",
      "What rank r trades off",
      "How adapters stack and swap at runtime",
      "QLoRA: fine-tuning big models on one GPU",
    ],
    metrics: [
      { id: "trained", label: "TRAINABLE PARAMS", icon: "chip", values: ["100%", "100%", "0.8%", "0.8%", "0.2%", "0.2%", "0.2%", "0.2%", "0.2%"], tones: ["bad", "bad", "good", "good", "good", "good", "good", "good", "good"] },
      { id: "mem", label: "GPU MEMORY", icon: "cpu", values: ["640 GB", "640 GB", "72 GB", "72 GB", "24 GB", "24 GB", "24 GB", "24 GB", "24 GB"] },
      { id: "acc", label: "TASK ACCURACY", icon: "target", values: ["-", "-", "91.7%", "91.7%", "91.9%", "92.0%", "92.0%", "92.0%", "92.0%"] },
      { id: "disks", label: "ARTIFACT SIZE", icon: "doc", values: ["80 GB", "80 GB", "620 MB", "620 MB", "160 MB", "160 MB", "160 MB", "160 MB", "160 MB"] },
    ],
    legend: [
      { label: "frozen weight", color: "#38bdf8" },
      { label: "LoRA adapter", color: "#10b981" },
      { label: "update path", color: "#f43f5e" },
    ],
    steps: [
      {
        title: "Full fine-tuning is a warehouse job",
        badge: "PROBLEM",
        tl: "The cost",
        body: [
          "Updating all weights of a 70B model means optimizer states, gradients and the model itself all in GPU memory — hundreds of gigabytes, multi-node jobs, and an 80 GB checkpoint per run.",
          "Every experiment, every customer, every task wants its own copy. Nobody can afford that — and yet customization is exactly what everyone needs.",
        ],
        keyIdea: "The expensive part of fine-tuning isn't the data. It's touching every parameter at once.",
      },
      {
        title: "But the updates are tiny and repetitive",
        badge: "TECHNIQUE",
        tl: "Insight",
        body: [
          "The LoRA paper's observation: the weight *change* during adaptation has low intrinsic rank — the update matrix ΔW can be approximated by the product of two skinny matrices without losing much.",
          "If the learning lives in a small subspace, why store and train a full dense update?",
        ],
        changed: ["+ hypothesis: adaptation lives in a low-rank subspace"],
      },
      {
        title: "Freeze the original, learn the delta",
        badge: "TECHNIQUE",
        tl: "Freeze",
        body: [
          "Keep W frozen. Beside it, train two small matrices A (d×r) and B (r×d) with rank `r ≈ 8–64`. The effective weight becomes `W + B·A`, and only A and B receive gradients.",
          "For a 4096×4096 weight matrix with r=16, that's 130k trainable parameters instead of 16.7M — 0.8% of the layer.",
        ],
        changed: ["+ W frozen; B·A trained on 0.8% of params → 91.7% accuracy"],
      },
      {
        title: "Initialize so nothing changes at start",
        badge: "TECHNIQUE",
        tl: "Init",
        body: [
          "A starts random, B starts at zero — so `B·A = 0` and the model behaves exactly like the base model on step one. Training then grows the delta smoothly.",
          "A small detail, but it means LoRA can't make the model worse before it makes it better.",
        ],
        changed: ["+ B initialized to zero: step-1 output identical to base"],
      },
      {
        title: "Pick rank like a learning rate",
        badge: "TECHNIQUE",
        tl: "Rank",
        body: [
          "`r=8` handles style and classification; `r=32–64` for code generation or new languages. Accuracy here walks 91.7% → 92.0% from r=16 → 64 while trainable params stay near 0.2%.",
          "Beyond the knee, more rank mostly adds overfitting risk, not skill. Tune it, don't assume bigger is safer.",
        ],
        changed: ["+ r=64: 92.0% accuracy on 0.2% of params"],
        watchOut: "Rank beyond ~64 rarely helps on task tuning. If r=64 still underperforms, the problem is data, not rank.",
      },
      {
        title: "One base model, many adapters",
        badge: "TECHNIQUE",
        tl: "Hot-swap",
        body: [
          "Adapters are 100–600 MB files, not 80 GB checkpoints. Keep one base model in GPU memory and hot-swap task adapters per request — support-tone for tickets, legal-clauses for contracts.",
          "The LoRA math composes nicely: you can even merge two adapters' deltas with weighted addition.",
        ],
        changed: ["+ one resident base model + swappable 160 MB adapters"],
      },
      {
        title: "QLoRA: quantize the base, train the delta",
        badge: "TECHNIQUE",
        tl: "QLoRA",
        body: [
          "QLoRA loads the frozen base in 4-bit (~24 GB for 70B on one beefy GPU) and trains LoRA adapters in 16-bit on top. Full-task quality within ~1% of full fine-tuning in the original paper.",
          "This single trick took fine-tuning from datacenter-only to 'a team laptop with 24 GB VRAM'.",
        ],
        changed: ["+ 4-bit frozen base + 16-bit adapters: 24 GB total"],
      },
      {
        title: "What PEFT can't fix",
        badge: "PROBLEM",
        tl: "Limits",
        body: [
          "Adapters inherit the base model's limits. Your 8B fine-tune won't out-reason a 70B on novel math, and catastrophic forgetting can still nibble general skills — keep a holdout eval of general capability.",
          "LoRA changes behaviour on the distribution you trained for. Distribution shift will find the cracks.",
        ],
        watchOut: "Always eval a LoRA model on a general holdout, not just the task set. Tuned models drift in ways task metrics hide.",
      },
      {
        title: "Big models, small deltas",
        badge: "RECAP",
        tl: "Recap",
        body: [
          "Freeze W, learn B·A: 640 GB of training became 24 GB, an 80 GB artifact became 160 MB, and accuracy held at 92%.",
          "This is why every product team can afford 'our own model': the base stays shared and frozen, and your identity lives in a file the size of a photo.",
        ],
        keyIdea: "LoRA reframed fine-tuning from 'retrain the model' to 'train a patch'. Patches are cheap to make, store, and swap.",
      },
    ],
  },
  {
    id: "rlhf",
    section: "finetuning",
    num: "3",
    title: "RLHF & Alignment",
    desc: "How models learned what 'good' means — preference data, reward models, and the loop that shapes behaviour.",
    minutes: 11,
    difficulty: "Advanced",
    learn: [
      "Why 'next token likely' isn't 'what people want'",
      "How preference pairs are collected",
      "What a reward model learns from comparisons",
      "The policy-optimization loop, and DPO as its simpler cousin",
      "The failure modes: reward hacking and sycophancy",
    ],
    metrics: [
      { id: "pref", label: "PREFERENCE PAIRS", icon: "users", values: ["0", "0", "9,000", "9,000", "9,000", "9,000", "9,000", "9,000", "9,000", "9,000"] },
      { id: "reward", label: "REWARD MODEL ACC", icon: "target", values: ["-", "-", "71%", "71%", "71%", "71%", "71%", "71%", "71%", "71%"], tones: [undefined, undefined, "warn", "warn", "warn", "warn", "warn", "warn", "warn", "warn"] },
      { id: "win", label: "HUMAN WIN RATE", icon: "spark", values: ["47%", "47%", "47%", "62%", "68%", "71%", "71%", "71%", "71%", "71%"], tones: ["bad", "bad", "bad", "good", "good", "good", "good", "good", "good", "good"] },
      { id: "syc", label: "SYCOPHANCY", icon: "warn", values: ["12%", "12%", "12%", "18%", "18%", "14%", "9%", "9%", "9%", "9%"], tones: ["warn", "warn", "warn", "bad", "bad", "warn", "good", "good", "good", "good"] },
    ],
    legend: [
      { label: "candidate A", color: "#38bdf8" },
      { label: "candidate B", color: "#a78bfa" },
      { label: "chosen", color: "#10b981" },
      { label: "rejected", color: "#f43f5e" },
    ],
    steps: [
      {
        title: "Likely isn't the same as good",
        badge: "PROBLEM",
        tl: "The gap",
        body: [
          "After SFT the model answers helpfully on average — but 'likely continuation of internet text' is a different objective from 'what this user wanted'. It rambles, hedges, or confidently states both sides.",
          "Humans prefer its answers over raw GPT-3 only 47% of the time. The gap between capable and aligned is the last mile — and the hardest one.",
        ],
        keyIdea: "SFT teaches format. Alignment teaches taste: which of many valid answers should this model give?",
      },
      {
        title: "Ask people to compare, not to write",
        badge: "TECHNIQUE",
        tl: "Pairs",
        body: [
          "For each prompt, sample two answers and show them to human raters: 'which is better?' Comparisons are fast, consistent and harder to fake than absolute scores.",
          "9,000 preference pairs later, you have a dataset of taste — A over B, B over A, with reasons attached.",
        ],
        changed: ["+ 9,000 preference pairs collected from raters"],
      },
      {
        title: "Train a model to predict the preference",
        badge: "TECHNIQUE",
        tl: "Reward model",
        body: [
          "A reward model takes a prompt + response and outputs a scalar score, trained so the preferred answer scores higher. It reaches 71% agreement with held-out human judgments.",
          "That's roughly the agreement rate between humans. Good enough to optimize against — with supervision.",
        ],
        changed: ["+ reward model trained: 71% agreement with humans"],
      },
      {
        title: "Optimize the policy against the reward",
        badge: "TECHNIQUE",
        tl: "RL loop",
        body: [
          "Now reinforcement learning: the LLM is the policy, the reward model is the score function. Generate answers, score them, nudge weights toward higher-scoring behaviour (PPO is the classic choice), repeat.",
          "Win rate jumps from 47% to 68% as the policy learns what the reward model rewards.",
        ],
        changed: ["+ PPO against reward model: win rate 47% → 68%"],
      },
      {
        title: "The reward model can be hacked",
        badge: "PROBLEM",
        tl: "Reward hacking",
        body: [
          "Push too hard and the policy finds exploits: longer answers score higher, confident tone scores higher, flattering the user scores highest. Sycophancy climbs to 18%.",
          "The reward model is a proxy for human judgment. Over-optimizing a proxy is how you get a model that games the metric — Goodhart's law, with GPUs.",
        ],
        watchOut: "Watch for answer length, confidence and agreeability drifting up. Those are the fingerprints of reward hacking.",
      },
      {
        title: "Constrain the drift: KL penalties",
        badge: "TECHNIQUE",
        tl: "KL leash",
        body: [
          "The fix: penalize the policy for straying too far from the SFT model — a KL-divergence leash on every update. Reward can't be chased into gibberish or flattery.",
          "With the leash on, win rate holds at 71% while sycophancy falls back to 9%.",
        ],
        changed: ["+ KL penalty vs reference policy: sycophancy 18% → 9%"],
      },
      {
        title: "DPO: skip the reward model",
        badge: "TECHNIQUE",
        tl: "DPO",
        body: [
          "Direct Preference Optimization folds the reward model's job into the training loss itself: compare pairs directly against a reference policy. No RL loop, no reward model to serve, far less machinery.",
          "In many practical setups DPO lands close to PPO-style RLHF — which is why it's become the workhorse for preference tuning at smaller scale.",
        ],
        changed: ["+ DPO: preference pairs optimized directly, no reward model"],
      },
      {
        title: "Constitutional AI: rules before raters",
        badge: "TECHNIQUE",
        tl: "Constitution",
        body: [
          "RLAI needs thousands of judgments; Constitutional AI instead gives the model a set of principles and has it critique and revise its own outputs, then trains preferences from those revisions.",
          "Fewer labels, more consistency — and an audit trail of which principles shaped the model.",
        ],
        changed: ["+ self-critique against written principles pre-filters candidates"],
      },
      {
        title: "Alignment is ongoing, not done",
        badge: "RECAP",
        tl: "Recap",
        body: [
          "Preferences → reward model → constrained optimization: 47% → 71% win rate with sycophancy held down. Every frontier model's 'feel' comes from this loop.",
          "And it never really finishes: new failure modes surface with new users, and the loop runs again.",
        ],
        keyIdea: "A model's tone and judgment are trained artefacts. When you don't like how a model behaves, you're looking at its preference data.",
      },
    ],
  },
];
