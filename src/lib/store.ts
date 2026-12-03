"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { findLesson, lessonIndexOf, nextLessonOf } from "@/data/course";
import { findProject } from "@/data/projects";

export type Theme = "light" | "dark";
export type View = "learn" | "projects";

/** discrete zoom stops for the animation stage: 50% → 300% */
export const ZOOM_STEPS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.5, 3];

export interface CourseState {
  theme: Theme;
  /** which top-level view is open: the course (learn) or the projects library */
  view: View;
  /** currently opened project in the projects view (null = project list) */
  activeProject: string | null;
  lessonId: string;
  step: number; // 0-based
  maxStep: Record<string, number>;
  completed: Record<string, boolean>;
  learn: Record<string, boolean[]>;
  recents: string[];
  expanded: Record<string, boolean>;
  /** project guide: which steps are checked off, per project id */
  projDone: Record<string, boolean[]>;
  /** project guide: current step index per project (=== step count → "when you're done" panel) */
  projStep: Record<string, number>;
  paused: boolean;
  replayKey: number;
  searchOpen: boolean;
  /** scene zoom factor: 1 = 100% (fit), >1 zoomed in, <1 zoomed out */
  zoom: number;
  toast: { msg: string; icon: "gear" | "card" | "clipboard" } | null;
  // actions
  setTheme: (t: Theme) => void;
  toggleTheme: () => void;
  setView: (v: View) => void;
  openProject: (id: string) => void;
  closeProject: () => void;
  zoomIn: () => void;
  zoomOut: () => void;
  resetZoom: () => void;
  setZoom: (z: number) => void;
  gotoLesson: (id: string) => void;
  setStep: (n: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  finishLesson: () => void;
  toggleLearn: (lessonId: string, i: number) => void;
  toggleSection: (id: string) => void;
  /** check/uncheck a project guide step (n = total steps, used to init the array) */
  toggleProjDone: (id: string, i: number, n: number) => void;
  setProjStep: (id: string, n: number) => void;
  projStepNext: () => void;
  projStepPrev: () => void;
  togglePaused: () => void;
  replay: () => void;
  setSearchOpen: (v: boolean) => void;
  showToast: (msg: string, icon?: "gear" | "card" | "clipboard") => void;
  clearToast: () => void;
}

export const useCourse = create<CourseState>()(
  persist(
    (set, get) => ({
      theme: "light",
      view: "learn",
      activeProject: null,
      lessonId: "how-llm-answers",
      step: 0,
      maxStep: {},
      completed: {},
      learn: {},
      recents: [],
      expanded: { foundations: true },
      projDone: {},
      projStep: {},
      paused: false,
      replayKey: 0,
      searchOpen: false,
      zoom: 1,
      toast: null,
      setTheme: (t) => set({ theme: t }),
      setView: (v) => set({ view: v, searchOpen: false }),
      openProject: (id) => set({ view: "projects", activeProject: id }),
      closeProject: () => set({ activeProject: null }),
      setZoom: (z) => set({ zoom: Math.min(3, Math.max(0.5, z)) }),
      zoomIn: () => set({ zoom: Math.min(3, ZOOM_STEPS.find((z) => z > get().zoom + 1e-6) ?? 3) }),
      zoomOut: () => set({ zoom: Math.max(0.5, [...ZOOM_STEPS].reverse().find((z) => z < get().zoom - 1e-6) ?? 0.5) }),
      resetZoom: () => set({ zoom: 1 }),
      toggleTheme: () => {
        const next = get().theme === "light" ? "dark" : "light";
        set({ theme: next });
        try {
          localStorage.setItem("ae:theme", JSON.stringify(next));
        } catch {}
      },
      gotoLesson: (id) => {
        const lesson = findLesson(id);
        if (!lesson) return;
        const state = get();
        const saved = state.maxStep[id] ?? 0;
        const idx = lessonIndexOf(id);
        set({
          lessonId: id,
          step: saved < lesson.steps.length ? saved : 0,
          recents: [id, ...state.recents.filter((r) => r !== id)].slice(0, 5),
          expanded: { ...state.expanded, [lesson.section]: true },
          paused: false,
          replayKey: state.replayKey + 1,
        });
        try {
          const w = window as unknown as { history?: { replaceState: (s: unknown, t: string, u: string) => void } };
          w.history?.replaceState(null, "", `#${id}`);
        } catch {}
        void idx;
      },
      setStep: (n) => {
        const { lessonId } = get();
        const lesson = findLesson(lessonId);
        if (!lesson) return;
        const clamped = Math.max(0, Math.min(lesson.steps.length - 1, n));
        const ms = get().maxStep[lessonId] ?? 0;
        set({
          step: clamped,
          maxStep: { ...get().maxStep, [lessonId]: Math.max(ms, clamped) },
          replayKey: get().replayKey + 1,
          paused: false,
        });
      },
      nextStep: () => {
        const { lessonId, step } = get();
        const lesson = findLesson(lessonId);
        if (!lesson) return;
        if (step < lesson.steps.length - 1) {
          get().setStep(step + 1);
        } else {
          get().finishLesson();
        }
      },
      prevStep: () => {
        const { step } = get();
        if (step > 0) get().setStep(step - 1);
      },
      finishLesson: () => {
        const { lessonId } = get();
        const lesson = findLesson(lessonId);
        if (!lesson) return;
        const next = nextLessonOf(lessonId);
        set({
          completed: { ...get().completed, [lessonId]: true },
        });
        // on the final lesson there is nothing to advance to — the step panel
        // shows the "course complete" state and routes to the projects library
        if (next) get().gotoLesson(next.id);
      },
      toggleLearn: (lessonId, i) => {
        const lesson = findLesson(lessonId);
        if (!lesson) return;
        const cur = get().learn[lessonId] ?? lesson.learn.map(() => false);
        const nextArr = [...cur];
        nextArr[i] = !nextArr[i];
        set({ learn: { ...get().learn, [lessonId]: nextArr } });
      },
      toggleSection: (id) =>
        set({ expanded: { ...get().expanded, [id]: !get().expanded[id] } }),
      toggleProjDone: (id, i, n) => {
        const cur = get().projDone[id] ?? Array.from({ length: n }, () => false);
        const nextArr = [...cur];
        while (nextArr.length < n) nextArr.push(false);
        nextArr[i] = !nextArr[i];
        set({ projDone: { ...get().projDone, [id]: nextArr } });
      },
      setProjStep: (id, n) => {
        const p = findProject(id);
        if (!p) return;
        const total = p.guide.length || (p.plan?.length ?? 0);
        const clamped = Math.max(0, Math.min(total, n)); // === total → "when you're done"
        set({ projStep: { ...get().projStep, [id]: clamped } });
      },
      projStepNext: () => {
        const { activeProject, projStep } = get();
        if (!activeProject) return;
        const p = findProject(activeProject);
        if (!p) return;
        const total = p.guide.length || (p.plan?.length ?? 0);
        const cur = projStep[activeProject] ?? 0;
        set({ projStep: { ...projStep, [activeProject]: Math.min(total, cur + 1) } });
      },
      projStepPrev: () => {
        const { activeProject, projStep } = get();
        if (!activeProject) return;
        const cur = projStep[activeProject] ?? 0;
        set({ projStep: { ...projStep, [activeProject]: Math.max(0, cur - 1) } });
      },
      togglePaused: () => set({ paused: !get().paused }),
      replay: () => set({ replayKey: get().replayKey + 1, paused: false }),
      setSearchOpen: (v) => set({ searchOpen: v }),
      showToast: (msg, icon = "gear") => set({ toast: { msg, icon } }),
      clearToast: () => set({ toast: null }),
    }),
    {
      name: "ae:course",
      partialize: (s) => ({
        theme: s.theme,
        lessonId: s.lessonId,
        step: s.step,
        maxStep: s.maxStep,
        completed: s.completed,
        learn: s.learn,
        recents: s.recents,
        expanded: s.expanded,
        projDone: s.projDone,
        projStep: s.projStep,
      }),
    }
  )
);
