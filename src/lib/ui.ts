/**
 * All static UI chrome strings (English) in one place — tweak text here
 * without touching the components. Course content lives in src/data/steps.
 */
export const UI = {
  // top navigation
  navLearn: "Learn",
  navProjects: "Projects",
  searchPlaceholder: "Search lessons & concepts…",
  navSearch: "Search the course",

  // search modal
  searchModalPlaceholder: "Search lessons, concepts, systems…",
  searchEsc: "ESC",
  searchRecent: "RECENT",
  searchDone: "done",
  searchSteps: "steps",
  searchNoMatch: "No lessons match “{q}” — try tokens, RAG, agents, evals…",
  searchFooter: "{l} lessons · {s} steps · {c} concepts",
  searchContinueAt: "Continue at step {n}: {t}",
  searchCompleted: "Completed — review any step",
  searchYouAreAt: "You're at step {n}",

  // course tree
  course: "Course",
  progress: "PROGRESS",
  comingSoon: "COMING SOON",
  comingSoonTag: "v2 · next version",
  agenticTitle: "Agentic AI",
  agenticBlurb: "Multi-agent systems, planning, memory & tool ecosystems.",
  genaiTitle: "Generative AI",
  genaiBlurb: "Images, video & audio generation with diffusion models.",
  soonAgentic: "Agentic AI is coming soon — this first version is all about AI Engineering.",
  soonGenAI: "Generative AI is coming soon — this first version is all about AI Engineering.",

  // lesson stage
  loading: "loading the course…",
  min: "min",
  steps: "steps",
  inThisLesson: "IN THIS LESSON",
  replay: "Replay",
  pause: "Pause",
  resume: "Resume",
  replayAria: "Replay animation",
  zoomIn: "Zoom in (+)",
  zoomOut: "Zoom out (−)",
  zoomReset: "Reset zoom (0)",
  zoomFit: "Fit to container",
  fullscreen: "Fullscreen diagram",
  rotateHint: "Rotate your phone for a bigger view",

  // step panel
  keyIdea: "KEY IDEA",
  watchOut: "WATCH OUT",
  whatChanged: "WHAT CHANGED",
  back: "Back",
  nextLesson: "Next lesson",
  courseComplete: "Course complete 🎉",
  nextShort: "Next ›",
  youllLearn: "YOU'LL LEARN",

  // projects view
  projectsKicker: "PROJECT LIBRARY",
  projectsTitle: "Learn by building",
  projectsSubtitle:
    "Five guided projects that turn the course into real, working things on your machine — every step written out, nothing skipped.",
  filterAll: "All",
  projectsBack: "All projects",
  openProject: "Open project guide",
  projSteps: "steps",
  projIdea: "THE IDEA",
  projBuild: "WHAT YOU'LL BUILD",
  projPrereq: "BEFORE YOU START",
  projConcepts: "CONCEPTS THIS PRACTICES",
  projStack: "TOOLS & STACK",
  projGuide: "STEP-BY-STEP GUIDE",
  projPlan: "EXECUTION PLAN",
  projStretch: "LEVEL IT UP",
  projTip: "TIP",
  projOutcome: "You'll have",
  projPlanNote:
    "This one ships as an idea + execution plan: the goal, the phases and the order of work are all here — the detailed walkthrough becomes its own guide in the next release.",
  projStepsTab: "Steps",
  projOverviewTab: "Overview",
  projOverview: "OVERVIEW",
  projWhenDone: "WHEN YOU'RE DONE",
  projNextProject: "NEXT PROJECT",
  projOpen: "Open",
  projDone: "done",
  projProgress: "PROGRESS",
  projStepOf: "Step",
  projOf: "of",
  projGoDone: "When you're done",
} as const;

/** substitute {placeholders} inside UI strings */
export function fmt(tpl: string, vars: Record<string, string | number>): string {
  return tpl.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ""));
}
