/**
 * ————— project library content —————
 * 2 beginner · 1 intermediate (idea + execution plan) · 2 advanced
 * Guide steps are written so someone who just finished the course can follow
 * them without a second tab open. Tweak content here, not in the components.
 */

export interface ProjectStep {
  title: string;
  /** paragraphs; `backticks` render as code chips (same parser as lessons) */
  body: string[];
  tip?: string;
}

export interface ProjectPhase {
  name: string;
  timeline: string;
  tasks: string[];
  outcome: string;
}

export type ProjectIcon = "chat" | "coins" | "book" | "agents" | "lora";

export interface Project {
  id: string;
  title: string;
  tagline: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  hours: string;
  icon: ProjectIcon;
  /** 2–3 paragraphs explaining what the project is and why it teaches what it teaches */
  idea: string[];
  /** concrete artefacts the learner ends up with */
  build: string[];
  prereq: string[];
  /** concepts from the course this project exercises */
  concepts: string[];
  /** tools with a one-line role each */
  stack: { name: string; role: string }[];
  /** full walkthrough (beginner + advanced); intermediate ships a plan instead */
  guide: ProjectStep[];
  /** phase-by-phase execution plan (intermediate project) */
  plan?: ProjectPhase[];
  stretch: string[];
  /** one line: what exists on your machine when you're done */
  outcome: string;
}

