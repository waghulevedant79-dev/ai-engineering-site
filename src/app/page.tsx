"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import { Menu, Folder } from "lucide-react";
import { TopNav } from "@/components/course/TopNav";
import { CourseTree } from "@/components/course/CourseTree";
import { LessonStage } from "@/components/course/LessonStage";
import { StepPanel } from "@/components/course/StepPanel";
import { ProjectsView } from "@/components/projects/ProjectsView";
import { SiteFooter } from "@/components/course/SiteFooter";
import { SearchModal } from "@/components/course/SearchModal";
import { Toast } from "@/components/course/Toast";
import { useCourse } from "@/lib/store";
import { UI } from "@/lib/ui";
import { findLesson, lessonIndexOf, lessonCount, sections } from "@/data/course";
import { Lesson } from "@/data/types";

const emptySubscribe = () => () => {};
/** false on the server + first paint, true after hydration — no setState needed */
const useMounted = () => useSyncExternalStore(emptySubscribe, () => true, () => false);

export default function Page() {
  const mounted = useMounted();
  const [mobileOpen, setMobileOpen] = useState(false);
  const {
    theme,
    view,
    lessonId,
    step,
    gotoLesson,
    nextStep,
    prevStep,
    togglePaused,
    replay,
    setSearchOpen,
    searchOpen,
    toggleSection,
    showToast,
    zoomIn,
    zoomOut,
    resetZoom,
    projStepNext,
    projStepPrev,
  } = useCourse();

  // apply theme to <html>
  useEffect(() => {
    if (!mounted) return;
    if (theme === "dark") document.documentElement.dataset.theme = "dark";
    else delete document.documentElement.dataset.theme;
  }, [theme, mounted]);

  // deep link: #lesson-id on first load (after persist rehydration)
  useEffect(() => {
    if (!mounted) return;
    const applyHash = () => {
      const hash = window.location.hash.replace("#", "");
      if (hash && findLesson(hash)) gotoLesson(hash);
    };
    if (useCourse.persist.hasHydrated()) {
      applyHash();
    } else {
      const unsub = useCourse.persist.onFinishHydration(() => applyHash());
      return unsub;
    }
  }, [mounted, gotoLesson]);

  // keyboard shortcuts (course view only)
  useEffect(() => {
    if (!mounted) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing = target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(!useCourse.getState().searchOpen);
        return;
      }
      if (useCourse.getState().view === "projects") {
        // project guide: ← / → step through the guide (ignored while typing or on a focused button)
        if (typing) return;
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          const interactive = target.closest("button, a, [role='button'], [role='link'], select, summary");
          if (interactive) return;
          e.preventDefault();
          if (e.key === "ArrowRight") projStepNext();
          else projStepPrev();
        }
        return;
      }
      if (useCourse.getState().view !== "learn") return;
      if (typing) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      // Enter / Space belong to the focused button or link — never hijack them
      if (e.key === "Enter" || e.key === " ") {
        const interactive = target.closest("button, a, [role='button'], [role='link'], select, summary");
        if (interactive) return;
      }
      if (e.key === "ArrowRight" || e.key === "Enter") {
        e.preventDefault();
        nextStep();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        prevStep();
      } else if (e.key === " ") {
        e.preventDefault();
        togglePaused();
      } else if (e.key.toLowerCase() === "r") {
        replay();
      } else if (e.key === "+" || e.key === "=") {
        e.preventDefault();
        zoomIn();
      } else if (e.key === "-" || e.key === "_") {
        e.preventDefault();
        zoomOut();
      } else if (e.key === "0") {
        resetZoom();
      } else if (e.key === "Escape") {
        if (searchOpen) setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mounted, nextStep, prevStep, togglePaused, replay, searchOpen, setSearchOpen, zoomIn, zoomOut, resetZoom, projStepNext, projStepPrev]);

  const lesson = findLesson(lessonId) ?? sections[0].lessons[0];
  const sec = sections.find((s) => s.lessons.some((l) => l.id === lesson.id)) ?? sections[0];
  const lessonNum = sec.lessons.findIndex((l) => l.id === lesson.id) + 1;

  // scroll active lesson into view in the tree
  useEffect(() => {
    if (!mounted) return;
    const el = document.getElementById(`tree-${lesson.id}`);
    el?.scrollIntoView({ block: "nearest" });
  }, [lesson.id, mounted]);

  if (!mounted) {
    return (
      <main className="min-h-screen grid place-items-center bg-[var(--paper)]">
        <div className="flex items-center gap-3 text-[var(--muted)]">
          <span className="w-5 h-5 rounded-full border-2 border-[var(--line-strong)] border-t-[var(--brand)] animate-spin" />
          <span className="text-[13px] font-semibold">{UI.loading}</span>
        </div>
      </main>
    );
  }

  // ————— view body: projects library OR learn studio (footer + overlays shared below) —————
  const body =
    view === "projects" ? (
      <div className="flex-1 lg:min-h-0 flex">
        <ProjectsView />
      </div>
    ) : (
      // learn view — mobile: everything stacks and the page scrolls · lg+: fixed three-column studio
      <div className="flex-1 lg:min-h-0 flex flex-col lg:flex-row gap-2.5 px-2.5 sm:px-3 pb-4 lg:pb-2.5">
        {/* mobile course toggle + panel */}
        <MobileCourseTree open={mobileOpen} setOpen={setMobileOpen} />

        <CourseTree />
        <LessonStage
          lesson={lesson}
          sectionNum={sec.num}
          sectionTitle={sec.title}
          lessonNum={lessonNum}
          totalInSection={sec.lessons.length}
        />
        <StepPanel lesson={lesson} sectionTitle={sec.title} />
        <MobileStepBar lesson={lesson} />
      </div>
    );

  return (
    <main className="min-h-screen lg:h-screen lg:overflow-hidden flex flex-col bg-[var(--paper)] overflow-x-clip">
      <TopNav />
      {body}
      {/* feedback footer — one slim strip under both views (flex-none: desktop main area shrinks by its height) */}
      <SiteFooter />
      <SearchModal />
      <Toast />
    </main>
  );
}

