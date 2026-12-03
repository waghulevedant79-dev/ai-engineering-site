import { Lesson } from "../types";

export const systems: Lesson[] = [
  {
    id: "design-chatbot",
    section: "systems",
    num: "1",
    title: "Design a Chatbot",
    desc: "From 'just call the API' to a production assistant — the architecture, assembled one honest decision at a time.",
    minutes: 12,
    difficulty: "Intermediate",
    learn: [
      "The v1 architecture and why it isn't enough",
      "Where conversation state has to live",
      "Streaming path, end to end",
      "Grounding, guardrails and the honest refusal",
      "What to measure on day one",
    ],
    metrics: [
      { id: "users", label: "CONCURRENT USERS", icon: "users", values: ["-", "-", "1", "500", "500", "500", "500", "500", "500", "500", "500"] },
      { id: "p50", label: "P50 RESPONSE", icon: "clock", values: ["-", "-", "6.2 s", "6.2 s", "2.1 s", "2.1 s", "2.1 s", "2.1 s", "2.2 s", "2.2 s"] },
      { id: "ground", label: "ANSWERS GROUNDED", icon: "target", values: ["0%", "0%", "0%", "0%", "0%", "88%", "88%", "88%", "88%", "88%"], tones: ["bad", "bad", "bad", "bad", "bad", "good", "good", "good", "good", "good"] },
      { id: "cost", label: "COST / ANSWER", icon: "coins", values: ["-", "-", "$0.012", "$0.012", "$0.012", "$0.012", "$0.012", "$0.004", "$0.004", "$0.004"] },
    ],
    legend: [
      { label: "user path", color: "#f43f5e" },
      { label: "model path", color: "#38bdf8" },
      { label: "data path", color: "#a78bfa" },
      { label: "policy", color: "#10b981" },
    ],
    steps: [
      {
        title: "The requirements, stated plainly",
        badge: "PROBLEM",
        tl: "Requirements",
        body: [
          "A support assistant for 500 concurrent users. It must answer from company docs, never invent policies, remember the conversation, and reply fast enough to feel alive.",
          "Four requirements, four subsystems. Let's build up to them one decision at a time — starting with the version everyone ships first.",
        ],
        keyIdea: "A chatbot is three systems wearing one UI: a conversation store, a generation pipeline, and a policy layer.",
      },
      {
        title: "V1: one stateless API call",
        badge: "TECHNIQUE",
        tl: "V1",
        body: [
          "The honest v1: browser → your backend → model API → back. One call, no state, no memory — every request re-sends whatever history the client holds.",
          "It works for a demo and breaks at requirement three (memory) the moment a user opens a second tab. Ship it, learn from it, then grow.",
        ],
        changed: ["+ v1: client-held history, direct API call, 6.2 s round trip"],
      },
      {
        title: "Move state server-side",
        badge: "TECHNIQUE",
        tl: "Sessions",
        body: [
          "Store conversations in your database keyed by session; the client holds only a session ID. Now tabs sync, history survives reloads, and you can audit every exchange.",
          "This also makes rate limiting and abuse controls possible — you can't throttle what you can't see.",
        ],
        changed: ["+ server-side sessions in Postgres; client holds session ID only"],
      },
      {
        title: "Stream from the model to the browser",
        badge: "TECHNIQUE",
        tl: "Streaming",
        body: [
          "Open an SSE channel: model tokens flow to your backend, which forwards them to the browser as they arrive. First word at ~400 ms instead of the full 6.2 s.",
          "The connection stays open until the stream closes; p50 perceived response drops from 6.2 s to 2.1 s.",
        ],
        changed: ["+ SSE end to end: perceived p50 6.2 s → 2.1 s"],
      },
      {
        title: "Cache the conversation prefix",
        badge: "TECHNIQUE",
        tl: "Prefix cache",
        body: [
          "Each turn re-sends system prompt + history. With prefix caching, the stable head is reused and you pay full price only for the new tail.",
          "Order the prompt deliberately: instructions first, retrieved docs, then history — the parts that change least go first.",
        ],
        changed: ["+ prefix caching on conversation head: input cost -55%"],
      },
      {
        title: "Ground it in your docs (RAG)",
        badge: "TECHNIQUE",
        tl: "Grounding",
        body: [
          "Add the retrieval half: embed the question, hybrid-search the docs, rerank, and place the top 5 chunks in the prompt with numbered citations.",
          "Grounded answers jump from 0% to 88% — and the 12% that miss get an honest 'not in our docs' instead of an invented policy.",
        ],
        changed: ["+ RAG: embed → hybrid search → rerank → 5 cited chunks"],
      },
      {
        title: "Add the policy layer",
        badge: "TECHNIQUE",
        tl: "Guardrails",
        body: [
          "Before generation: input screen (prompt-injection patterns, PII handling). Before display: output checks — citations present, no prohibited content, schema intact where structured.",
          "Guardrails are code, not prompts. A rule you can check deterministically must never depend on the model's cooperation.",
        ],
        changed: ["+ input screen + output validators around generation"],
      },
      {
        title: "Route by difficulty",
        badge: "TECHNIQUE",
        tl: "Routing",
        body: [
          "Most support turns are 'where is my order' — a small model handles them at a fifth of the cost with faster TTFT. Classify intent, route easy classes small, keep the frontier model for the rest.",
          "Same architecture, better economics: cost per answer drops from $0.012 to $0.004.",
        ],
        changed: ["+ intent router: 68% of turns → small model"],
      },
      {
        title: "Handle the failure paths",
        badge: "PROBLEM",
        tl: "Failures",
        body: [
          "Model API down → circuit breaker, cached FAQ fallback, honest error. Retrieval empty → 'I don't find this in our docs' + human handoff. User angry → escalate to a person, log the trace.",
          "Every failure path should end at either a graceful message or a human — never at a confident wrong answer.",
        ],
        watchOut: "Design the degradation ladder before launch: retry → fallback model → cached answers → human handoff.",
      },
      {
        title: "The full picture",
        badge: "TECHNIQUE",
        tl: "Architecture",
        body: [
          "Client → session store → guardrails → router → [RAG → generation] → validators → SSE stream. Underneath: prefix cache, evals, traces, cost dashboards.",
          "Nothing exotic — every piece is a lesson from this course, wired together and observed.",
        ],
        changed: ["+ assembled: sessions, RAG, routing, guards, evals, traces"],
      },
      {
        title: "Measure it like a product",
        badge: "RESULT",
        tl: "Metrics",
        body: [
          "Day one dashboards: containment rate (solved without human), grounded-answer rate, p50/p95 perceived latency, cost per answer, thumb-down rate with trace links.",
          "Numbers you can act on. The chatbot now has an improvement loop instead of opinions.",
        ],
        changed: ["+ dashboards: containment, grounded rate, p50/p95, unit cost"],
      },
      {
        title: "From demo to product",
        badge: "RECAP",
        tl: "Recap",
        body: [
          "Stateless call → sessions → streaming → caching → grounding → guardrails → routing → failure design → measurement. Perceived p50 6.2 s → 2.2 s, cost $0.012 → $0.004, grounded 0% → 88%.",
          "The model was the easy part. The product is everything you wrapped around it.",
        ],
        keyIdea: "Ship the smallest honest version, then let requirements pull each subsystem in. Architecture is the order you add things, not the things.",
      },
    ],
  },
  {
    id: "design-rag",
    section: "systems",
    num: "2",
    title: "Design a RAG Assistant",
    desc: "A knowledge assistant over 40,000 documents — ingestion, freshness, permissions, and the query path that respects all three.",
    minutes: 13,
    difficulty: "Advanced",
    learn: [
      "The ingestion pipeline and its failure modes",
      "Incremental sync vs nightly rebuilds",
      "Permission inheritance at retrieval time",
      "Query planning for hard questions",
      "Answer synthesis with conflict handling",
    ],
    metrics: [
      { id: "docs", label: "DOCS", icon: "doc", values: ["-", "-", "40,000", "40,000", "40,000", "40,000", "40,000", "40,000", "40,000", "40,000", "40,000", "40,000"] },
      { id: "fresh", label: "INDEX LAG", icon: "clock", values: ["-", "24 h", "24 h", "4 min", "4 min", "4 min", "4 min", "4 min", "4 min", "4 min", "4 min", "4 min"], tones: [undefined, undefined, "bad", "good", "good", "good", "good", "good", "good", "good", "good", "good"] },
      { id: "hit", label: "HIT @ 5", icon: "target", values: ["-", "-", "54%", "54%", "71%", "71%", "79%", "79%", "86%", "91%", "91%", "91%"], tones: [undefined, undefined, "bad", "bad", "warn", "warn", "warn", "warn", "good", "good", "good", "good"] },
      { id: "faith", label: "FAITHFULNESS", icon: "spark", values: ["-", "-", "-", "-", "-", "-", "-", "-", "82%", "93%", "93%", "93%"], tones: [undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, "warn", "good", "good", "good"] },
    ],
    legend: [
      { label: "ingest", color: "#a78bfa" },
      { label: "query path", color: "#f43f5e" },
      { label: "evidence", color: "#fbbf24" },
      { label: "policy", color: "#10b981" },
    ],
    steps: [
      {
        title: "Forty thousand documents, three sources",
        badge: "PROBLEM",
        tl: "Corpus",
        body: [
          "Confluence, Google Drive and Zendesk exports: 40,000 documents, updated all day, with access rules that differ per workspace. The assistant must answer from all of it — and only what the asking user may see.",
          "Two hard parts are invisible in demos: freshness and permissions. Start with the pipeline that feeds everything.",
        ],
        keyIdea: "A RAG system is a data product. The index is a database with opinions, and databases live or die by sync discipline.",
      },
      {
        title: "Parse the messy formats",
        badge: "TECHNIQUE",
        tl: "Parse",
        body: [
          "PDFs with tables, slides with speaker notes, wikis with nested macros — parsing is where quality quietly dies. Normalize to structured text, keep headings as chunk context, extract tables separately.",
          "Budget real engineering time here. 'Just extract the text' is the phase every failed RAG project underestimated.",
        ],
        changed: ["+ format parsers: PDF tables, slides, wiki macros normalized"],
      },
      {
        title: "Nightly rebuild becomes 24h stale",
        badge: "PROBLEM",
        tl: "Staleness",
        body: [
          "V1 rebuilds the index nightly. A policy document updated at 9am gets answered with yesterday's version all day — and users notice within a week. Index lag: 24 hours.",
          "Stale answers are worse than missing answers: they carry authority. Freshness is a requirement, not a nicety.",
        ],
        changed: ["- nightly full rebuild: 24 h staleness, wrong-version answers"],
      },
      {
        title: "Sync on change events",
        badge: "TECHNIQUE",
        tl: "Sync",
        body: [
          "Webhooks from each source push changed document IDs; the pipeline re-parses, re-chunks and re-embeds just those. Deletes tombstone their chunks. Index lag drops to 4 minutes.",
          "Keep the same chunk IDs stable across updates so eval baselines and caches survive re-embeds.",
        ],
        changed: ["+ webhook sync: re-embed only changed docs, lag 24 h → 4 min"],
      },
      {
        title: "Chunk with structure, not blind cuts",
        badge: "TECHNIQUE",
        tl: "Chunking",
        body: [
          "Split on heading boundaries with ~500-token chunks, overlap 50, and prepend a breadcrumb — `Handbook / Refunds / Annual plans` — to every chunk's text before embedding.",
          "The breadcrumb is why 'refund window' finds the annual-plans section. Chunking is context engineering, not string splitting.",
        ],
        changed: ["+ heading-aware chunks + breadcrumb prefixes: hit@5 54% → 71%"],
      },
      {
        title: "Hybrid retrieval over the corpus",
        badge: "TECHNIQUE",
        tl: "Retrieve",
        body: [
          "Query time: embed, hybrid search (vectors + BM25) over the filtered corpus, rerank top 25 with a cross-encoder. Hit@5 climbs to 79%.",
          "This is the semantic-search lesson at production scale — the pieces are the same, the discipline is in the evals around them.",
        ],
        changed: ["+ hybrid + cross-encoder rerank: hit@5 79%"],
      },
      {
        title: "Permissions are a retrieval-time filter",
        badge: "PROBLEM",
        tl: "Permissions",
        body: [
          "Chunk embeddings know nothing about who may read them. If retrieval happens before permission filtering, excluded content leaks through summaries and rankings — the classic RAG privacy hole.",
          "Carry ACLs in chunk metadata and intersect at query time: `chunk.groups ∩ user.groups ≠ ∅`. The filter runs before scoring, always.",
        ],
        watchOut: "Never filter permissions after ranking. 'Top 5 then drop unauthorized ones' both leaks existence and empties answers.",
      },
      {
        title: "Query planning for hard questions",
        badge: "TECHNIQUE",
        tl: "Plan",
        body: [
          "`Compare the annual and monthly refund policies for enterprise plans` needs two retrievals, not one. A planning step decomposes the question into sub-queries, retrieves per sub-query, and merges evidence.",
          "Run the planner only on queries that a cheap classifier marks as complex — most questions don't need the extra hops.",
        ],
        changed: ["+ query planner on complex class: two targeted retrievals merged"],
      },
      {
        title: "Synthesize with conflicts in view",
        badge: "TECHNIQUE",
        tl: "Synthesize",
        body: [
          "The prompt shows numbered evidence blocks with source dates. Conflicting chunks get quoted against each other — `policy v2 (Jan) supersedes v1 (last year) [3][7]` — instead of silent cherry-picking.",
          "Faithfulness (every claim traceable to a cited chunk) jumps from 82% to 93%.",
        ],
        changed: ["+ synthesis rules: cite claims, surface conflicts with dates"],
      },
      {
        title: "The honesty floor",
        badge: "PROBLEM",
        tl: "No evidence",
        body: [
          "Below a similarity floor, the pipeline returns 'not in our knowledge base' with links to where the user might ask next — instead of letting the model improvise from priors.",
          "Track this rate: a rising no-evidence rate is your ingestion pipeline going bad, days before users complain.",
        ],
        watchOut: "A RAG assistant that never says 'I don't know' is improvising somewhere. Watch the no-evidence rate as a health metric.",
      },
      {
        title: "The assembled system",
        badge: "TECHNIQUE",
        tl: "Architecture",
        body: [
          "Ingestion: sources → parsers → structure-aware chunker → embed → index, on change events, with tombstones and ACLs. Query: plan → filter → hybrid → rerank → numbered evidence → synthesis → honesty floor.",
          "Eval harness across both halves: retrieval hit@5 on the golden set, faithfulness and answer quality on the full loop.",
        ],
        changed: ["+ assembled pipeline with evals on retrieval and synthesis"],
      },
      {
        title: "What the corpus taught us",
        badge: "RECAP",
        tl: "Recap",
        body: [
          "Hit@5 walked 54% → 91% through parsing, chunking, hybrid search, reranking and query planning; faithfulness 82% → 93% through synthesis discipline; lag 24 h → 4 min through event sync.",
          "The embedding model was one decision among twenty. The system is the other nineteen.",
        ],
        keyIdea: "RAG quality is a supply chain. Parsers, sync, ACLs and synthesis rules outrank the embedding model every time.",
      },
    ],
  },
  {
    id: "design-agent-platform",
    section: "systems",
    num: "3",
    title: "Design an Agent Platform",
    desc: "Many agents, real tools, production stakes — the platform that lets agents run safely while your team sleeps.",
    minutes: 13,
    difficulty: "Advanced",
    learn: [
      "The anatomy of an agent runtime",
      "Tool sandboxing and the permission ladder",
      "Orchestration: queues, concurrency, budgets",
      "The human-in-the-loop checkpoint pattern",
      "Observability for loops that run unattended",
    ],
    metrics: [
      { id: "agents", label: "ACTIVE AGENTS", icon: "chip", values: ["-", "-", "-", "1", "12", "12", "12", "12", "12", "12", "12", "12"] },
      { id: "success", label: "TASK SUCCESS", icon: "target", values: ["-", "-", "-", "72%", "72%", "72%", "72%", "85%", "85%", "85%", "85%", "85%"], tones: [undefined, undefined, undefined, "warn", "warn", "warn", "warn", "good", "good", "good", "good", "good"] },
      { id: "blast", label: "WRITE OPS / RUN", icon: "warn", values: ["-", "-", "-", "9", "9", "9", "9", "2", "2", "2", "2", "2"], tones: [undefined, undefined, undefined, "bad", "bad", "bad", "bad", "good", "good", "good", "good", "good"] },
      { id: "cost", label: "COST / TASK", icon: "coins", values: ["-", "-", "-", "$0.21", "$0.21", "$0.21", "$0.21", "$0.18", "$0.18", "$0.12", "$0.12", "$0.12"] },
    ],
    legend: [
      { label: "plan", color: "#a78bfa" },
      { label: "tool write", color: "#f43f5e" },
      { label: "tool read", color: "#38bdf8" },
      { label: "checkpoint", color: "#10b981" },
    ],
    steps: [
      {
        title: "One agent was fun. Twelve is a platform",
        badge: "PROBLEM",
        tl: "Scale pain",
        body: [
          "The first agent ran in a laptop terminal — loop, tools, done. Now there are twelve: triage, report-gen, data-cleanup, onboarding… each needs tools, budgets, retries, and someone to notice when it wedges at 3am.",
          "What you need is not more agents. It's a runtime that makes the safe way the easy way.",
        ],
        keyIdea: "An agent platform is a job system with a brain: queue, budget, sandbox, checkpoint, observe. The LLM is one component.",
      },
      {
        title: "The runtime skeleton",
        badge: "TECHNIQUE",
        tl: "Runtime",
        body: [
          "Every agent run is a job: claimed from a queue, executed by a worker that owns the ReAct loop, traced end to end, and persisted — so a crashed run resumes instead of dying.",
          "The loop itself stays dumb and small. All the intelligence lives in configuration: tools, budgets, checkpoints, policies.",
        ],
        changed: ["+ job runtime: queue, workers, resumable runs, traces"],
      },
      {
        title: "Declare tools with capability classes",
        badge: "TECHNIQUE",
        tl: "Capability",
        body: [
          "Tools are declared once, centrally, with a capability class: `read` (search, fetch), `write` (create docs, update records), `external` (send email, call APIs), `admin` (delete, permissions).",
          "Every tool gets a typed schema, a timeout, a rate limit and an audit log entry — enforced by the runtime, not by the agent's good intentions.",
        ],
        changed: ["+ tool registry: schema + class + timeout + audit per tool"],
      },
      {
        title: "The permission ladder",
        badge: "TECHNIQUE",
        tl: "Ladder",
        body: [
          "Reads run free. Low-risk writes run automatic with replay. High-risk writes (money, emails, deletes) require a human checkpoint — the run pauses, a reviewer sees the proposed action with context, approves or edits.",
          "Blast radius per run drops from 9 write ops to 2: the writes that remain are the ones humans watched happen.",
        ],
        changed: ["+ checkpoints on high-risk writes: blast radius 9 → 2 ops/run"],
        watchOut: "Never let an admin-class tool be callable without a checkpoint, no matter how annoying the approval queue gets.",
      },
      {
        title: "The sandbox for code tools",
        badge: "TECHNIQUE",
        tl: "Sandbox",
        body: [
          "Agents that write code need somewhere to run it: an isolated sandbox — no network by default, filesystem scoped to a workspace, wall-clock and memory caps, artifacts signed and stored.",
          "Assume the model will eventually generate something hostile. The sandbox is the boundary where 'eventually' stops mattering.",
        ],
        changed: ["+ code sandbox: no egress, scoped FS, 60s wall clock"],
      },
      {
        title: "Budgets are platform policy",
        badge: "PROBLEM",
        tl: "Budgets",
        body: [
          "Every run carries limits: max rounds, max tokens, max dollars, max wall time — set per agent class, enforced by the runtime. A wedged agent ends as a partial state with an honest status, not a $40 invoice.",
          "Budgets convert 'the agent went crazy' from an incident into a metric.",
        ],
        changed: ["+ enforced budgets: rounds ≤ 40, cost ≤ $1.50, wall ≤ 10 min"],
      },
      {
        title: "Concurrency without collisions",
        badge: "TECHNIQUE",
        tl: "Concurrency",
        body: [
          "Twelve agents touch shared systems: two cleaning up the same ticket row is a bug. Resource locks on write targets, idempotency keys on write ops, and a work-claiming model that gives each item one owner.",
          "Most multi-agent 'coordination' problems are plain database concurrency problems. Solve them with locks and idempotency, not with agent-to-agent chat.",
        ],
        changed: ["+ locks + idempotency keys on all write tools"],
      },
      {
        title: "The protocol between agents",
        badge: "TECHNIQUE",
        tl: "Handoffs",
        body: [
          "When agents delegate — triage hands a runbook to cleanup — the handoff is a typed artifact: task, inputs, constraints, budget left, done-criteria. The receiving agent resumes it like any other job.",
          "Stateless handoffs make the whole fleet debuggable: every run is a trace you can replay, regardless of how many agents touched it.",
        ],
        changed: ["+ typed handoff artifact: task, inputs, budget, done-criteria"],
      },
      {
        title: "Evals for loops that act",
        badge: "TECHNIQUE",
        tl: "Evals",
        body: [
          "Task-level evals: replay recorded scenarios against new prompts/models and compare outcomes — success rate, ops used, dollars spent. Behavior diffs catch 'same success, triple the tool calls'.",
          "Ship the prompt change only when success holds and cost doesn't regress. 72% → 85% came from exactly this loop.",
        ],
        changed: ["+ scenario replay evals gate every agent change: 72% → 85%"],
      },
      {
        title: "Observability: traces with verdicts",
        badge: "TECHNIQUE",
        tl: "Observability",
        body: [
          "Every run produces a trace: rounds, thoughts, tool calls, results, checkpoints, spend. Annotate outcomes (success / partial / fail / human-rejected) so dashboards split by verdict, not just volume.",
          "The 3am question — 'what did the onboarding agent actually do?' — must answer in one click, from the trace.",
        ],
        changed: ["+ verdict-annotated traces per run, searchable by outcome"],
      },
      {
        title: "Cost comes down last, on purpose",
        badge: "TECHNIQUE",
        tl: "Economics",
        body: [
          "With success at 85% and blast radius contained, cost per task walks $0.21 → $0.12: route simple runs to small models, cache the plan prefix, trim tool outputs before they re-enter context.",
          "In that order. Optimize cost before correctness and you'll polish a system that's confidently doing the wrong thing for less money.",
        ],
        changed: ["+ model routing + prefix caching + output trimming: $0.21 → $0.12"],
      },
      {
        title: "The platform is the product",
        badge: "RECAP",
        tl: "Recap",
        body: [
          "Queue + loop, capability-tagged tools, permission ladder, sandbox, budgets, typed handoffs, scenario evals, verdict traces. Twelve agents, 85% success, 2 watched writes per run, $0.12 a task.",
          "The course loop closes here: every lesson — tokens, context, RAG, tuning, agents, evals, serving — becomes one component in a system that runs while you sleep.",
        ],
        keyIdea: "Agents fail in production the way jobs fail: queues, budgets and checkpoints. Build the job system first, then let the models dream inside it.",
      },
    ],
  },
];