export const projects: Project[] = [
  // ———————————————————————————————————————— 1 · BEGINNER
  {
    id: "persona-chatbot",
    title: "Personal Chatbot with Streaming",
    tagline: "Your first LLM application: a chatbot with a personality, memory of the conversation and token-by-token streaming.",
    difficulty: "Beginner",
    hours: "3–4 hours",
    icon: "chat",
    idea: [
      "Every AI product you will ever ship starts with the same loop you saw in the very first lesson: messages in, tokens out, conversation history carried along. This project builds that loop for real — a command-line (or tiny web) chatbot that keeps a persona, remembers the conversation, and streams the answer as it is generated so the app feels instant.",
      "It is deliberately small: one file of real logic. But it touches the ideas that separate a demo from a product — how to shape a `system prompt`, why context is a budget you spend with every turn, how `temperature` changes the voice of the model, and what to do when the API fails at the worst moment.",
      "By the end you will have felt the request/response cycle with your own hands, and every later project — RAG, agents, fine-tuning — is this same loop with more machinery bolted around it.",
    ],
    build: [
      "A chat loop that sends the full conversation history to an LLM API and prints replies live, token by token",
      "A persona defined in a `system prompt` (pick one: patient teacher, sarcastic code reviewer, pirate)",
      "A `temperature` control you can change mid-conversation and see the personality shift",
      "Sliding-window memory: the bot keeps the last N turns so long chats don't blow the context window",
      "Retries with backoff for rate limits, and a clean error message instead of a stack trace",
    ],
    prereq: [
      "Python 3.10+ (or Node 18+ — the guide shows Python; the same calls map 1:1 to the OpenAI SDK for JS)",
      "An API key from any OpenAI-compatible provider (OpenAI, Groq, Together, OpenRouter, or a local Ollama server)",
      "Comfort with the terminal and `pip install`",
    ],
    concepts: [
      "The request/response loop",
      "System prompts & roles",
      "Temperature & sampling",
      "Context window budget",
      "Streaming responses",
      "Rate limits & retries",
    ],
    stack: [
      { name: "Python", role: "the whole app in one script" },
      { name: "openai SDK", role: "one client talks to every OpenAI-compatible provider" },
      { name: "python-dotenv", role: "keeps your API key out of the code" },
    ],
    guide: [
      {
        title: "Set up the project and keep the key secret",
        body: [
          "Create a folder `persona-bot/`, make a virtual environment (`python -m venv .venv`), and install the three libraries: `pip install openai python-dotenv`.",
          "Create a file `.env` containing `API_KEY=sk-...` and (if you use a non-OpenAI provider) `BASE_URL=https://api.groq.com/openai/v1`. Add `.env` to `.gitignore` **before** your first commit — keys leak through git history forever.",
        ],
        tip: "Never paste an API key directly in the script. If you ever do by accident, rotate the key immediately — deleting it from the file is not enough once it's pushed.",
      },
      {
        title: "Make the first API call",
        body: [
          "Write a 15-line script: build a client with `OpenAI(api_key=..., base_url=...)`, then call `client.chat.completions.create(model=..., messages=[{\"role\": \"user\", \"content\": \"Explain tokens to me like I'm five\"}])`.",
          "Print `response.choices[0].message.content`. You should see a plain-text answer. This single call is the atom every AI product is built from — messages in, one message out.",
        ],
        tip: "If you get a 401 error, the key or base URL is wrong. A 404 usually means the model name doesn't exist on that provider — copy the exact model id from their docs.",
      },
      {
        title: "Give the bot a personality with a system prompt",
        body: [
          "Add a first message with `\"role\": \"system\"` above the user turn. The system prompt is instructions the model follows for the whole conversation: tone, persona, boundaries.",
          "Write one deliberately: *\"You are Byte, a patient programming tutor. You never give the full answer — you ask a guiding question back. Max 4 sentences per reply.\"* Now the same model answers completely differently. The prompt is the product.",
        ],
        tip: "Personality lives in constraints, not adjectives. \"Be friendly\" does nothing; \"max 4 sentences, always end with a question\" changes behaviour measurably.",
      },
      {
        title: "Build the conversation loop with memory",
        body: [
          "Wrap the call in a `while True:` loop. After each user input, append `{\"role\": \"user\", ...}` and the assistant reply to a `history` list, and send the **whole list** every time. The model has no memory between calls — the history you resend is its memory.",
          "Add the escape hatches: `exit` quits, `reset` clears history back to just the system prompt.",
        ],
        tip: "Feeling the history list grow is the point — this is exactly why context windows fill up, which the lesson 'The Context Window' showed as a filling bar.",
      },
      {
        title: "Cap the memory with a sliding window",
        body: [
          "Long chats get expensive and slow, and eventually exceed the context window and error out. After appending a new exchange, keep only the system prompt plus the last `N` exchanges (start with `N = 8`).",
          "Test it: have a 20-turn conversation and notice the bot 'forgets' what it said 10 turns ago. That is your context budget in action — the same trade-off every production chatbot makes.",
        ],
      },
      {
        title: "Stream the reply token by token",
        body: [
          "Pass `stream=True` to the create call. Now the response is an iterator of chunks; print each `chunk.choices[0].delta.content` as it arrives with `end=\"\"` and flush.",
          "The reply now appears word-by-word like ChatGPT. Nothing about the answer changed — you simply render partial output instead of waiting for the full generation. Perceived latency drops from ~3s to ~300ms.",
        ],
        tip: "Streaming is the single cheapest UX upgrade in any LLM app. Users read faster than models generate; showing progress keeps them from thinking the app froze.",
      },
      {
        title: "Add temperature control and retries",
        body: [
          "Accept an optional command like `temp 1.2` that sets the `temperature` parameter sent with every call. Ask the same question at `0.1` and at `1.3` and compare the variance.",
          "Wrap the API call in a small retry helper: catch rate-limit and timeout errors, wait 1s, then 2s, then 4s (exponential backoff), max 3 tries. Outside that, print a friendly message. Real apps assume the API *will* fail sometimes.",
        ],
      },
      {
        title: "Ship it (a little)",
        body: [
          "Refactor into `bot.py` with a `main()` and a config block at the top, add a README with setup steps, and commit. Then give it to one friend to break.",
          "Watch where they struggle: unclear setup? cryptic errors? persona too verbose? Those observations are product lessons no tutorial can teach.",
        ],
        tip: "Keep this file forever. Every later project in this library grows out of this loop: RAG injects retrieved text into the prompt; agents give the model tools inside the loop; fine-tuning replaces the persona with weights.",
      },
    ],
    stretch: [
      "Replace the terminal with a tiny web UI (Streamlit is ~20 lines) and stream into the browser",
      "Log every call (prompt, reply, token counts) to a JSONL file — your first evals dataset",
      "Add a second persona and a `/switch` command; notice how only the system prompt changes",
      "Count tokens per turn and print a live context-window meter (that's project #2)",
    ],
    outcome: "A working, streaming, persona-driven chatbot in one file — and a felt understanding of the loop every AI app is built on.",
  },

  // ———————————————————————————————————————— 2 · BEGINNER
  {
    id: "token-cost-calculator",
    title: "Token & Cost Calculator",
    tagline: "Paste any text, see its tokens, and compute what it costs across models — make the invisible economics of LLMs visible.",
    difficulty: "Beginner",
    hours: "2–3 hours",
    icon: "coins",
    idea: [
      "The course keeps saying tokens are the unit of everything — context limits, latency, and the bill. This project makes that unit tangible: a tool where you paste text (or drop a file) and see exactly how it splits into tokens, how much of a given model's context window it eats, and what it would cost to send it to different models.",
      "It's the perfect second project because it has almost no moving parts — no chat loop, no API key even, if you count tokens locally — yet it produces something genuinely useful. Teams really do keep such calculators pinned in a browser tab before every feature launch.",
      "You will learn tokenization by observing it, pricing by computing it, and context budgets by filling them up — three fundamentals, one small tool.",
    ],
    build: [
      "A tokenizer view: paste text and see the exact token chunks (with per-token ids) coloured like the lesson's token stream",
      "A cost table: input + output price for 3–4 models, updating live as you type",
      "A context-window meter: a bar showing what % of each model's window your prompt consumes",
      "A batch mode: drop a `.txt`/`.md` file and get its total tokens and estimated cost",
      "A 'monthly bill' estimator: requests/day × tokens/request → cost/month",
    ],
    prereq: [
      "Python 3.10+ and basic functions/dictionaries",
      "No API key required — token counting runs locally with `tiktoken`",
      "Prices change constantly: copy current numbers from your provider's price page when you build",
    ],
    concepts: [
      "Tokenization & sub-words",
      "Context windows",
      "Cost per token economics",
      "Why languages differ in token cost",
      "Batch estimation",
    ],
    stack: [
      { name: "Python", role: "logic + a tiny CLI/Streamlit UI" },
      { name: "tiktoken", role: "OpenAI's local tokenizer — no API calls needed" },
      { name: "Streamlit", role: "(optional) turns the script into a shareable web page" },
    ],
    guide: [
      {
        title: "Install tiktoken and count your first tokens",
        body: [
          "`pip install tiktoken`. Then: `enc = tiktoken.get_encoding(\"cl100k_base\")` and `ids = enc.encode(\"Tokenization is weird and wonderful\")`. Print the list — you'll get integers like `[4040, 2838, 373, ...]`.",
          "Now the reveal: `for i in ids: print(repr(enc.decode([i])))` — each line is one token. Notice how spaces travel *inside* tokens (`_Tokenization`), and how a rare word may split into pieces.",
        ],
        tip: "English averages ~4 characters per token. Your own name might be 2–3 tokens; an emoji or a Hindi/Marathi word can be several — try it and see the inequality.",
      },
      {
        title: "Build the cost table as data, not code",
        body: [
          "Create a `MODELS` dict where each entry holds: context window (tokens), input price and output price per 1M tokens — e.g. `{\"name\": \"gpt-4o-mini\", \"ctx\": 128000, \"in\": 0.15, \"out\": 0.60}`. Copy real numbers from the provider's pricing page on the day you build.",
          "Keeping it as data means adding a model later is one line — and you'll add models more often than you think.",
        ],
        tip: "Write the units in the variable names (`price_in_per_1m`) — pricing bugs are almost always unit mix-ups between per-token and per-million.",
      },
      {
        title: "Compute a realistic query cost",
        body: [
          "Model a chat call as: input tokens = system prompt + history + user question; output tokens = reply. Estimate output as, say, 300 tokens unless you know better.",
          "cost = (input_tokens / 1_000_000 × in_price) + (output_tokens / 1_000_000 × out_price). Print it with enough decimals — per-call costs are fractions of a cent, which is exactly why people get surprised by monthly bills.",
        ],
      },
      {
        title: "Add the context-window meter",
        body: [
          "For each model, render a bar: `used / ctx_window`. A 3,000-token prompt is 2.3% of a 128k window — comfortable. Then paste a 40-page PDF's text in and watch several models turn red.",
          "This bar is the lesson's context-window visual made personal. Add a warning colour when usage crosses 80%.",
        ],
      },
      {
        title: "Accept files and count the real cost of documents",
        body: [
          "Accept a file path argument, read it, and report total tokens + cost to (a) summarise once and (b) include in every chat turn of a 20-turn session. In the second number you'll see why 'just stuff it all in the context' is a pricing decision, not a technical detail.",
          "Chunk large files at a fixed size (e.g. 800 tokens with 100 overlap) and report per-chunk stats — you are accidentally prototyping the ingestion step of the RAG project.",
        ],
        tip: "Reading a PDF properly needs a library (`pypdf`); for v1 just accept `.txt`/`.md` and mention PDF as a stretch goal.",
      },
      {
        title: "Add the monthly bill estimator and wrap up",
        body: [
          "Ask for two numbers — requests per day and average tokens per request — and output a per-model monthly table. Show how a 'cheap' model at 10× traffic can cost more than a premium one at 1×.",
          "If you used Streamlit, deploy the page (they host free community apps) and share it with your team — instant usefulness.",
        ],
        tip: "Keep the price data in a separate JSON/CSV file with a 'last checked' date field. Stale prices are the #1 bug of cost calculators in the wild.",
      },
    ],
    stretch: [
      "Add a tokenizer-visualisation mode: render tokens as inline coloured chips exactly like the course animation",
      "Compare the same text in English vs your regional language and report the token multiplier",
      "Add a caching insight: mark the repeated system prompt and show the savings with provider prompt-caching",
      "Export a cost-report markdown file per analysis",
    ],
    outcome: "A shareable tool that answers 'how many tokens and how much money?' for any text — and a permanent intuition for the economics behind every design decision in the course.",
  },

  // ———————————————————————————————————————— 3 · INTERMEDIATE (idea + execution plan)
  {
    id: "rag-knowledge-assistant",
    title: "RAG Knowledge Assistant",
    tagline: "A chatbot that answers from your own documents — the highest-leverage intermediate project in AI engineering.",
    difficulty: "Intermediate",
    hours: "3 weeks part-time",
    icon: "book",
    idea: [
      "The most common real-world AI request is: 'can it answer from *our* documents?' — policies, manuals, lecture notes, product docs. The technique is Retrieval-Augmented Generation: convert documents to embeddings, retrieve the few chunks that matter per question, and let the LLM answer only from that evidence. The course's retrieval section built the diagram; this project builds the thing.",
      "This entry ships as an **idea + execution plan**: the goal, the architecture and the phases below are complete and in the right order, while the line-by-line walkthrough becomes its own full guide in the next release. The plan is written so you can start this weekend — every phase has a concrete outcome you can check.",
      "It is the ideal intermediate project because it exercises the full stack: data cleaning, chunking strategy, embeddings, vector search, prompt engineering under constraints, honest evaluation — and the failure modes (bad chunks, hallucinated citations) teach more than any success.",
    ],
    build: [
      "An ingestion pipeline: folder of PDFs/Markdown → cleaned chunks → embeddings → local vector store",
      "A retrieval step: question → top-k most relevant chunks with similarity scores",
      "A grounded generation step: the LLM answers **only** from retrieved chunks, with numbered citations",
      "A chat UI (Streamlit or a tiny Next.js page) showing sources under every answer",
      "A mini eval set: 15–20 questions with known answers to score retrieval quality",
    ],
    prereq: [
      "Finished the Retrieval & RAG section of the course (embeddings, chunking, the RAG loop)",
      "Beginner project #1 or equivalent: you're comfortable calling an LLM API",
      "Python 3.10+, ~1GB free disk for a local vector DB and embedding model",
    ],
    concepts: [
      "Embeddings & semantic search",
      "Chunking strategies",
      "Top-k retrieval & reranking",
      "Grounded prompting & citations",
      "Retrieval evaluation (hit rate, faithfulness)",
      "Freshness & sync of the index",
    ],
    guide: [],
    stack: [
      { name: "Python", role: "pipeline + UI" },
      { name: "Sentence-Transformers or an embeddings API", role: "text → vectors (local model = free + private)" },
      { name: "ChromaDB or FAISS", role: "local vector store — no server needed to start" },
      { name: "pypdf + your own cleaning code", role: "PDF → text → chunks" },
      { name: "Streamlit", role: "fast chat UI with a sources panel" },
    ],
    plan: [
      {
        name: "Phase 0 — Pick the corpus and the 20 questions",
        timeline: "Day 1–2",
        tasks: [
          "Choose ONE document set you genuinely want answers from (a course, a product's docs, company policies — 20–100 pages). Real interest keeps you going.",
          "Write 15–20 questions a good assistant should answer, with the expected answer + source page noted in a spreadsheet. This is your eval set — build it before any code, not after.",
          "Sketch the flow on paper: documents → chunks → vectors → retrieve → prompt → answer + citations.",
        ],
        outcome: "A corpus folder and `eval_questions.csv` with 15–20 rows.",
      },
      {
        name: "Phase 1 — Ingestion: parse, clean, chunk",
        timeline: "Day 3–5",
        tasks: [
          "Extract text with `pypdf` (PDFs) or read files directly (Markdown/txt). Expect garbage: page headers, broken tables, hyphenated line breaks — write small cleaning rules and inspect output by eye.",
          "Chunk at ~400–800 characters with 10–15% overlap; keep section headers attached to their chunk. Store chunks with metadata: source filename, page, chunk index.",
          "Sanity-check: open 10 random chunks and ask 'could I answer something from just this text?'",
        ],
        outcome: "`chunks.jsonl` where each line = {text, source, page}. This file is inspectable — your future debugging life depends on it.",
      },
      {
        name: "Phase 2 — Embeddings + vector store",
        timeline: "Week 2, day 1–2",
        tasks: [
          "Embed every chunk (`sentence-transformers/all-MiniLM-L6-v2` locally, or an embeddings API). Normalise vectors for cosine similarity.",
          "Push into ChromaDB/FAISS with metadata. Write `search(query, k)` returning top-k chunks + scores.",
          "Hand-test 5 questions from your eval set; read the top-3 chunks for each and note hit/miss in the spreadsheet.",
        ],
        outcome: "A working `search()` that visibly finds the right paragraphs for most test questions.",
      },
      {
        name: "Phase 3 — Grounded generation with citations",
        timeline: "Week 2, day 3–5",
        tasks: [
          "Build the prompt: system = 'Answer ONLY from the numbered context. Cite [n] for every claim. If the context is insufficient, say: I don't know.' User = context blocks + question.",
          "Number the chunks in the prompt and post-process the reply to render [1] [2] as links back to source/page.",
          "Force a refusal path: test 3 questions that are NOT in the docs and verify the bot says it doesn't know. Grounding that can't refuse is decoration.",
        ],
        outcome: "A function `answer(question)` returning {reply, sources[]} with citations you can click.",
      },
      {
        name: "Phase 4 — Chat UI",
        timeline: "Week 3, day 1–2",
        tasks: [
          "Streamlit chat interface: question box, streaming answer, expandable 'Sources' panel under each reply showing the cited chunks with scores.",
          "Keep conversation state per session; new question = new retrieval (stateless RAG is fine; multi-turn RAG is a stretch goal).",
        ],
        outcome: "Something you can send to a friend by link — their questions become your next eval cases.",
      },
      {
        name: "Phase 5 — Evaluate, diagnose, iterate",
        timeline: "Week 3, day 3–5",
        tasks: [
          "Run your 15–20 eval questions through the system; score retrieval hit rate (right chunk in top-3?) and answer faithfulness (correct per the source?).",
          "Diagnose failures in this order: bad chunk boundaries → wrong embedding model for your language → k too small → prompt leaking context. Change ONE thing per experiment and re-run the set.",
          "Write a short README: architecture diagram, eval results table, known limitations. This document is the difference between 'a demo' and 'a project'.",
        ],
        outcome: "A README with numbers, and a system whose failure modes you can name.",
      },
    ],
    stretch: [
      "Add hybrid search: BM25 keyword search blended with vector similarity",
      "Add a reranker (cross-encoder) on top of top-10 retrieval before prompting",
      "Index your regional language documents and compare chunk quality",
      "Swap the vector DB for Qdrant/LanceDB and measure retrieval speed",
      "Add a 'no reliable source' confidence threshold using retrieval scores",
    ],
    outcome: "An assistant that answers real questions from real documents with citations — the single most requested AI feature in industry today.",
  },

  // ———————————————————————————————————————— 4 · ADVANCED
  {
    id: "multi-agent-researcher",
    title: "Multi-Agent Research Assistant",
    tagline: "A planner-researcher-writer agent team with real tools, a ReAct loop and tracing — where 'LLM app' becomes 'LLM system'.",
    difficulty: "Advanced",
    hours: "8–12 hours",
    icon: "agents",
    idea: [
      "One model call answers a question; an *agent* decides which calls to make. This project builds a research assistant that takes a topic like 'compare vector DB pricing models' and decomposes it into sub-questions, uses tools (web search, URL reader, file writer) to gather evidence, tracks what it has learned in structured notes, and produces a cited report. You will implement the ReAct loop from the agents section by hand — no agent framework for v1 — because frameworks hide exactly the parts you need to understand first.",
      "The advanced lesson here is not the tools; it is the *control problem*: stopping conditions, error loops, context blow-up from long tool outputs, and how to make an unreliable component (the model) produce a reliable process (structured state, retries, validation). Every design decision is an eval question in disguise.",
      "You will finish with three cooperating roles — planner, researcher, writer — orchestrated by explicit code, with a trace of every decision you can inspect when it (inevitably) goes off the rails.",
    ],
    build: [
      "A `Tool` interface (name, JSON schema, run function) with three tools: `web_search`, `read_url`, `save_notes`",
      "A hand-rolled ReAct loop: the model emits a thought + tool call; your code executes it and feeds the observation back",
      "A planner step that decomposes the topic into 3–5 sub-questions before any research starts",
      "A researcher agent with a per-sub-question budget (max 6 tool calls) and structured note-taking via `save_notes`",
      "A writer agent that turns notes into a cited markdown report",
      "A JSONL trace log: every thought, call, observation and token count — your debugging lifeline",
    ],
    prereq: [
      "Beginner project #1 done, plus the Agents & Tools course section",
      "Comfortable with JSON mode / function calling in the OpenAI SDK",
      "A search API key (Tavily, Brave or Serper have free tiers) — or swap in a local Wikipedia tool",
    ],
    concepts: [
      "Tool/function calling",
      "The ReAct loop",
      "Planning & decomposition",
      "Stopping criteria & budgets",
      "Structured outputs & validation",
      "Tracing & observability",
      "Failure loops & guardrails",
    ],
    stack: [
      { name: "Python", role: "everything, in ~400 lines across 4 files" },
      { name: "openai SDK (JSON mode)", role: "tool-call parsing without a framework" },
      { name: "Tavily / Brave Search API", role: "the web_search tool" },
      { name: "httpx + trafilatura", role: "read_url: fetch a page, extract clean text" },
      { name: "Pydantic", role: "validate every structured output before it touches state" },
    ],
    guide: [
      {
        title: "Define the Tool interface and the three tools",
        body: [
          "Create `tools.py`: a `Tool` dataclass with `name`, `description`, `parameters` (JSON schema) and `run(args) -> str`. The description and schema are prompts — the model chooses tools by reading them, so write them like you'd write a prompt: say what the tool is *for*, not just what it does.",
          "Implement `web_search` (API call, return top 5 title+url+snippet), `read_url` (fetch, extract main text, truncate to ~4000 chars) and `save_notes` (append {sub_question, content, source_url} to a JSON file and echo 'saved').",
          "Test each tool from a REPL before any model sees it. Agents amplify tool bugs into chaos.",
        ],
        tip: "Truncate tool outputs. A single 40k-token webpage can consume your whole context budget in one observation — the most common agent death.",
      },
      {
        title: "Get one reliable structured tool-call from the model",
        body: [
          "Write `llm(messages) -> dict` that calls the model with JSON mode and validates the response with Pydantic against: `{thought: str, tool: str, args: object} | {thought: str, final_answer: str}`.",
          "Handle the failure modes deliberately: invalid JSON → retry once with the error appended; unknown tool → return an observation saying so. Each recovery is itself a message in the loop, so the model learns from its own mistakes.",
        ],
        tip: "Validate, don't trust. A single `.model_validate()` call now saves you hours of 'why did it call save_notes with no args' debugging later.",
      },
      {
        title: "Build the ReAct loop for one sub-question",
        body: [
          "The loop: build messages = [system: 'You are a research agent…', user: sub-question] → call model → if tool call: execute, append assistant message + tool-result message, continue; if final_answer: stop.",
          "Add the budget: hard max 6 tool calls and ~15 loop turns per sub-question; when hit, force a final answer with 'Summarise what you have so far, and state what you could not verify.'",
          "Run it on 'What is the context window of gpt-4o-mini?' and watch it search, read, and answer. Log every step to `trace.jsonl` as JSON lines.",
        ],
        tip: "When the agent loops (same tool, same args, repeatedly), the fix is almost always: the observation doesn't clearly say 'this failed, try differently'. Make failure messages actionable.",
      },
      {
        title: "Add the planner that decomposes the topic",
        body: [
          "A separate one-shot call with its own system prompt: 'Decompose this research topic into 3–5 independent, answerable sub-questions. JSON list only.' Validate with Pydantic; retry on failure.",
          "Give the planner the tool list as context ('you have web search and URL reading available') so it asks answerable questions, and store the plan in state.",
          "Test decomposition quality on 3 topics. Bad plans (overlapping questions, one giant question) doom everything downstream — spend real time here.",
        ],
      },
      {
        title: "Orchestrate researcher runs per sub-question",
        body: [
          "For each planned sub-question, run a fresh ReAct loop (fresh message history — no cross-contamination between topics), each writing notes via `save_notes` tagged with its sub-question.",
          "Budget globally too: cap total tool calls per run (e.g. 30) and total tokens (count from responses). Log both to the trace. This is what turns 'an agent ran' into 'an agent ran *within* constraints'.",
        ],
        tip: "Fresh context per sub-question is the single biggest reliability win. Long shared histories are where agents start hallucinating their own earlier findings.",
      },
      {
        title: "The writer: notes → cited report",
        body: [
          "Collect all notes + source URLs. One call with a writer system prompt: 'Write a markdown report from ONLY these notes; cite every paragraph as [S1], [S2]…; add a 'Limitations' section listing what could not be verified.'",
          "Structure the input notes per sub-question with their sources. Post-process citations so dead references get flagged (you'll be surprised how often the model invents [S7] that doesn't exist).",
        ],
      },
      {
        title: "Add tracing + a run report",
        body: [
          "Make every log entry: {ts, agent, thought, tool, args_summary, tokens_in, tokens_out, latency}. At run end, print a summary: total calls, tokens, cost estimate (reuse your calculator from project #2), sub-questions answered vs skipped.",
          "Re-run the same topic 3 times and diff the reports — variance you can see is the beginning of evaluation thinking.",
        ],
        tip: "This JSONL trace is exactly what tools like LangSmith/Langfuse give you in production. You've now built the primitive; adopting those later will feel natural instead of magical.",
      },
      {
        title: "Guardrails and the off-switch",
        body: [
          "Add the failure catalogue: unknown tool (handled), tool exception (observation = 'tool failed: …'), budget exceeded (forced final), infinite loop (detect repeated identical tool+args twice in a row → break).",
          "Add one *content* guardrail: if a `read_url` returns >4000 chars, summarise-to-4000 via the model instead of truncating blindly — truncation loses exactly the evidence you searched for.",
        ],
      },
      {
        title: "Give the writer eyes: a reflection pass",
        body: [
          "After the report draft, one more model call: 'List claims in this report missing citations or unsupported by the notes.' Feed its output back for one revision pass. Measure: how many unsupported claims before vs after?",
          "You've just implemented an eval-judge inside your own system — the same pattern the evals section teaches, now load-bearing.",
        ],
        tip: "Stop here and appreciate the architecture: planner → budgeted researchers → writer → judge. You've built, by hand, what most 'agent framework' demos hide. Frameworks will now be tools you choose deliberately, not magic.",
      },
    ],
    stretch: [
      "Parallelise the researcher runs (asyncio) and measure wall-clock improvement",
      "Add a 4th tool: `python_repl` so the agent can compute (classic paper-clip risk: cap execution time)",
      "Swap the model for a local one via Ollama and compare reliability at zero cost",
      "Add a memory file between runs so repeated topics start from prior notes",
      "Port the loop to a framework (LangGraph) and reflect on what got simpler and what got hidden",
    ],
    outcome: "A working three-role agent system with tools, budgets, guardrails and a full trace log — and the judgement to know when agents are the wrong tool.",
  },

  // ———————————————————————————————————————— 5 · ADVANCED
  {
    id: "lora-finetune-evals",
    title: "Fine-Tune a Model with LoRA + Eval Harness",
    tagline: "Take an open model, teach it your domain with LoRA, and prove the improvement with an automated eval suite — the full adaptation loop.",
    difficulty: "Advanced",
    hours: "10–14 hours (mostly training/benchmark time)",
    icon: "lora",
    idea: [
      "Prompting shapes behaviour for one request; fine-tuning shapes it forever. This project walks the complete adaptation loop from the fine-tuning section: curate a dataset, train LoRA adapters on an open model (runnable on a free Colab T4 or any 8GB+ GPU), merge or load the adapter, and then — the part most tutorials skip — *prove* it worked with a structured eval harness including an LLM-as-judge.",
      "The pairing of training with evaluation is what makes this advanced. Anyone can run a training script; engineering is demonstrating that the fine-tuned model beats the base model on *your* metric while not regressing on general ability — and knowing when fine-tuning was the wrong tool entirely.",
      "Choose a narrow, style-heavy domain where LoRA shines: a support agent that answers in your company's strict format, a teacher that always responds with Socratic questions, a model that emits a specific JSON schema — behaviour you can't reliably prompt into existence.",
    ],
    build: [
      "A curated instruction dataset (~500–1,000 examples) with a train/validation split",
      "A LoRA fine-tune of a small open model (e.g. Llama/Qwen/Gemma family, 3B–8B) via PEFT + TRL",
      "Loss curves and a visible train/val gap you can interpret",
      "An eval harness: 30 held-out prompts scored by (a) a rule-based checker and (b) an LLM judge with a rubric",
      "A before/after results table: base vs LoRA on your task + on general tasks (regression check)",
      "The adapter served locally (Ollama or vLLM) so friends can try it",
    ],
    prereq: [
      "Fine-tuning & Alignment course section (LoRA, adapters, preference data)",
      "A GPU: free Google Colab T4 works for 3B–7B models with QLoRA",
      "Beginner project #1 (you'll reuse the chat loop to serve the model)",
      "Budget mindset: start with ~500 examples — dataset quality beats dataset size",
    ],
    concepts: [
      "Instruction datasets & formatting",
      "LoRA/QLoRA adapters",
      "Train/val split & overfitting",
      "Learning rate & epoch tuning",
      "LLM-as-judge evaluation",
      "Regression testing on general tasks",
      "Serving an adapter",
    ],
    stack: [
      { name: "Google Colab (T4) or local 8GB+ GPU", role: "training without owning hardware" },
      { name: "Hugging Face transformers + PEFT", role: "model + LoRA training" },
      { name: "TRL (SFTTrainer)", role: "supervised fine-tuning loop that just works" },
      { name: "bitsandbytes", role: "4-bit quantization so big models fit small GPUs" },
      { name: "Ollama", role: "serve the merged model locally with one command" },
    ],
    guide: [
      {
        title: "Pick a task a prompt can't already do",
        body: [
          "Define the target behaviour in one sentence with 3 example inputs/outputs. Good: 'always answers in exactly 3 fields: answer, confidence, next_question' or 'speaks only in Socratic questions under 60 words'. Bad: 'knows more about medicine' (that's RAG, not fine-tuning).",
          "Write down how you'll *measure* success before training: e.g. 'format compliance ≥ 95% judged by rules; style rubric score ≥ 4/5 by an LLM judge'.",
        ],
        tip: "The task defines the dataset, the hyperparameters and the eval. If you can't state the task as a measurable behaviour, stop and sharpen it — an hour here saves a week.",
      },
      {
        title: "Build the dataset (the real work)",
        body: [
          "Format: JSONL of `{\"instruction\": ..., \"input\": ..., \"output\": ...}` (Alpaca style) or pure chat messages. Generate seed examples with a strong model from your own prompts, then hand-edit — keep the *outputs* perfectly consistent in format and tone; the model imitates your inconsistencies too.",
          "Aim for 500–1,000 examples. Split 90/10 train/validation — the val set is your overfitting alarm, never train on it.",
          "Diversity check: your inputs should cover easy/hard/edge cases (empty input, off-topic request, hostile phrasing) or the model will only learn the happy path.",
        ],
        tip: "Spend 60% of total project time here. A great dataset on a small model beats a mediocre dataset on a big model, every time, at every cost point.",
      },
      {
        title: "Run the first LoRA training",
        body: [
          "Start from a working notebook (the TRL/PEFT official SFT examples) rather than from an empty file. Load the base model in 4-bit (`bitsandbytes`), attach LoRA config: `r=16, alpha=32, dropout=0.05`, target the attention + MLP linear layers.",
          "Train 2–3 epochs, lr `2e-4` with cosine decay, batch size that fits (use gradient accumulation). Watch loss fall; it should drop fast then plateau.",
          "Save only the adapter (tens of MB, not the full model). This is the artefact you version and share.",
        ],
        tip: "First run's goal is a working pipeline, not a good model. Get the loop end-to-end with 50 examples before scaling up — you'll iterate far faster.",
      },
      {
        title: "Diagnose with the loss curves",
        body: [
          "Compare train vs val loss: val keeps falling → undertrained, add epochs. Val flattens/rises while train falls → overfitting, reduce epochs or add data. Loss never fell → probably a data/format bug (chat template mismatch is the classic).",
          "Try exactly two more configs: lr `1e-4` × 3 epochs, and lr `2e-4` × 2 epochs. Log everything — fine-tuning is experiments, not settings.",
        ],
        tip: "If val loss is weird from step one, check the chat template: the tokenisation of your training examples must match how you'll prompt at inference. One mismatched special token ruins everything subtly.",
      },
      {
        title: "Serve the adapter and talk to it",
        body: [
          "Merge the adapter into the base model, export GGUF (or keep HF format for vLLM), and load in Ollama/any runtime. Wire your chat loop from project #1 to hit the local model instead of an API.",
          "Have 5 people who've never seen the project try it. Collect their prompts verbatim — they are your next eval set and often your next training data.",
        ],
      },
      {
        title: "Build the eval harness (rules first)",
        body: [
          "Create `evals.py`: 30 held-out prompts (not in training or val!). Rule-based checks for the mechanical parts: exact JSON schema compliance, length limits, forbidden phrases, required sections. Rules are deterministic, free and un-cheatable.",
          "Run base model vs fine-tuned on the same prompts, same temperature. Output a table: check × model × pass-rate.",
        ],
        tip: "Hold out a final test set that *you* never look at during development. Evaluating on data you tuned against is the most common self-deception in ML.",
      },
      {
        title: "Add the LLM judge with a rubric",
        body: [
          "For style quality (which rules can't capture), use a strong model as judge with a written rubric: 'Score 1–5 on: follows the persona, answers the actual question, format compliance. Return JSON {score, reason}.' Judge each output against the rubric, blind to which model produced it.",
          "Average judge scores per model; also spot-check 10 judge verdicts by hand — judges have biases (length bias, position bias) you should see with your own eyes.",
        ],
        tip: "Always ask the judge for a *reason* with the score. The reasons become your training-data TODO list: every low-scored output pattern is a dataset fix.",
      },
      {
        title: "Regression check + write the report",
        body: [
          "Run both models on 20 *general* prompts (reasoning, world knowledge, other tasks). A fine-tune that gained format but lost general ability is a regression you must know about — LoRA usually limits this, but verify, don't assume.",
          "Write `REPORT.md`: task definition, dataset stats, configs tried, loss curves, eval tables, known failures, and the honest verdict: was fine-tuning the right tool vs a better prompt + few-shot? This document is portfolio gold — it demonstrates judgement, not just execution.",
        ],
        tip: "If a well-engineered prompt with few-shot examples matches your fine-tuned model, say so in the report. Knowing when *not* to fine-tune is the actual senior skill.",
      },
    ],
    stretch: [
      "Add DPO on top: collect preference pairs from the judge's reasons and train a preference adapter",
      "Train the same dataset on two model sizes and compare quality vs serving cost",
      "Quantize to 4-bit GGUF and measure the quality drop on your eval harness",
      "Automate the whole loop: `make train`, `make eval`, badge in the README updated by a script",
      "Try a different domain and observe which knob mattered (data? epochs? lr?)",
    ],
    outcome: "A fine-tuned open model with a reproducible training pipeline and an eval harness that *proves* the improvement — the complete adapt-then-verify loop used in production teams.",
  },
];

export function findProject(id: string) {
  return projects.find((p) => p.id === id);
}
