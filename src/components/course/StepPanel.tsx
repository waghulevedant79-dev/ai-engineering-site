"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  ArrowLeft,
  Sparkles,
  AlertTriangle,
  Plus,
  Minus,
  CheckSquare,
  Square,
  ChevronDown,
  PartyPopper,
} from "lucide-react";
import { Lesson, Step } from "@/data/types";
import { lessonIndexOf, lessonCount } from "@/data/course";
import { useCourse } from "@/lib/store";
import { UI } from "@/lib/ui";

const BADGE_TONES: Record<Step["badge"], { color: string; bg: string; border: string }> = {
  PROBLEM: { color: "var(--danger)", bg: "var(--rust-tile)", border: "var(--rust-tile-line)" },
  TECHNIQUE: { color: "var(--info)", bg: "var(--blue)", border: "var(--line)" },
  RESULT: { color: "var(--ok-deep)", bg: "var(--green-tile)", border: "var(--green-tile-line)" },
  RECAP: { color: "var(--violet-deep)", bg: "var(--violet-tile)", border: "var(--violet-tile-line)" },
};

/** renders text with `backtick` spans as code chips — chips wrap, never force wide lines */
function CodeText({ text }: { text: string }) {
  const parts = text.split("`");
  return (
    <>
      {parts.map((p, i) =>
        i % 2 === 1 ? (
          <code
            key={i}
            className="bg-[var(--card-2)] border border-[var(--line)] rounded-md px-1 py-[1px] text-[11.5px] font-semibold text-[var(--brand-deep)] break-words [overflow-wrap:anywhere]"
            style={{ fontFamily: "var(--font-jbmono), ui-monospace, monospace" }}
          >
            {p}
          </code>
        ) : (
          <React.Fragment key={i}>{p}</React.Fragment>
        )
      )}
    </>
  );
}

