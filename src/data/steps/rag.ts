import { Lesson } from "../types";

export const rag: Lesson[] = [
  {
    id: "embeddings",
    section: "rag",
    num: "1",
    title: "Embeddings & Vector Space",
    desc: "How meaning becomes geometry — and why 'close' in vector space means 'similar' in language.",
    minutes: 9,
    difficulty: "Intermediate",
    learn: [
      "What an embedding is and what the dimensions encode",
      "Why similar texts land close together",
      "How cosine similarity scores a pair",
      "What embedding models do and don't understand",
      "Why one model must embed both sides of a search",
    ],
    metrics: [
      { id: "dim", label: "DIMENSIONS", icon: "chip", values: ["1,536", "1,536", "1,536", "1,536", "1,536", "1,536", "1,536", "1,536", "1,536"] },
      { id: "sim", label: "TOP SIMILARITY", icon: "target", values: ["-", "0.91", "0.91", "0.91", "0.86", "0.86", "0.78", "0.78", "0.78"] },
      { id: "pairs", label: "PAIRS COMPARED", icon: "req", values: ["-", "1", "1", "1", "6", "6", "6", "6", "6"] },
      { id: "ms", label: "EMBED TIME", icon: "clock", values: ["-", "23 ms", "23 ms", "23 ms", "48 ms", "48 ms", "61 ms", "61 ms", "61 ms"] },
    ],
    legend: [
      { label: "question", color: "#f43f5e" },
      { label: "matched doc", color: "#10b981" },
      { label: "other docs", color: "#38bdf8" },
    ],
    steps: [
      {
        title: "Computers need numbers to mean things",
        badge: "PROBLEM",
        tl: "Meaning → numbers",
        body: [
          "You want a machine to find every support ticket about 'login failing after update' — including the ones that say 'can't sign in since version 3.2'. No keyword matches between those.",
          "To compare meaning, you first have to turn meaning into numbers a computer can measure. That translation is an embedding.",
        ],
        keyIdea: "An embedding maps text to a point in high-dimensional space so that distance can stand for similarity.",
      },
      {
        title: "A vector with 1,536 numbers",
        badge: "TECHNIQUE",
        tl: "The vector",
        body: [
          "The embedding model reads your text and outputs a fixed-length vector — here `1,536 floats`. Each coordinate is a learned feature: not named things like 'is about dogs', but directions that capture usage patterns.",
          "The output size is fixed. `hi` and a full paragraph become vectors of identical length; the paragraph's meaning is just spread across them differently.",
        ],
        changed: ["+ text → 1,536-dimensional vector in ~23 ms"],
      },
      {
        title: "Same idea, nearby point",
        badge: "TECHNIQUE",
        tl: "Cluster",
        body: [
          "`How do I reset my password?` and `I can't sign in` embed to points that sit almost on top of each other, while `What's your refund policy?` lands far away.",
          "The model was trained on billions of text pairs, and it shaped the space so co-occurring, substitutable language drifts together. Nobody hand-placed these clusters — they emerged from training.",
        ],
        changed: ["+ password/sign-in texts cluster tightly in the space"],
      },
      {
        title: "Cosine similarity measures the angle",
        badge: "TECHNIQUE",
        tl: "Similarity",
        body: [
          "The standard yardstick is `cosine similarity` — the cosine of the angle between two vectors, from `-1` (opposite) through `0` (unrelated) to `1` (same idea).",
          "Password question vs sign-in complaint: `0.91`. Password question vs refund policy: `0.12`. One number, and suddenly 'similar meaning' is sortable.",
        ],
        changed: ["+ cosine(question, doc) computed: 0.91 for the match"],
      },
      {
        title: "Embed the whole library",
        badge: "TECHNIQUE",
        tl: "Index",
        body: [
          "Offline, every document in your corpus is chunked and embedded once, then stored in a vector database that indexes points for fast nearest-neighbour search.",
          "This happens before any user shows up. At query time you embed only the question — one call, milliseconds — and search against the prebuilt index.",
        ],
        changed: ["+ 12,400 doc chunks embedded and indexed offline"],
      },
      {
        title: "Query time: one embed, many comparisons",
        badge: "TECHNIQUE",
        tl: "Search",
        body: [
          "Search embeds the question, then compares it against the index — vector databases use approximate nearest-neighbour tricks to touch only a fraction of the corpus.",
          "A million chunks in tens of milliseconds is normal. The brute-force cosine against every point is only for tiny collections.",
        ],
        changed: ["+ ANN search over 12,400 chunks in 38 ms"],
      },
      {
        title: "The space doesn't know your business",
        badge: "PROBLEM",
        tl: "Limits",
        body: [
          "Embeddings confuse things that use similar language: `premium plan pricing` sits near `premium support pricing` even though they answer different questions. And they know nothing about your docs published last night — unless you embed those too.",
          "Similarity is surface-shaped. Domain precision comes from chunking, metadata filters and reranking — the next lessons.",
        ],
        watchOut: "Embedding similarity is lexical-semantic, not factual. Two texts can be 0.9-similar and give opposite answers.",
      },
      {
        title: "One space, one model",
        badge: "TECHNIQUE",
        tl: "Same model",
        body: [
          "Question and documents must be embedded by the same model — different models produce incompatible spaces, and similarity across them is noise.",
          "Switching embedding models means re-embedding your entire corpus. Pick for quality and dimension, then commit.",
        ],
        changed: ["+ rule: query and corpus embedded by the same model, always"],
      },
      {
        title: "Geometry is the index of meaning",
        badge: "RECAP",
        tl: "Recap",
        body: [
          "Text → vector → geometry: cosine similarity turns 'does this mean the same thing?' into arithmetic you can run at scale.",
          "This one primitive powers semantic search, RAG retrieval, clustering, dedupe and memory — the next lesson puts it to work.",
        ],
        keyIdea: "Embed once offline, embed the query online, compare by cosine — that's the whole trick RAG is built on.",
      },
    ],
  },
  {
    id: "semantic-search",
    section: "rag",
    num: "2",
    title: "Semantic Search",
    desc: "Query in, ranked passages out — chunking, top-k and the knobs that decide what the model gets to read.",
    minutes: 10,
    difficulty: "Intermediate",
    learn: [
      "Why chunking strategy decides retrieval quality",
      "What top-k really trades off",
      "Hybrid search: vectors + keywords",
      "Metadata filtering before similarity",
      "How to measure retrieval quality at all",
    ],
    metrics: [
      { id: "chunks", label: "CORPUS CHUNKS", icon: "doc", values: ["12,400", "12,400", "12,400", "12,400", "12,400", "412", "412", "412", "412"] },
      { id: "k", label: "TOP-K", icon: "spark", values: ["-", "1", "5", "5", "5", "5", "5", "5", "5"] },
      { id: "hit", label: "HIT @ 5", icon: "target", values: ["-", "61%", "74%", "74%", "79%", "86%", "91%", "93%", "93%"], tones: [undefined, "warn", "warn", "warn", "warn", "good", "good", "good", "good"] },
      { id: "ms", label: "SEARCH TIME", icon: "clock", values: ["-", "9 ms", "14 ms", "14 ms", "14 ms", "11 ms", "12 ms", "13 ms", "13 ms"] },
    ],
    legend: [
      { label: "query", color: "#f43f5e" },
      { label: "top hit", color: "#10b981" },
      { label: "candidate", color: "#38bdf8" },
      { label: "filtered out", color: "#7f8ca0" },
    ],
    steps: [
      {
        title: "A whole document is the wrong unit",
        badge: "PROBLEM",
        tl: "Chunking",
        body: [
          "Embed a 40-page manual as one vector and the result is mush — every page pulls the average somewhere else, and no single vector can represent it all.",
          "Retrieval quality is decided here, before any model call: what you chunk, and how.",
        ],
        keyIdea: "You don't retrieve documents. You retrieve chunks — and the chunk boundaries are a quality knob most teams set once and regret forever.",
      },
      {
        title: "Fixed-size chunks: the blunt default",
        badge: "TECHNIQUE",
        tl: "Fixed size",
        body: [
          "Split every ~500 tokens with ~50 tokens of overlap so sentences at the boundary survive. Embed each chunk separately. The manual becomes 412 chunks.",
          "Crude but effective, and the overlap genuinely matters: without it, answers that straddle a cut get lost.",
        ],
        changed: ["+ 500-token chunks with 50-token overlap → 412 chunks"],
      },
      {
        title: "Top-k: how much context to fetch",
        badge: "TECHNIQUE",
        tl: "Top-k",
        body: [
          "Return the `k` nearest chunks. `k=1` is fast and precise but brittle; `k=5` lifts hit-rate to 74% by letting several good candidates through.",
          "Every extra chunk is also prompt tokens — cost and noise grow with k. 5–10 is the usual working range.",
        ],
        changed: ["+ top-k: 1 → 5, hit rate 61% → 74%"],
      },
      {
        title: "Semantic misses exact identifiers",
        badge: "PROBLEM",
        tl: "Keywords",
        body: [
          "Search `error ECONNRESET` and cosine finds lyrical passages about connection problems — while skipping the one chunk that literally contains `ECONNRESET`. Semantic similarity is fuzzy by design.",
          "Exact tokens, IDs, error codes and SKUs need exact matching. Pure vector search alone will drop them.",
        ],
        watchOut: "If a query contains an identifier, filter or boost by exact match first. Cosine will happily ignore it.",
      },
      {
        title: "Hybrid: run both, merge the ranks",
        badge: "TECHNIQUE",
        tl: "Hybrid",
        body: [
          "Run vector search and keyword search (BM25) in parallel, then merge — often with reciprocal rank fusion: `score = Σ 1/(60 + rank)`. Hit rate climbs to 79%.",
          "Vectors cover paraphrase; keywords cover exact tokens. The union covers the query better than either alone.",
        ],
        changed: ["+ hybrid retrieval (vector + BM25, RRF merge) → 79%"],
      },
      {
        title: "Filter by metadata before scoring",
        badge: "TECHNIQUE",
        tl: "Filters",
        body: [
          "Every chunk carries metadata — product, version, date, access level. Filter first (`version=3.2 AND dept=eng`), then search: 12,400 chunks becomes 412 before any cosine runs.",
          "Filtering is also how you enforce permissions. Never rely on the retriever's ranking to respect access control.",
        ],
        changed: ["+ metadata pre-filter: corpus 12,400 → 412, hit rate 86%"],
        keyIdea: "Filter on metadata, rank on similarity. Two cheap signals stacked beat one clever one.",
      },
      {
        title: "Rerankers: a second, sharper pass",
        badge: "TECHNIQUE",
        tl: "Rerank",
        body: [
          "Over-fetch 25 candidates cheaply, then score each query–chunk pair with a cross-encoder that reads them together, and keep the top 5. Hit rate reaches 93%.",
          "Cross-encoders are slower per pair but vastly more accurate — the standard trick is to be stingy at the top and generous underneath.",
        ],
        changed: ["+ cross-encoder rerank over 25 candidates → 93%"],
      },
      {
        title: "Measure retrieval or guess forever",
        badge: "TECHNIQUE",
        tl: "Evals",
        body: [
          "Collect real queries, label which chunks should be found, and track `hit@k` and `MRR` on every change. Every number in this lesson came from that harness.",
          "Retrieval changes are invisible without it — chunk sizes get 'tuned' by vibes, and nobody notices quality dropped until users complain.",
        ],
        changed: ["+ golden set of 200 queries, hit@5 tracked per change"],
      },
      {
        title: "The retrieval sandwich",
        badge: "RECAP",
        tl: "Recap",
        body: [
          "Chunk well → filter by metadata → hybrid search wide → rerank sharp → hand the top 5 to the model. Hit rate walked from 61% to 93% without touching the LLM.",
          "Most 'the model is bad' complaints are retrieval problems wearing a trench coat. Measure retrieval first.",
        ],
        keyIdea: "Wide then sharp: over-fetch cheaply with hybrid search, spend your precision budget at the reranker.",
      },
    ],
  },
  {
    id: "rag-pipeline",
    section: "rag",
    num: "3",
    title: "The RAG Pipeline",
    desc: "The full loop — index offline, retrieve online, assemble the prompt, answer with citations, and know when it fails.",
    minutes: 13,
    difficulty: "Intermediate",
    learn: [
      "The two halves of RAG: ingestion and query time",
      "How the augmented prompt is actually assembled",
      "Where citations come from and why they matter",
      "The four failure modes: miss, stale, conflict, distractor",
      "What to measure across the whole loop",
    ],
    metrics: [
      { id: "docs", label: "DOCS INDEXED", icon: "doc", values: ["0", "12,400", "12,400", "12,400", "12,400", "12,400", "412", "5", "5", "5", "5", "12,400"] },
      { id: "lat", label: "E2E LATENCY", icon: "clock", values: ["-", "-", "-", "-", "-", "-", "180 ms", "260 ms", "540 ms", "2.9 s", "3.1 s", "3.1 s"] },
      { id: "cite", label: "ANSWER CITED", icon: "target", values: ["-", "-", "-", "-", "-", "-", "-", "-", "-", "100%", "100%", "100%"], tones: [undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, "good", "good", "good"] },
      { id: "cost", label: "COST / QUERY", icon: "coins", values: ["-", "-", "-", "-", "-", "-", "$0.0001", "$0.0001", "$0.0001", "$0.0038", "$0.0038", "$0.0038"] },
    ],
    legend: [
      { label: "ingestion", color: "#a78bfa" },
      { label: "query path", color: "#f43f5e" },
      { label: "retrieved", color: "#fbbf24" },
      { label: "answer", color: "#10b981" },
    ],
    steps: [
      {
        title: "The model knows nothing about your data",
        badge: "PROBLEM",
        tl: "The gap",
        body: [
          "Ask the base model 'what's our refund window for annual plans?' and it either guesses from pretraining-era patterns or invents a policy. Your docs never entered its weights.",
          "RAG closes the gap at query time: find the right passages and hand them to the model with the question. No fine-tuning, answers cite sources, updates are instant.",
        ],
        keyIdea: "RAG = retrieval + generation. The retriever finds evidence; the model reads it and answers. Two systems, one pipeline.",
      },
      {
        title: "Ingestion: the offline half",
        badge: "TECHNIQUE",
        tl: "Ingest",
        body: [
          "Pipes pull documents from their sources — wikis, PDFs, tickets — normalize them, strip boilerplate, chunk to ~500 tokens, and embed each chunk.",
          "This runs on a schedule or on change events. Retrieval quality is decided here, long before any user asks anything.",
        ],
        changed: ["+ 12,400 chunks embedded and stored with metadata"],
      },
      {
        title: "Keep the index fresh",
        badge: "TECHNIQUE",
        tl: "Freshness",
        body: [
          "Docs change constantly. Index on change events, carry `updated_at` in metadata, and tombstone deletions — a deleted doc must vanish from answers, not linger as a zombie chunk.",
          "Stale retrieval is the quiet RAG killer: confidently wrong because the pipeline answered from last quarter.",
        ],
        changed: ["+ change-event sync + tombstones for deletions"],
      },
      {
        title: "Query time begins: embed the question",
        badge: "TECHNIQUE",
        tl: "Embed",
        body: [
          "A user asks `What's the refund window for annual plans?`. The pipeline embeds the question with the same model used for the corpus — 23 ms.",
          "Optionally rewrite first: expand 'it' from chat history, extract filters like product=annual. Query understanding is cheap and pays for itself.",
        ],
        changed: ["+ query embedded (23 ms) with corpus-consistent model"],
      },
      {
        title: "Retrieve with filters + hybrid",
        badge: "TECHNIQUE",
        tl: "Retrieve",
        body: [
          "Metadata filter `product=annual`, hybrid search over the filtered corpus, rerank the top 25 with a cross-encoder, keep 5. Total retrieval time 180 ms.",
          "You saw these pieces as separate lessons — here they click together into one call path.",
        ],
        changed: ["+ hybrid + filter + rerank → 5 chunks, 180 ms"],
      },
      {
        title: "Guard the context budget",
        badge: "TECHNIQUE",
        tl: "Budget",
        body: [
          "5 chunks at ~600 tokens is 3,000 tokens of evidence. That plus system prompt and question fits comfortably — but log the arithmetic; windows fill faster than intuition says.",
          "If retrieval returns junk, budget is wasted twice: you pay for it and the model reads it.",
        ],
        changed: ["+ context assembled: 3,000 evidence tokens of 8,192"],
      },
      {
        title: "Assemble the augmented prompt",
        badge: "TECHNIQUE",
        tl: "Assemble",
        body: [
          "The prompt gets explicit structure: system rules first, then numbered evidence blocks `[1]…[5]` each with source and date, then the question.",
          "Numbering isn't decoration — it gives the model a handle to cite, and gives you a trace of exactly which chunk produced which claim.",
        ],
        changed: ["+ numbered evidence blocks [1]-[5] placed above the question"],
      },
      {
        title: "Generate with the evidence in view",
        badge: "TECHNIQUE",
        tl: "Generate",
        body: [
          "The model answers from the numbered blocks and tags every claim: `Refund window is 14 days [2]`. Generation takes ~2.4 s for 180 tokens.",
          "When evidence conflicts, the prompt tells it to say so and cite both sides — surfacing conflicts beats silently picking one.",
        ],
        changed: ["+ answer streams with inline citations [2]"],
      },
      {
        title: "Citations are the product",
        badge: "RESULT",
        tl: "Citations",
        body: [
          "Every claim carries a chunk reference the UI can resolve to a highlighted source. Users check instead of trust, and support stops fielding 'where did that come from?' tickets.",
          "Citations also give you eval hooks: you can measure whether cited chunks actually contain the answer.",
        ],
        keyIdea: "An answer without a citation is a guess with formatting. Citation coverage is a product requirement, not a nice-to-have.",
      },
      {
        title: "Know when retrieval missed",
        badge: "PROBLEM",
        tl: "No answer",
        body: [
          "Some queries retrieve nothing relevant — best similarity 0.41, clearly below your floor. The pipeline should say `I don't find this in our docs`, not force the model to improvise.",
          "A threshold on top similarity plus an 'answer only from evidence' rule converts hallucination into an honest miss you can route to a human.",
        ],
        watchOut: "A retrieval pipeline without a 'not found' path is a hallucination pipeline with extra steps.",
      },
      {
        title: "Evaluate the loop, not the model",
        badge: "TECHNIQUE",
        tl: "Evals",
        body: [
          "Measure both halves separately: retrieval `hit@5` on a golden query set, answer quality on pairs where retrieval succeeded. Add a spot-check for faithfulness: does every claim trace to its cited chunk?",
          "When quality drops, this split tells you instantly whether to blame the retriever or the generator.",
        ],
        changed: ["+ evals: retrieval hit@5, answer quality, faithfulness spot-checks"],
      },
      {
        title: "The whole loop, end to end",
        badge: "RECAP",
        tl: "Recap",
        body: [
          "Offline: ingest → chunk → embed → index, kept fresh by change events. Online: embed → filter → hybrid search → rerank → assemble → generate → cite, with an honest escape hatch when nothing matches.",
          "3.1 s and $0.0038 per query end to end — retrieval is the cheap part; generation is the bill.",
        ],
        keyIdea: "RAG is a systems project: freshness, budgeting, citations and evals matter as much as the embedding model you picked.",
      },
    ],
  },
];
