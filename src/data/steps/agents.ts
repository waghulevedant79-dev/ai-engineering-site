import { Lesson } from "../types";

export const agents: Lesson[] = [
  {
    id: "tool-calling",
    section: "agents",
    num: "1",
    title: "Tool Calling",
    desc: "Models can't run code, query databases or send email — unless you hand them functions and parse what they ask for.",
    minutes: 10,
    difficulty: "Intermediate",
    learn: [
      "How tools are declared to the model",
      "What a tool call actually looks like on the wire",
      "Your job: execute, return the result, continue",
      "Why descriptions are the steering wheel",
      "Validation, timeouts and the failure paths",
    ],
    metrics: [
      { id: "calls", label: "TOOL CALLS", icon: "req", values: ["-", "0", "1", "1", "1", "1", "1", "1", "1", "1"] },
      { id: "parse", label: "CALLS PARSED", icon: "target", values: ["-", "-", "100%", "100%", "100%", "100%", "100%", "100%", "100%", "100%"], tones: [undefined, undefined, "good", "good", "good", "good", "good", "good", "good", "good"] },
      { id: "ms", label: "TOOL LATENCY", icon: "clock", values: ["-", "-", "-", "85 ms", "85 ms", "85 ms", "85 ms", "85 ms", "85 ms", "85 ms"] },
      { id: "ans", label: "FINAL ANSWER", icon: "spark", values: ["-", "-", "-", "-", "-", "-", "correct", "correct", "correct", "correct"], tones: [undefined, undefined, undefined, undefined, undefined, undefined, "good", "good", "good", "good"] },
    ],
    legend: [
      { label: "model decision", color: "#a78bfa" },
      { label: "tool call", color: "#f43f5e" },
      { label: "tool result", color: "#38bdf8" },
      { label: "answer", color: "#10b981" },
    ],
    steps: [
      {
        title: "The model can't touch the world",
        badge: "PROBLEM",
        tl: "Walled in",
        body: [
          "Ask `What's the balance on account ACC-2917?` and the model can only apologize — it has no database, no network, no clock, nothing. Everything it knows arrived at training time.",
          "Agentic systems exist to break exactly this wall: declare tools, let the model choose one, execute it in your code, hand back the result.",
        ],
        keyIdea: "A tool call is never executed by the model. The model only writes a request; your code does the work.",
      },
      {
        title: "Declare tools with schemas",
        badge: "TECHNIQUE",
        tl: "Declare",
        body: [
          "Each tool is a JSON schema in the API call: name `get_balance`, description, typed parameters — `account_id: string`. The model reads these like documentation.",
          "The schema doubles as the function contract your runtime will enforce. Two jobs, one artefact.",
        ],
        changed: ["+ 1 tool declared: get_balance(account_id)"],
      },
      {
        title: "The model asks for a function",
        badge: "TECHNIQUE",
        tl: "Call",
        body: [
          "Instead of prose, the response comes back as a structured tool call: `get_balance({account_id: \"ACC-2917\"})`. Not executed — emitted, for you to inspect.",
          "This is a deliberate design: the model plans, the runtime acts. The gap between the two is your safety boundary.",
        ],
        changed: ["+ model emitted get_balance({account_id: ACC-2917})"],
      },
      {
        title: "Validate before you execute",
        badge: "TECHNIQUE",
        tl: "Validate",
        body: [
          "Check arguments against the schema, check the caller's permissions, and reject the hallucinated ones — the model will sometimes invent parameter values with total confidence.",
          "Treat every tool call like an API request from a slightly untrusted intern: well-meaning, needs checking.",
        ],
        watchOut: "Never execute a tool call because the model sounds confident. Validate args, check authz, then run.",
      },
      {
        title: "Execute and capture",
        badge: "TECHNIQUE",
        tl: "Execute",
        body: [
          "Your runtime runs the real function — a database query here, 85 ms — and captures the result plus any errors. Errors are information for the model, not exceptions to swallow.",
          "Timeouts matter: 30 seconds of hanging tool is 30 seconds of silent user. Bound everything.",
        ],
        changed: ["+ get_balance executed → $1,204.50 (85 ms)"],
      },
      {
        title: "Feed the result back",
        badge: "TECHNIQUE",
        tl: "Feed back",
        body: [
          "Append the tool result to the conversation as a `tool` role message and call the model again. It now sees the question, its own request, and the answer — and writes prose.",
          "The model composes the final response from evidence it knows it requested. That trace is gold for debugging and evals.",
        ],
        changed: ["+ tool result appended as tool-role message"],
      },
      {
        title: "Now it answers from facts",
        badge: "RESULT",
        tl: "Answer",
        body: [
          "`Your current balance on account ACC-2917 is $1,204.50.` Grounded, current, and traceable to a real query that ran 300 ms ago.",
          "One tool, one loop — but the shape scales to many tools and many rounds. It's always: model asks → you act → model reads.",
        ],
        changed: ["+ final answer grounded in live data"],
      },
      {
        title: "Descriptions steer the choice",
        badge: "TECHNIQUE",
        tl: "Descriptions",
        body: [
          "With ten tools declared, the model picks by reading names and descriptions. `get_balance — fetch current balance and available funds for one account` beats `queries accounts table` every time.",
          "Write descriptions like you're onboarding a new teammate: say what it's for, when to use it, and when to use something else instead.",
        ],
        keyIdea: "Tool descriptions are prompts. The model will use tools exactly as well as you documented them.",
      },
      {
        title: "Failure paths to design on day one",
        badge: "PROBLEM",
        tl: "Failures",
        body: [
          "Expect: wrong tool chosen (feed the error back — 'tool X needs a date, retry'), hallucinated args (schema validation catches), tool timeout (return a structured error the model can explain), and loops (cap rounds at N).",
          "Every failure should return to the model as text it can reason over. The loop survives errors; your pipeline should too.",
        ],
        changed: ["+ guards: schema validation, 10s timeout, 3-round cap"],
      },
      {
        title: "Model plans, runtime acts",
        badge: "RECAP",
        tl: "Recap",
        body: [
          "Tools turn a text generator into an operator: declare schemas, parse the call, validate, execute, feed back, and answer from real data — all inside the ordinary chat loop.",
          "Everything agentic — ReAct, memory, multi-agent — is this same loop with more structure wrapped around it.",
        ],
        keyIdea: "The whole agent pattern is one trick: give the model a way to ask your code for help, then let it read the reply.",
      },
    ],
  },
  {
    id: "react-loop",
    section: "agents",
    num: "2",
    title: "The ReAct Loop",
    desc: "Thought → action → observation, repeated until done — the control loop that turns tool calls into agency.",
    minutes: 11,
    difficulty: "Advanced",
    learn: [
      "The ReAct pattern and why it beats one-shot planning",
      "How traces replace chain-of-thought prompts",
      "Why the loop needs a budget and an exit",
      "Parallel calls and when they're safe",
      "The cost profile of a long-running agent",
    ],
    metrics: [
      { id: "rounds", label: "LOOP ROUNDS", icon: "req", values: ["-", "0", "1", "2", "3", "4", "4", "5", "5", "5", "6"] },
      { id: "tok", label: "TOKENS USED", icon: "doc", values: ["-", "920", "1.6k", "2.5k", "3.4k", "4.6k", "4.6k", "5.8k", "5.8k", "5.8k", "6.4k"] },
      { id: "task", label: "TASK PROGRESS", icon: "target", values: ["0%", "10%", "45%", "70%", "85%", "95%", "95%", "100%", "100%", "100%", "100%"], tones: ["neutral", "warn", "warn", "warn", "warn", "good", "good", "good", "good", "good", "good"] },
      { id: "cost", label: "COST", icon: "coins", values: ["-", "$0.011", "$0.019", "$0.031", "$0.041", "$0.055", "$0.055", "$0.069", "$0.069", "$0.069", "$0.077"] },
    ],
    legend: [
      { label: "thought", color: "#a78bfa" },
      { label: "action", color: "#f43f5e" },
      { label: "observation", color: "#38bdf8" },
      { label: "done", color: "#10b981" },
    ],
    steps: [
      {
        title: "One tool call is not an agent",
        badge: "PROBLEM",
        tl: "One shot",
        body: [
          "`Find the cheapest flight to Tokyo next Friday under $800 and book it.` That's search → compare → check calendar → pick → confirm: a plan with dependencies, where each step depends on what the last one found.",
          "A single model call can't do this, and neither can a single tool call. What's missing is a loop with short-term memory.",
        ],
        keyIdea: "An agent is not a smarter model. It's a loop that lets the model act, look at results, and revise its plan.",
      },
      {
        title: "ReAct: think, act, observe",
        badge: "TECHNIQUE",
        tl: "Pattern",
        body: [
          "The ReAct pattern interleaves three message kinds: a `thought` (what am I doing and why), an `action` (a tool call), an `observation` (the tool's result). The transcript grows each round.",
          "The thought steps make behaviour debuggable and steer the model away from blind trial and error.",
        ],
        changed: ["+ transcript format: thought / action / observation"],
      },
      {
        title: "Round 1: orient",
        badge: "TECHNIQUE",
        tl: "Orient",
        body: [
          "Thought: `I need flights first; the calendar check depends on the arrival time.` Action: `search_flights(dest: Tokyo, date: Friday)`. Observation: six flights, cheapest $740.",
          "Note what happened: the model's plan changed because of what it saw. That's the loop doing its job.",
        ],
        changed: ["+ round 1: search_flights → 6 results, cheapest $740"],
      },
      {
        title: "Round 2: check what you depend on",
        badge: "TECHNIQUE",
        tl: "Dependency",
        body: [
          "Thought: `The $740 flight lands 19:40 — do I have anything that evening?` Action: `get_calendar()`. Observation: dinner 20:00–22:00. Tight; look for an earlier arrival.",
          "Without the loop, the model would have booked $740 and discovered the conflict after the fact.",
        ],
        changed: ["+ round 2: get_calendar → dinner conflict found"],
      },
      {
        title: "Round 3: revise and re-search",
        badge: "TECHNIQUE",
        tl: "Revise",
        body: [
          "Thought: `Filter for arrival before 18:00.` Action: `search_flights(dest: Tokyo, date: Friday, max_arrival: 18:00)`. Observation: three options, cheapest $779.",
          "The plan isn't written in advance — it emerges from observations. This is why agents beat one-shot planners on messy real tasks.",
        ],
        changed: ["+ round 3: re-search with constraint → 3 options, $779"],
      },
      {
        title: "Round 4: verify before the irreversible step",
        badge: "TECHNIQUE",
        tl: "Verify",
        body: [
          "Thought: `$779 is under budget, arrives 17:25, dinner is safe. Confirm price is current before booking.` Action: `get_price(flight_id: JL841)`. Observation: still $779.",
          "Good agents re-verify right before acting on the world. Prices change between search and book.",
        ],
        changed: ["+ round 4: price re-verified → $779 confirmed"],
      },
      {
        title: "Round 5: act on the world",
        badge: "RESULT",
        tl: "Book",
        body: [
          "Action: `book_flight(flight_id: JL841)`. Observation: `confirmed — seat 14A, $779`. The model writes its final summary with the booking reference.",
          "Only one step in this entire trace spent money or changed state. Structure your tools so reading is cheap and writing is deliberate.",
        ],
        changed: ["+ round 5: book_flight → confirmed, seat 14A"],
      },
      {
        title: "Budgets: the loop always needs a leash",
        badge: "PROBLEM",
        tl: "Budget",
        body: [
          "Every agent needs exit conditions: max rounds, max tokens, max cost, a wall-clock timeout. A confused agent will happily spin for 40 rounds at $2 a round.",
          "On budget exhaustion, return the best partial state with an honest status — never a confident fabrication of completion.",
        ],
        watchOut: "No budget, no agent — just an open-ended bill. Cap rounds, tokens and dollars before your first deploy.",
      },
      {
        title: "Parallelize what doesn't depend",
        badge: "TECHNIQUE",
        tl: "Parallel",
        body: [
          "Checking calendar, searching hotels and looking up visa rules don't depend on each other — the model can emit several tool calls in one round, and the runtime runs them concurrently.",
          "Latency drops from the sum of tools to the slowest tool. But only parallelize reads; writes keep their order.",
        ],
        changed: ["+ independent reads batched per round; writes stay sequential"],
      },
      {
        title: "Long traces get expensive and confused",
        badge: "TECHNIQUE",
        tl: "Long traces",
        body: [
          "Each round re-sends the whole transcript: token cost grows quadratically with rounds, and attention quality degrades as the trace lengthens. Six rounds, 6.4k tokens, $0.077 — fine. Forty rounds is not fine.",
          "Production agents summarize old rounds or compact tool outputs, exactly like chat history management.",
        ],
        changed: ["+ trace compaction: old observations summarized after round N"],
      },
      {
        title: "Agency is a loop, not a prompt",
        badge: "RECAP",
        tl: "Recap",
        body: [
          "Thought → action → observation, budgeted, verified before writes, parallel where safe: the flight got booked because the loop let the plan adapt to reality.",
          "Every agent framework you'll meet is this loop with opinions. Understand the loop and the frameworks become detail.",
        ],
        keyIdea: "The ReAct loop is five lines of code and a hundred judgement calls. The judgement calls are the product.",
      },
    ],
  },
  {
    id: "agent-memory",
    section: "agents",
    num: "3",
    title: "Agent Memory",
    desc: "Beyond the context window: working memory, episodic logs and a vector store that survives the session.",
    minutes: 10,
    difficulty: "Intermediate",
    learn: [
      "The three tiers: context, episodic log, long-term store",
      "What belongs in the window vs the database",
      "Write-time vs read-time memory",
      "Summarization as compaction",
      "Why memory needs permissions and expiry",
    ],
    metrics: [
      { id: "ctx", label: "WINDOW USED", icon: "doc", values: ["8%", "26%", "54%", "78%", "92%", "41%", "41%", "31%", "31%", "31%"], tones: ["good", "good", "warn", "bad", "bad", "good", "good", "good", "good", "good"] },
      { id: "store", label: "LONG-TERM ITEMS", icon: "chip", values: ["0", "0", "0", "0", "0", "14", "14", "38", "38", "38"] },
      { id: "recall", label: "OLD-FACT RECALL", icon: "target", values: ["-", "100%", "100%", "88%", "54%", "86%", "86%", "93%", "93%", "93%"], tones: [undefined, "good", "good", "warn", "bad", "good", "good", "good", "good", "good"] },
      { id: "cost", label: "INPUT COST", icon: "coins", values: ["$0.004", "$0.012", "$0.026", "$0.037", "$0.044", "$0.020", "$0.020", "$0.015", "$0.015", "$0.015"] },
    ],
    legend: [
      { label: "context window", color: "#38bdf8" },
      { label: "episodic log", color: "#a78bfa" },
      { label: "long-term store", color: "#10b981" },
    ],
    steps: [
      {
        title: "The session ends, the user returns",
        badge: "PROBLEM",
        tl: "Amnesia",
        body: [
          "Twenty minutes ago the user said: `I'm moving the launch to March 15 — all dates should shift.` Now, in a fresh session, they ask `when is the docs review?` and the agent answers from the stale calendar. It has no idea.",
          "Context windows don't persist. Memory has to be built out of things that do: databases, stores and summaries.",
        ],
        keyIdea: "The context window is working memory — volatile and small. Anything that must survive needs a storage tier.",
      },
      {
        title: "Tier 1: the window is working memory",
        badge: "TECHNIQUE",
        tl: "Working",
        body: [
          "Current instructions, recent turns and open tool results live here — fast, expensive, and wiped on every session end.",
          "Everything else in this lesson exists to decide what earns a slot in this box.",
        ],
        changed: ["+ working set: 8% of window, recall 100%"],
      },
      {
        title: "The window fills and recall crumbles",
        badge: "PROBLEM",
        tl: "Pressure",
        body: [
          "As the session grows to 78–92% of the window, old facts fall out — recall of the March 15 decision drops to 54%. You're paying the most tokens for the least fidelity.",
          "This is the pressure that forces the second tier.",
        ],
        watchOut: "Context overflow doesn't error politely. Oldest facts degrade first, and the model stops citing them before it stops using them.",
      },
      {
        title: "Tier 2: the episodic log",
        badge: "TECHNIQUE",
        tl: "Episodic",
        body: [
          "Append every turn, tool call and observation to a durable log — the transcript of what actually happened. Cheap to write, honest, and the substrate for compaction and audit.",
          "When the window fills, the oldest span gets summarized into a compact paragraph and the raw turns drop out of context (they remain in the log).",
        ],
        changed: ["+ episodic log: all turns persisted; window compacted to 41%"],
      },
      {
        title: "Summaries keep decisions, drop noise",
        badge: "TECHNIQUE",
        tl: "Compact",
        body: [
          "A good compaction keeps decisions, commitments and open questions: `Launch moved to Mar 15; docs review TBD; user prefers SSE streaming.` Tool dumps and pleasantries go.",
          "This is the same summarization lesson from context windows, now running continuously as the agent works.",
        ],
        changed: ["+ rolling summary: 3.8k turns → 420 tokens of decisions"],
      },
      {
        title: "Tier 3: the long-term store",
        badge: "TECHNIQUE",
        tl: "Long-term",
        body: [
          "Durable facts go to a vector store keyed by user or project: `launch_date = Mar 15`, `output_format = SSE`, `deploy_window = Tue`. Embedded, searchable, and out of every prompt until relevant.",
          "Write-time policy: only save what generalizes — preferences, decisions, corrections. Never save a tool result verbatim; it's a log item, not a memory.",
        ],
        changed: ["+ 14 durable facts written to vector store"],
      },
      {
        title: "Read-time: retrieve, don't stuff",
        badge: "TECHNIQUE",
        tl: "Retrieve",
        body: [
          "On each new turn, embed the question, pull the top few relevant memories, and place them in the prompt as `known facts` — the rest stay in storage.",
          "This is RAG pointed at your own conversation history. Recall of old facts climbs to 93% while input cost drops to $0.015.",
        ],
        changed: ["+ memory retrieval: top-k relevant facts per turn, recall 93%"],
      },
      {
        title: "Memory gets stale and wrong",
        badge: "PROBLEM",
        tl: "Stale",
        body: [
          "The user corrects themselves — launch moves again — and now the store holds both versions. Retrieval can resurrect dead facts, and your agent confidently cites March 15 in April.",
          "Treat memory like a cache with invalidation: timestamp everything, resolve contradictions toward the newest statement, and let users inspect and delete what's stored.",
        ],
        watchOut: "Unversioned memory is a liability: wrong, stale, private. Every memory needs a timestamp, a source and a delete path.",
      },
      {
        title: "Permissions travel with memories",
        badge: "TECHNIQUE",
        tl: "Permissions",
        body: [
          "A memory written in an admin session must not surface in a customer-facing one. Scope every item with the same access model as the content it came from.",
          "Multi-tenant products get this wrong once, loudly. Store `owner`, `visibility` and `ttl` on every memory row.",
        ],
        changed: ["+ every memory carries owner, visibility and TTL"],
      },
      {
        title: "Three tiers, one discipline",
        badge: "RECAP",
        tl: "Recap",
        body: [
          "Working memory for the live task, episodic log for what happened, long-term store for what matters beyond the session — with compaction and retrieval joining the tiers.",
          "Recall went 54% → 93% and cost went down. Memory isn't a bigger window; it's better plumbing.",
        ],
        keyIdea: "Design memory like a database engineer and prompt like a novelist. The tiers do the persistence; the prompts do the judgement.",
      },
    ],
  },
];