export function StepPanel({ lesson, sectionTitle }: { lesson: Lesson; sectionTitle: string }) {
  const { step, nextStep, prevStep, learn, toggleLearn, finishLesson, setView } = useCourse();
  const ui = UI;
  // "You'll learn" starts collapsed so the Key Idea / Watch out cards fit on screen
  const [learnOpen, setLearnOpen] = useState(false);
  const st = lesson.steps[step];
  const n = lesson.steps.length;
  const nextTitle = step < n - 1 ? lesson.steps[step + 1].tl ?? lesson.steps[step + 1].title : "";
  const checked = learn[lesson.id] ?? lesson.learn.map(() => false);
  const tone = BADGE_TONES[st.badge];

  // last step of the last lesson → course is finished, offer the projects library
  const isLastLesson = lessonIndexOf(lesson.id) === lessonCount - 1;
  const courseDone = isLastLesson && step === n - 1;

  const onNext = () => {
    if (courseDone) {
      finishLesson();
      setView("projects");
    } else {
      nextStep();
    }
  };

  return (
    <aside className="w-full lg:w-[300px] shrink-0 flex flex-col gap-2 lg:h-full lg:min-h-0">
      <div className="card-surface p-4 flex flex-col lg:flex-1 lg:min-h-0">
        {/* scrollable step content (desktop); buttons stay pinned below */}
        <div className="lg:flex-1 lg:min-h-0 lg:overflow-y-auto scroll-thin">
          <div className="flex items-center justify-between mb-2">
            <span className="font-display text-[11px] font-bold tracking-wide text-[var(--muted)]">STEP {step + 1} / {n}</span>
            <span
              className="rounded-full border px-2.5 h-6 grid place-items-center text-[11px] font-bold tracking-wide"
              style={{ color: tone.color, borderColor: tone.border, background: tone.bg }}
            >
              {st.badge}
            </span>
          </div>

          <h2 className="font-display text-[16.5px] font-bold leading-snug text-[var(--ink)]">{st.title}</h2>

          <div className="flex flex-col gap-2.5 mt-3 text-[13px] leading-relaxed text-[var(--ink-2)]">
            {st.body.map((p, i) => (
              <p key={i} className="anim-slide" style={{ animationDelay: `${i * 60}ms` }}>
                <CodeText text={p} />
              </p>
            ))}
          </div>

          {st.keyIdea && (
            <div className="mt-3 rounded-xl border border-[var(--violet-tile-line)] bg-[var(--violet-tile)] p-3 anim-pop" key={`ki-${step}`}>
              <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[var(--violet-deep)] mb-1.5">
                <span className="grid place-items-center w-[18px] h-[18px] rounded-md bg-[var(--violet)]">
                  <Sparkles size={11} className="text-[var(--violet-deep)]" />
                </span>
                {ui.keyIdea}
              </div>
              <p className="text-[12.5px] leading-relaxed text-[var(--ink)] font-medium">
                <CodeText text={st.keyIdea} />
              </p>
            </div>
          )}

          {st.watchOut && (
            <div className="mt-3 rounded-xl border border-[var(--rust-tile-line)] bg-[var(--rust-tile)] p-3 anim-pop" key={`wo-${step}`}>
              <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[var(--danger)] mb-1.5">
                <span className="grid place-items-center w-[18px] h-[18px] rounded-md bg-[var(--rust)]">
                  <AlertTriangle size={11} className="text-white" />
                </span>
                {ui.watchOut}
              </div>
              <p className="text-[12.5px] leading-relaxed text-[var(--ink)] font-medium">
                <CodeText text={st.watchOut} />
              </p>
            </div>
          )}

          {st.changed && st.changed.length > 0 && (
            <div className="mt-3">
              <div className="text-[11px] font-bold tracking-wider text-[var(--muted-2)] mb-1.5">{ui.whatChanged}</div>
              <ul className="flex flex-col gap-1.5">
                {st.changed.map((c, i) => {
                  const neg = c.startsWith("-");
                  const txt = c.replace(/^[+-]\s?/, "");
                  return (
                    <li key={i} className="flex items-start gap-1.5 text-[12.5px] leading-snug text-[var(--ink-2)]">
                      <span
                        className="grid place-items-center w-[15px] h-[15px] rounded-[5px] shrink-0 mt-[3px] border"
                        style={{
                          background: neg ? "var(--rust-tile)" : "var(--green-tile)",
                          borderColor: neg ? "var(--rust-tile-line)" : "var(--green-tile-line)",
                          color: neg ? "var(--danger)" : "var(--ok-deep)",
                        }}
                      >
                        {neg ? <Minus size={10} strokeWidth={3} /> : <Plus size={10} strokeWidth={3} />}
                      </span>
                      <span><CodeText text={txt} /></span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>

        {/* pinned Back / Next (desktop) — phones use the sticky bar at the page bottom */}
        <div className="hidden lg:flex items-center gap-2 mt-3 pt-3 border-t border-[var(--line-soft)] shrink-0 sticky bottom-0 lg:static bg-[var(--card)]">
          <button
            onClick={prevStep}
            disabled={step === 0}
            className="flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--card-2)] px-3.5 h-11 lg:h-10 text-[12.5px] font-semibold text-[var(--muted)] disabled:opacity-40 hover:enabled:border-[var(--edge)] transition-all cursor-pointer disabled:cursor-not-allowed shrink-0"
          >
            <ArrowLeft size={13} /> {ui.back}
          </button>
          <button
            onClick={onNext}
            title={courseDone ? "Open the Projects library" : undefined}
            className={`flex-1 flex items-center justify-center gap-1.5 rounded-xl px-3.5 h-11 lg:h-10 text-[12.5px] font-bold text-white shadow-[var(--pop-shadow-ink)] active:brightness-95 transition-all cursor-pointer min-w-0 ${
              courseDone
                ? "bg-gradient-to-r from-[var(--violet-deep)] to-[var(--brand)] hover:brightness-105"
                : "bg-gradient-to-r from-[var(--brand)] to-[var(--brand-2)] hover:brightness-105"
            }`}
          >
            {courseDone ? (
              <>
                <PartyPopper size={14} className="shrink-0" />
                <span className="truncate">{ui.courseComplete}</span>
              </>
            ) : (
              <>
                <span className="truncate">{step < n - 1 ? `Next: ${nextTitle}` : ui.nextLesson}</span>
                <ArrowRight size={13} className="shrink-0" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* you'll learn — collapsible + internally scrollable on short screens */}
      <div className="card-surface p-4 shrink-0">
        <button
          onClick={() => setLearnOpen((o) => !o)}
          className="w-full flex items-center justify-between cursor-pointer group"
          aria-expanded={learnOpen}
        >
          <span className="text-[11px] font-bold tracking-wider text-[var(--muted-2)] group-hover:text-[var(--ink-2)] transition-colors">
            {ui.youllLearn}
          </span>
          <ChevronDown
            size={15}
            className={`text-[var(--muted-2)] group-hover:text-[var(--ink-2)] transition-transform shrink-0 ${learnOpen ? "rotate-180" : ""}`}
          />
        </button>
        {learnOpen && (
          <ul className="flex flex-col gap-1.5 mt-2.5 lg:max-h-[176px] lg:overflow-y-auto scroll-thin">
            {lesson.learn.map((li, i) => (
              <li key={i}>
                <button
                  onClick={() => toggleLearn(lesson.id, i)}
                  className="flex items-start gap-2 text-left w-full group cursor-pointer"
                >
                  {checked[i] ? (
                    <CheckSquare size={15} className="shrink-0 mt-[1px] text-[var(--brand-deep)]" />
                  ) : (
                    <Square size={15} className="shrink-0 mt-[1px] text-[var(--muted-2)] group-hover:text-[var(--ink-2)]" />
                  )}
                  <span
                    className={`text-[12.5px] leading-snug ${
                      checked[i] ? "text-[var(--muted)] line-through decoration-[var(--brand-2)]" : "text-[var(--ink-2)]"
                    }`}
                  >
                    {li}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}
