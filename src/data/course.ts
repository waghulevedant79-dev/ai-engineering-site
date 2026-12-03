import { Section } from "./types";
import { foundations } from "./steps/foundations";
import { prompting } from "./steps/prompting";
import { rag } from "./steps/rag";
import { finetuning } from "./steps/finetuning";
import { agents } from "./steps/agents";
import { evals } from "./steps/evals";
import { serving } from "./steps/serving";
import { systems } from "./steps/systems";

export const sections: Section[] = [
  {
    id: "foundations",
    num: "01",
    title: "Foundations",
    color: "#fde68a",
    line: "#f59e0b",
    blurb: "Tokens, context windows and the loop every LLM call runs.",
    lessons: foundations,
  },
  {
    id: "prompting",
    num: "02",
    title: "Prompting",
    color: "#ddd6fe",
    line: "#a78bfa",
    blurb: "Examples, reasoning and structured output that survives parsers.",
    lessons: prompting,
  },
  {
    id: "rag",
    num: "03",
    title: "Retrieval & RAG",
    color: "#99f6e4",
    line: "#2dd4bf",
    blurb: "Embeddings, semantic search and the full retrieval-augmented loop.",
    lessons: rag,
  },
  {
    id: "finetuning",
    num: "04",
    title: "Fine-tuning & Alignment",
    color: "#bae6fd",
    line: "#38bdf8",
    blurb: "Pretraining, LoRA adapters and shaping behaviour with preferences.",
    lessons: finetuning,
  },
  {
    id: "agents",
    num: "05",
    title: "Agents & Tools",
    color: "#fecdd3",
    line: "#fb7185",
    blurb: "Tool calls, the ReAct loop and memory that outlives the session.",
    lessons: agents,
  },
  {
    id: "evals",
    num: "06",
    title: "Evals & Observability",
    color: "#a7f3d0",
    line: "#34d399",
    blurb: "Golden sets, LLM judges, traces and catching drift before users do.",
    lessons: evals,
  },
  {
    id: "serving",
    num: "07",
    title: "Serving & Cost",
    color: "#fbcfe8",
    line: "#f472b6",
    blurb: "KV cache, batching, quantization and the token bill nobody read.",
    lessons: serving,
  },
  {
    id: "systems",
    num: "08",
    title: "Whole Systems",
    color: "#c7d2fe",
    line: "#818cf8",
    blurb: "Design a chatbot, a RAG assistant and an agent platform end to end.",
    lessons: systems,
  },
];

export const allLessons = sections.flatMap((s) => s.lessons);
export const lessonCount = allLessons.length;
export const stepCount = allLessons.reduce((n, l) => n + l.steps.length, 0);
export const conceptCount =
  allLessons.reduce((n, l) => n + l.learn.length, 0);

export function findLesson(id: string) {
  return allLessons.find((l) => l.id === id);
}

export function sectionOf(lessonId: string) {
  const s = sections.find((sec) => sec.lessons.some((l) => l.id === lessonId));
  return s ?? sections[0];
}

export function lessonIndexOf(lessonId: string) {
  return allLessons.findIndex((l) => l.id === lessonId);
}

export function nextLessonOf(lessonId: string) {
  const i = lessonIndexOf(lessonId);
  if (i < 0 || i >= allLessons.length - 1) return null;
  return allLessons[i + 1] ?? null;
}

export function prevLessonOf(lessonId: string) {
  const i = lessonIndexOf(lessonId);
  if (i < 0) return null;
  return allLessons[(i - 1 + allLessons.length) % allLessons.length] ?? null;
}
