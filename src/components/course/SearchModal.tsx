"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Search, Folder, X, CornerDownLeft } from "lucide-react";
import { useCourse } from "@/lib/store";
import { UI, fmt } from "@/lib/ui";
import { sections, allLessons, lessonCount, stepCount, conceptCount } from "@/data/course";

export function SearchModal() {
  const { searchOpen, setSearchOpen, gotoLesson, recents, maxStep, completed, step } = useCourse();
  const ui = UI;
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (searchOpen) {
      setQ("");
      setSel(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [searchOpen]);

  const results = useMemo(() => {
    const query = q.trim().toLowerCase();
    const groups = sections.map((sec) => ({
      sec,
      lessons: sec.lessons.filter(
        (l) =>
          !query ||
          l.title.toLowerCase().includes(query) ||
          l.desc.toLowerCase().includes(query) ||
          sec.title.toLowerCase().includes(query)
      ),
    }));
    return groups.filter((g) => g.lessons.length > 0);
  }, [q]);

  const flat = useMemo(
    () =>
      results.flatMap((g) =>
        g.lessons.map((l) => ({ lesson: l, secTitle: `${g.sec.num} · ${g.sec.title}` }))
      ),
    [results]
  );

  useEffect(() => {
    if (sel >= flat.length) setSel(0);
  }, [flat.length, sel]);

  if (!searchOpen) return null;

  const recentLessons = recents.map((id) => allLessons.find((l) => l.id === id)).filter(Boolean);

  const pick = (id: string) => {
    gotoLesson(id);
    setSearchOpen(false);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSel((s) => Math.min(flat.length - 1, s + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSel((s) => Math.max(0, s - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (flat[sel]) pick(flat[sel].lesson.id);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setSearchOpen(false);
    }
  };

  let idx = -1;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[9vh]" role="dialog" aria-modal="true" aria-label={ui.navSearch}>
      <div className="absolute inset-0" style={{ background: "var(--scrim)" }} onClick={() => setSearchOpen(false)} />
      <div className="relative w-[640px] max-w-[92vw] rounded-2xl border border-[var(--line)] bg-[var(--card)] shadow-[var(--pop-shadow-ink)] overflow-hidden anim-modal">
        <div className="flex items-center gap-3 px-4 h-[54px] border-b border-[var(--line)]">
          <Search size={16} className="text-[var(--muted-2)]" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={onKey}
            placeholder={ui.searchModalPlaceholder}
            className="flex-1 bg-transparent outline-none text-[14px] font-medium text-[var(--ink)] placeholder:text-[var(--muted-2)]"
          />
          <button
            onClick={() => setSearchOpen(false)}
            className="rounded-md border border-[var(--line-strong)] bg-[var(--card-2)] px-2 py-0.5 text-[11px] font-semibold text-[var(--muted)] hover:border-[var(--edge)] cursor-pointer"
          >
            {ui.searchEsc}
          </button>
        </div>

        <div ref={listRef} className="max-h-[46vh] overflow-y-auto scroll-thin py-2">
          {/* recents */}
          {recentLessons.length > 0 && !q && (
            <>
              <div className="flex items-center justify-between px-5 pb-1.5 pt-1">
                <span className="text-[11px] font-extrabold tracking-wider text-[var(--muted-2)]">{ui.searchRecent}</span>
                <span className="text-[11px] font-bold text-[var(--muted-2)]">{recentLessons.length}</span>
              </div>
              {recentLessons.map((l) => {
                if (!l) return null;
                const ms = maxStep[l.id] ?? 0;
                return (
                  <button
                    key={`r-${l.id}`}
                    onClick={() => pick(l.id)}
                    className={`w-full flex items-center gap-3 px-3 mx-1 rounded-[10px] h-[46px] text-left cursor-pointer ${sel === -1 ? "" : ""}`}
                  >
                    <span className="grid place-items-center w-7 h-7 rounded-lg border border-[var(--line)] bg-[var(--orange)] shrink-0">
                      <Folder size={13} />
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="block text-[12.5px] font-bold text-[var(--ink)] truncate">{l.title}</span>
                      <span className="block text-[11px] text-[var(--muted)] truncate">
                        {ms > 0 && !completed[l.id]
                          ? fmt(ui.searchContinueAt, { n: ms + 1, t: l.steps[Math.min(ms, l.steps.length - 1)]?.title ?? "" })
                          : completed[l.id]
                            ? ui.searchCompleted
                            : fmt(ui.searchYouAreAt, { n: step + 1 })}
                      </span>
                    </span>
                    <span className="text-[11px] font-bold text-[var(--muted-2)] shrink-0">{l.steps.length} {ui.searchSteps}</span>
                  </button>
                );
              })}
              <div className="h-px bg-[var(--line-soft)] mx-4 my-2" />
            </>
          )}

          {/* grouped results */}
          {results.map((g) => (
            <div key={g.sec.id}>
              <div className="flex items-center justify-between px-5 pb-1.5 pt-2">
                <span className="text-[11px] font-extrabold tracking-wider text-[var(--muted-2)]">
                  {g.sec.num} · {g.sec.title.toUpperCase()}
                </span>
                <span className="text-[11px] font-bold text-[var(--muted-2)]">
                  {g.sec.lessons.filter((l) => completed[l.id]).length}/{g.sec.lessons.length} {ui.searchDone}
                </span>
              </div>
              {g.lessons.map((l) => {
                idx++;
                const myIdx = idx;
                const active = myIdx === sel;
                return (
                  <button
                    key={l.id}
                    onMouseEnter={() => setSel(myIdx)}
                    onClick={() => pick(l.id)}
                    className={`w-[calc(100%-8px)] mx-1 flex items-center gap-3 rounded-xl px-3 py-2 text-left cursor-pointer ${
                      active ? "bg-[var(--brand-tile)] border border-[var(--brand-tile-line)]" : "border border-transparent"
                    }`}
                  >
                    <span
                      className="grid place-items-center w-7 h-7 rounded-lg border border-[var(--line-strong)] shrink-0"
                      style={{ background: g.sec.color }}
                    >
                      <Folder size={13} />
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="block text-[12.5px] font-bold text-[var(--ink)] truncate">{l.title}</span>
                      <span className="block text-[11.5px] text-[var(--muted)] truncate">{l.desc}</span>
                    </span>
                    <span className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--muted-2)] shrink-0">
                      {l.steps.length} {ui.searchSteps}
                      {active && <CornerDownLeft size={11} />}
                    </span>
                  </button>
                );
              })}
            </div>
          ))}

          {flat.length === 0 && (
            <div className="px-5 py-8 text-center text-[12px] text-[var(--muted)]">
              {fmt(ui.searchNoMatch, { q })}
            </div>
          )}
        </div>

        <div className="border-t border-[var(--line)] px-5 h-[34px] flex items-center justify-end">
          <span className="text-[11.5px] font-bold text-[var(--muted-2)]">
            {fmt(ui.searchFooter, { l: lessonCount, s: stepCount, c: conceptCount })}
          </span>
        </div>
      </div>
    </div>
  );
}
