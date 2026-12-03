// ————— course content model —————

export type StepBadge = "PROBLEM" | "TECHNIQUE" | "RESULT" | "RECAP";

export interface Step {
  /** short title shown in the right panel; `tl` is the label under the step number */
  title: string;
  badge: StepBadge;
  /** paragraphs; `backticks` become code chips */
  body: string[];
  keyIdea?: string;
  watchOut?: string;
  /** "what changed" bullets; leading "+" or "-" controls the marker colour */
  changed?: string[];
  /** label under the step's number in the bottom timeline (defaults to a short title) */
  tl?: string;
}

export type MetricTone = "neutral" | "good" | "bad" | "warn" | undefined;

export interface Metric {
  id: string;
  label: string;
  icon: "users" | "req" | "clock" | "warn" | "server" | "bolt" | "coins" | "chip" | "doc" | "spark" | "target" | "cpu";
  /** value per step; "-" = not measured yet */
  values: string[];
  tones?: MetricTone[];
}

export interface LegendItem {
  label: string;
  color: string; // hex for the dot
  hollow?: boolean;
}

export interface Lesson {
  id: string;
  section: string;
  num: string;
  title: string;
  desc: string;
  minutes: number;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  steps: Step[];
  metrics: Metric[];
  legend: LegendItem[];
  learn: string[];
}

export interface Section {
  id: string;
  num: string;
  title: string;
  color: string;
  line: string;
  blurb: string;
  lessons: Lesson[];
}

export interface SceneProps {
  step: number;
  total: number;
  paused: boolean;
  replayKey: number;
}