function MobileCourseTree({ open, setOpen }: { open: boolean; setOpen: (v: boolean) => void }) {
  const { lessonId, gotoLesson, expanded, toggleSection, completed } = useCourse();
  const next = sections.flatMap((s) => s.lessons)[
    (sections.flatMap((s) => s.lessons).findIndex((l) => l.id === lessonId) + 1) %
      sections.flatMap((s) => s.lessons).length
  ];

  return (
    <div className="lg:hidden shrink-0 flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <button
          onClick={() => setOpen(!open)}
          className="card-surface flex items-center gap-2 px-3.5 h-9 text-[12px] font-bold cursor-pointer"
        >
          <Menu size={14} /> {UI.course}
        </button>
        <div className="card-surface flex-1 flex items-center gap-2 px-3 h-9 min-w-0">
          <Folder size={13} className="text-[var(--muted-2)] shrink-0" />
          <span className="text-[11px] font-bold truncate">{findLesson(lessonId)?.title}</span>
        </div>
        <button
          onClick={() => next && gotoLesson(next.id)}
          className="card-surface px-3.5 h-9 text-[12px] font-bold cursor-pointer shrink-0"
          aria-label="Next lesson"
        >
          {UI.nextShort}
        </button>
      </div>
      {open && (
        <div className="card-surface max-h-[42vh] overflow-y-auto scroll-thin p-2.5">
          {sections.map((sec) => {
            const isOpen = expanded[sec.id] ?? false;
            return (
              <div key={sec.id}>
                <button
                  onClick={() => toggleSection(sec.id)}
                  className="w-full flex items-center gap-2 rounded-[9px] px-1.5 py-2 cursor-pointer"
                >
                  <span
                    className="grid place-items-center w-6 h-6 rounded-lg border border-[var(--line-strong)]"
                    style={{ background: sec.color }}
                  >
                    <Folder size={13} />
                  </span>
                  <span className="text-[12px] font-semibold text-[var(--ink)] flex-1 text-left">
                    {sec.num}. {sec.title}
                  </span>
                  <span className="text-[11px] font-bold text-[var(--muted-2)]">
                    {sec.lessons.filter((l) => completed[l.id]).length}/{sec.lessons.length}
                  </span>
                </button>
                {isOpen &&
                  sec.lessons.map((l) => (
                    <button
                      key={l.id}
                      id={`tree-${l.id}`}
                      onClick={() => {
                        gotoLesson(l.id);
                        setOpen(false);
                      }}
                      className={`w-full text-left rounded-[9px] px-3 py-2 ml-4 text-[11.5px] cursor-pointer ${
                        l.id === lessonId
                          ? "bg-[var(--brand-tile)] border border-[var(--brand-tile-line)] font-bold"
                          : "border border-transparent font-medium text-[var(--ink-2)]"
                      }`}
                    >
                      {l.title}
                    </button>
                  ))}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/** phones: sticky Back · Step X / N · Next bar — step through while the diagram stays in view */
function MobileStepBar({ lesson }: { lesson: Lesson }) {
  const { step, nextStep, prevStep, finishLesson, setView } = useCourse();
  const n = lesson.steps.length;
  const cur = lesson.steps[step];
  const isLastLesson = lessonIndexOf(lesson.id) === lessonCount - 1;
  const courseDone = isLastLesson && step === n - 1;

  return (
    <div className="lg:hidden sticky bottom-0 z-30 -mx-2.5 px-2.5 pb-2 pt-1 bg-gradient-to-t from-[var(--paper)] via-[var(--paper)]/95 to-transparent">
      <div className="card-surface flex items-center gap-2 p-2 shadow-[var(--pop-shadow)]">
        <button
          onClick={prevStep}
          disabled={step === 0}
          className="flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--card-2)] px-4 h-11 text-[13px] font-semibold text-[var(--muted)] disabled:opacity-40 disabled:cursor-not-allowed hover:enabled:border-[var(--edge)] transition-all cursor-pointer shrink-0"
        >
          ← Back
        </button>
        <div className="flex-1 min-w-0 text-center leading-tight">
          <div className="text-[11px] font-bold tracking-wider text-[var(--muted-2)] uppercase">
            Step {step + 1} / {n}
          </div>
          <div className="text-[12px] font-bold text-[var(--ink)] truncate">{cur.tl ?? cur.title}</div>
        </div>
        <button
          onClick={() => {
            if (courseDone) {
              finishLesson();
              setView("projects");
            } else {
              nextStep();
            }
          }}
          className={`flex items-center justify-center gap-1.5 rounded-xl px-4 h-11 text-[13px] font-bold text-white shadow-[var(--pop-shadow-ink)] active:brightness-95 transition-all cursor-pointer min-w-[112px] ${
            courseDone
              ? "bg-gradient-to-r from-[var(--violet-deep)] to-[var(--brand)]"
              : "bg-gradient-to-r from-[var(--brand)] to-[var(--brand-2)]"
          }`}
        >
          <span className="truncate">{courseDone ? UI.courseComplete : UI.nextShort}</span>
        </button>
      </div>
    </div>
  );
}