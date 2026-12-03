"use client";

import React from "react";
import { Folder, FolderOpen, FileText, Check, ChevronRight, FileCheck2, Bot, Sparkles, Lock } from "lucide-react";
import { sections, lessonCount } from "@/data/course";
import { useCourse } from "@/lib/store";
import { UI } from "@/lib/ui";

/** the roadmap — v1 ships AI Engineering, these unlock in the next version */
const UPCOMING = [
  {
    id: "agentic",
    icon: <Bot size={15} />,
    title: UI.agenticTitle,
    blurb: UI.agenticBlurb,
    toast: UI.soonAgentic,
    tone: "var(--violet-deep)",
    tile: "var(--violet-tile)",
    line: "var(--violet-tile-line)",
  },
  {
    id: "genai",
    icon: <Sparkles size={15} />,
    title: UI.genaiTitle,
    blurb: UI.genaiBlurb,
    toast: UI.soonGenAI,
    tone: "var(--blue-deep)",
    tile: "var(--blue)",
    line: "var(--line)",
  },
];

export function CourseTree() {
  const {
    lessonId,
    gotoLesson,
    expanded,
    toggleSection,
    completed,
    maxStep,
    showToast,
  } = useCourse();

  const doneCount = sections.reduce(
    (n, s) => n + s.lessons.filter((l) => completed[l.id]).length,
    0
  );

  return (
    <aside className="w-[252px] shrink-0 hidden lg:flex flex-col gap-2 h-full">
      <div className="card-surface flex-1 overflow-y-auto scroll-thin p-3">
        <div className="flex items-center justify-between px-1 pb-2">
          <span className="flex items-center gap-2 font-display text-[13px] font-bold text-[var(--ink)]">
            <span className="grid place-items-center w-6 h-6 rounded-lg bg-[var(--brand-tile)] text-[var(--brand-deep)]">
              <Folder size={13} />
            </span>
            {UI.course}
          </span>
          <span className="text-[11px] font-semibold text-[var(--muted-2)]">{lessonCount} lessons</span>
        </div>

        <div className="flex flex-col gap-0.5">
          {sections.map((sec) => {
            const isOpen = expanded[sec.id] ?? false;
            const done = sec.lessons.filter((l) => completed[l.id]).length;
            return (
              <div key={sec.id}>
                <button
                  onClick={() => toggleSection(sec.id)}
                  className="w-full flex items-center gap-2 rounded-[10px] px-1.5 py-1.5 hover:bg-[var(--card-2)] transition-colors cursor-pointer group"
                  aria-expanded={isOpen}
                >
                  <ChevronRight
                    size={13}
                    className={`text-[var(--muted-2)] transition-transform shrink-0 ${isOpen ? "rotate-90" : ""}`}
                  />
                  <span
                    className="grid place-items-center w-6 h-6 rounded-lg border border-[var(--line-strong)] shrink-0"
                    style={{ background: sec.color }}
                  >
                    {isOpen ? (
                      <FolderOpen size={13} className="text-[var(--ink)]" />
                    ) : (
                      <Folder size={13} className="text-[var(--ink)]" />
                    )}
                  </span>
                  <span className="text-[12px] font-semibold text-[var(--ink)] truncate flex-1 text-left">
                    {sec.num}. {sec.title}
                  </span>
                  <span className="text-[11px] font-semibold text-[var(--muted-2)] shrink-0">
                    {done}/{sec.lessons.length}
                  </span>
                </button>

                {isOpen && (
                  <div className="ml-[19px] pl-[13px] border-l border-[var(--line)] flex flex-col">
                    {sec.lessons.map((l) => {
                      const active = l.id === lessonId;
                      const isDone = completed[l.id];
                      const started = (maxStep[l.id] ?? 0) > 0;
                      return (
                        <button
                          key={l.id}
                          onClick={() => gotoLesson(l.id)}
                          className={`flex items-center gap-2 rounded-[9px] px-2 py-[7px] text-left transition-all cursor-pointer ${
                            active
                              ? "bg-[var(--brand-tile)] border border-[var(--brand-tile-line)]"
                              : "hover:bg-[var(--card-2)] border border-transparent"
                          }`}
                        >
                          <span
                            className={`grid place-items-center w-[18px] h-[18px] rounded-[5px] border shrink-0 ${
                              isDone
                                ? "bg-[var(--brand)] border-[var(--brand)] text-white"
                                : started
                                  ? "border-[var(--brand-2)]"
                                  : "border-[var(--line-strong)] bg-[var(--card)]"
                            }`}
                          >
                            {isDone ? (
                              <Check size={11} strokeWidth={3} className="text-white" />
                            ) : started ? (
                              <FileCheck2 size={11} className="text-[var(--brand-deep)]" />
                            ) : (
                              <FileText size={11} className="text-[var(--muted-2)]" />
                            )}
                          </span>
                          <span
                            className={`text-[11.5px] truncate ${
                              active ? "font-bold text-[var(--ink)]" : isDone ? "font-semibold text-[var(--ink-2)]" : "font-medium text-[var(--ink-2)]"
                            }`}
                          >
                            {l.title}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* ——— coming soon: next courses on the roadmap ——— */}
        <div className="mt-4 pt-3 border-t border-[var(--line-soft)]">
          <div className="flex items-center justify-between px-1 pb-2">
            <span className="text-[11px] font-extrabold tracking-[0.14em] text-[var(--muted-2)]">{UI.comingSoon}</span>
            <span className="rounded-full border border-[var(--line)] bg-[var(--card-2)] px-2 h-5 grid place-items-center text-[11px] font-bold text-[var(--muted)]">
              {UI.comingSoonTag}
            </span>
          </div>
          <div className="flex flex-col gap-1.5">
            {UPCOMING.map((c) => (
              <button
                key={c.id}
                onClick={() => showToast(c.toast, "card")}
                className="w-full flex items-center gap-2.5 rounded-[10px] border border-[var(--line)] bg-[var(--card-2)] px-2.5 py-2 text-left opacity-90 hover:opacity-100 hover:border-[var(--line-strong)] transition-all cursor-pointer"
              >
                <span
                  className="grid place-items-center w-7 h-7 rounded-lg border shrink-0"
                  style={{ background: c.tile, borderColor: c.line, color: c.tone }}
                >
                  {c.icon}
                </span>
                <span className="flex-1 min-w-0">
                  <span className="flex items-center gap-1.5">
                    <span className="text-[11.5px] font-bold text-[var(--ink)] truncate">{c.title}</span>
                    <Lock size={11} className="text-[var(--muted-2)] shrink-0" />
                  </span>
                  <span className="block text-[11px] leading-snug text-[var(--muted)] line-clamp-2">{c.blurb}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <button className="card-surface flex items-center justify-between px-4 h-[44px] shrink-0 hover:bg-[var(--card-2)] transition-colors cursor-pointer" aria-label="Course progress">
        <span className="text-[11px] font-bold tracking-wide text-[var(--muted-2)]">{UI.progress}</span>
        <span className="font-display text-[12px] font-bold text-[var(--ink)]">{doneCount} / {lessonCount} ›</span>
      </button>
    </aside>
  );
}
