"use client";

import React, { useState } from "react";
import {
  MessageSquare,
  Coins,
  BookOpen,
  Bot,
  SlidersHorizontal,
  ArrowLeft,
  ArrowRight,
  Clock,
  ListOrdered,
  Wrench,
  Sparkles,
  Lightbulb,
  FlaskConical,
  Route,
  CheckCircle2,
  CheckSquare,
  Square,
  Circle,
  Rocket,
  ChevronRight,
  ChevronDown,
  AlertCircle,
  Flag,
} from "lucide-react";
import { projects, findProject, Project, ProjectIcon } from "@/data/projects";
import { useCourse } from "@/lib/store";
import { UI } from "@/lib/ui";

// ————— icon + tone maps (difficulty drives the colour) —————
const ICONS: Record<ProjectIcon, React.ReactNode> = {
  chat: <MessageSquare size={20} />,
  coins: <Coins size={20} />,
  book: <BookOpen size={20} />,
  agents: <Bot size={20} />,
  lora: <SlidersHorizontal size={20} />,
};

const TONES: Record<
  Project["difficulty"],
  { iconBg: string; iconLine: string; iconColor: string; badgeBg: string; badgeLine: string; badgeColor: string }
> = {
  Beginner: {
    iconBg: "var(--green-tile)",
    iconLine: "var(--green-tile-line)",
    iconColor: "var(--green-deep)",
    badgeBg: "var(--green-tile)",
    badgeLine: "var(--green-tile-line)",
    badgeColor: "var(--green-deep)",
  },
  Intermediate: {
    iconBg: "var(--orange)",
    iconLine: "transparent",
    iconColor: "var(--orange-deep)",
    badgeBg: "var(--orange)",
    badgeLine: "transparent",
    badgeColor: "var(--orange-deep)",
  },
  Advanced: {
    iconBg: "var(--violet-tile)",
    iconLine: "var(--violet-tile-line)",
    iconColor: "var(--violet-deep)",
    badgeBg: "var(--violet-tile)",
    badgeLine: "var(--violet-tile-line)",
    badgeColor: "var(--violet-deep)",
  },
};

/** card-friendly duration: "10–14 hours (mostly training)" → "10–14 hrs" · "3 weeks part-time" → "3 wks" */
function shortHours(h: string) {
  return h
    .replace(/\s*\(.*\)$/, "")
    .replace("hours", "hrs")
    .replace("hour", "hr")
    .replace("weeks part-time", "wks")
    .replace("weeks", "wks")
    .replace("week", "wk");
}

/** renders text with `backticks` as code chips and **bold** / *italic* emphasis — chips wrap, never overflow */
function CodeText({ text }: { text: string }) {
  const codeParts = text.split("`");
  return (
    <>
      {codeParts.map((part, ci) =>
        ci % 2 === 1 ? (
          <code
            key={ci}
            className="bg-[var(--card-2)] border border-[var(--line)] rounded-md px-1 py-[1px] text-[12px] font-semibold text-[var(--brand-deep)] break-words [overflow-wrap:anywhere]"
            style={{ fontFamily: "var(--font-jbmono), ui-monospace, monospace" }}
          >
            {part}
          </code>
        ) : (
          <React.Fragment key={ci}>
            {part
              .split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g)
              .filter(Boolean)
              .map((seg, si) => {
                if (seg.startsWith("**") && seg.endsWith("**") && seg.length > 4) {
                  return <b key={si} className="font-bold text-[var(--ink)]">{seg.slice(2, -2)}</b>;
                }
                if (seg.startsWith("*") && seg.endsWith("*") && seg.length > 2) {
                  return <i key={si}>{seg.slice(1, -1)}</i>;
                }
                return <React.Fragment key={si}>{seg}</React.Fragment>;
              })}
          </React.Fragment>
        )
      )}
    </>
  );
}

function Kicker({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 text-[11px] font-extrabold tracking-[0.14em] text-[var(--muted-2)] mb-2">
      <span className="grid place-items-center w-5 h-5 rounded-md bg-[var(--brand-tile)] text-[var(--brand-deep)] shrink-0">
        {icon}
      </span>
      {children}
    </div>
  );
}

// ————— normalized guide steps: guide entries, or plan phases for the intermediate project —————
interface GStep {
  title: string;
  body: string[];
  tip?: string;
  timeline?: string;
  outcome?: string;
}
function stepsOf(p: Project): GStep[] {
  if (p.guide.length > 0) {
    return p.guide.map((st) => ({ title: st.title, body: st.body, tip: st.tip }));
  }
  return (p.plan ?? []).map((ph) => ({ title: ph.name, body: ph.tasks, timeline: ph.timeline, outcome: ph.outcome }));
}
function stepCountOf(p: Project) {
  return p.guide.length || (p.plan?.length ?? 0);
}

// ————————————————————————————————————————————————
// overview cards (right column on desktop, collapsible sections on tablet/mobile)
// ————————————————————————————————————————————————
function OverviewCards({ p }: { p: Project }) {
  const [open, setOpen] = useState<Record<string, boolean>>({ idea: true, build: true });
  const toggle = (k: string) => setOpen((o) => ({ ...o, [k]: !o[k] }));

  const cards: { key: string; label: string; icon: React.ReactNode; content: React.ReactNode }[] = [
    {
      key: "idea",
      label: UI.projIdea,
      icon: <Lightbulb size={12} />,
      content: (
        <div className="flex flex-col gap-2.5">
          {p.idea.map((para, i) => (
            <p key={i} className="text-[13px] leading-relaxed text-[var(--ink-2)]">
              <CodeText text={para} />
            </p>
          ))}
        </div>
      ),
    },
    {
      key: "build",
      label: UI.projBuild,
      icon: <FlaskConical size={12} />,
      content: (
        <ul className="flex flex-col gap-2">
          {p.build.map((b, i) => (
            <li key={i} className="flex items-start gap-2 text-[13px] leading-relaxed text-[var(--ink-2)]">
              <CheckCircle2 size={14} className="text-[var(--brand-deep)] shrink-0 mt-[2px]" />
              <span>
                <CodeText text={b} />
              </span>
            </li>
          ))}
        </ul>
      ),
    },
    {
      key: "prereq",
      label: UI.projPrereq,
      icon: <AlertCircle size={12} />,
      content: (
        <ul className="flex flex-col gap-2">
          {p.prereq.map((b, i) => (
            <li key={i} className="flex items-start gap-2 text-[13px] leading-relaxed text-[var(--ink-2)]">
              <Circle size={13} className="text-[var(--muted-2)] shrink-0 mt-[2px]" />
              <span>
                <CodeText text={b} />
              </span>
            </li>
          ))}
        </ul>
      ),
    },
    {
      key: "concepts",
      label: UI.projConcepts,
      icon: <Sparkles size={12} />,
      content: (
        <div className="flex flex-wrap gap-1.5">
          {p.concepts.map((c) => (
            <span
              key={c}
              className="rounded-full bg-[var(--brand-tile)] border border-[var(--brand-tile-line)] px-2.5 h-7 grid place-items-center text-[11px] font-semibold text-[var(--brand-deep)]"
            >
              {c}
            </span>
          ))}
        </div>
      ),
    },
    {
      key: "stack",
      label: UI.projStack,
      icon: <Wrench size={12} />,
      content: (
        <ul className="flex flex-col gap-1.5">
          {p.stack.map((t) => (
            <li key={t.name} className="flex items-baseline gap-2 text-[12.5px] leading-snug">
              <code
                className="bg-[var(--card-2)] border border-[var(--line)] rounded-md px-1.5 py-[1px] text-[11.5px] font-semibold text-[var(--brand-deep)] break-words [overflow-wrap:anywhere]"
                style={{ fontFamily: "var(--font-jbmono), ui-monospace, monospace" }}
              >
                {t.name}
              </code>
              <span className="text-[var(--muted)]">— {t.role}</span>
            </li>
          ))}
        </ul>
      ),
    },
    {
      key: "stretch",
      label: UI.projStretch,
      icon: <Rocket size={12} />,
      content: (
        <ul className="flex flex-col gap-2">
          {p.stretch.map((s, i) => (
            <li key={i} className="flex items-start gap-2 text-[13px] leading-relaxed text-[var(--ink-2)]">
              <ArrowRight size={13} className="text-[var(--brand-deep)] shrink-0 mt-[2px]" />
              <span>
                <CodeText text={s} />
              </span>
            </li>
          ))}
        </ul>
      ),
    },
    {
      key: "outcome",
      label: UI.projWhenDone,
      icon: <Flag size={12} />,
      content: (
        <p className="text-[13px] leading-relaxed text-[var(--ink)] font-medium">
          <CodeText text={p.outcome} />
        </p>
      ),
    },
  ];

  return (
    <>
      {p.plan && (
        <div className="card-surface p-3.5 flex items-start gap-2.5 shrink-0">
          <Route size={15} className="text-[var(--violet-deep)] shrink-0 mt-0.5" />
          <p className="text-[12.5px] leading-relaxed text-[var(--ink)] font-medium">
            <CodeText text={UI.projPlanNote} />
          </p>
        </div>
      )}
      {cards.map((c) => (
        <div key={c.key} className="card-surface p-3.5">
          <button
            onClick={() => toggle(c.key)}
            className="w-full flex items-center justify-between gap-2 cursor-pointer group"
            aria-expanded={!!open[c.key]}
          >
            <span className="flex items-center gap-2 text-[11px] font-extrabold tracking-[0.14em] text-[var(--muted-2)] group-hover:text-[var(--ink-2)] transition-colors min-w-0">
              <span className="grid place-items-center w-5 h-5 rounded-md bg-[var(--brand-tile)] text-[var(--brand-deep)] shrink-0">
                {c.icon}
              </span>
              <span className="truncate">{c.label}</span>
            </span>
            <ChevronDown
              size={15}
              className={`text-[var(--muted-2)] group-hover:text-[var(--ink-2)] transition-transform shrink-0 ${open[c.key] ? "rotate-180" : ""}`}
            />
          </button>
          {open[c.key] && <div className="mt-2.5">{c.content}</div>}
        </div>
      ))}
    </>
  );
}

// ————————————————————————————————————————————————
// current step (center column / mobile) — one step at a time
// ————————————————————————————————————————————————
function StepBody({ st, n }: { st: GStep; n: number }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2.5 flex-wrap">
        <span className="grid place-items-center w-8 h-8 rounded-full bg-gradient-to-b from-[var(--brand)] to-[var(--brand-2)] text-white text-[13px] font-bold shrink-0 shadow-[var(--pop-shadow-ink)]">
          {n}
        </span>
        <h2 className="font-display text-[16.5px] sm:text-[18px] font-bold leading-snug text-[var(--ink)] min-w-0">
          {st.title}
        </h2>
        {st.timeline && (
          <span className="rounded-full bg-[var(--card-2)] border border-[var(--line)] px-2.5 h-6 grid place-items-center text-[11px] font-bold text-[var(--muted-2)] shrink-0">
            {st.timeline}
          </span>
        )}
      </div>
      <div className="flex flex-col gap-2.5 text-[14.5px] leading-[1.65] text-[var(--ink-2)]">
        {st.body.map((para, i) => (
          <p key={i}>
            <CodeText text={para} />
          </p>
        ))}
      </div>
      {st.tip && (
        <div className="rounded-xl border border-[var(--violet-tile-line)] bg-[var(--violet-tile)] p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[var(--violet-deep)] mb-1.5">
            <Lightbulb size={11} /> {UI.projTip}
          </div>
          <p className="text-[13.5px] leading-relaxed text-[var(--ink)] font-medium">
            <CodeText text={st.tip} />
          </p>
        </div>
      )}
      {st.outcome && (
        <div className="flex items-start gap-2 rounded-lg border border-[var(--green-tile-line)] bg-[var(--green-tile)] px-3 py-2.5">
          <CheckCircle2 size={14} className="text-[var(--green-deep)] shrink-0 mt-[2px]" />
          <span className="text-[13px] leading-relaxed text-[var(--ink)] font-medium">
            <b className="text-[11px] tracking-wider text-[var(--green-deep)] mr-1.5">{UI.projOutcome.toUpperCase()}:</b>
            <CodeText text={st.outcome} />
          </span>
        </div>
      )}
    </div>
  );
}

// ————————————————————————————————————————————————
// step list with checkboxes (left column / tablet left / mobile strip uses numbers only)
// ————————————————————————————————————————————————
function StepList({ p, steps, cur, compact }: { p: Project; steps: GStep[]; cur: number; compact?: boolean }) {
  const { projDone, projStep, toggleProjDone, setProjStep } = useCourse();
  const n = steps.length;
  const done = projDone[p.id] ?? Array.from({ length: n }, () => false);
  const current = projStep[p.id] ?? 0;

  return (
    <div className="flex flex-col">
      {steps.map((st, i) => {
        const active = i === current;
        return (
          <div
            key={i}
            className={`flex items-center gap-2 rounded-xl px-2 py-1.5 transition-colors ${
              active ? "bg-[var(--brand-tile)] border border-[var(--brand-tile-line)]" : "border border-transparent"
            }`}
          >
            <button
              onClick={() => toggleProjDone(p.id, i, n)}
              className="shrink-0 cursor-pointer p-0.5"
              aria-label={done[i] ? `Mark step ${i + 1} not done` : `Mark step ${i + 1} done`}
            >
              {done[i] ? (
                <CheckSquare size={15} className="text-[var(--brand-deep)]" />
              ) : (
                <Square size={15} className="text-[var(--muted-2)] hover:text-[var(--brand-2)] transition-colors" />
              )}
            </button>
            <button
              onClick={() => setProjStep(p.id, i)}
              className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer group"
            >
              <span
                className={`grid place-items-center w-6 h-6 rounded-full border text-[11px] font-bold shrink-0 ${
                  active
                    ? "bg-gradient-to-b from-[var(--brand)] to-[var(--brand-2)] border-[var(--brand-2)] text-white"
                    : done[i]
                      ? "bg-[var(--brand-tile)] border-[var(--brand-2)] text-[var(--brand-deep)]"
                      : "bg-[var(--card)] border-[var(--line-strong)] text-[var(--muted-2)]"
                }`}
              >
                {i + 1}
              </span>
              <span
                className={`text-[12px] leading-snug min-w-0 ${
                  active ? "font-bold text-[var(--ink)]" : "font-medium text-[var(--ink-2)] group-hover:text-[var(--ink)]"
                } ${compact ? "truncate" : ""}`}
              >
                {st.title}
              </span>
            </button>
          </div>
        );
      })}
      {/* jump to the "when you're done" panel */}
      <div
        className={`flex items-center gap-2 rounded-xl px-2 py-1.5 mt-1 transition-colors ${
          current >= n ? "bg-[var(--brand-tile)] border border-[var(--brand-tile-line)]" : "border border-transparent"
        }`}
      >
        <span className="w-[15px] shrink-0" />
        <button
          onClick={() => setProjStep(p.id, n)}
          className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer group"
        >
          <span
            className={`grid place-items-center w-6 h-6 rounded-full border shrink-0 ${
              current >= n
                ? "bg-gradient-to-b from-[var(--brand)] to-[var(--brand-2)] border-[var(--brand-2)] text-white"
                : "bg-[var(--card)] border-[var(--line-strong)] text-[var(--muted-2)]"
            }`}
          >
            <Flag size={11} />
          </span>
          <span
            className={`text-[12px] leading-snug min-w-0 truncate ${
              current >= n ? "font-bold text-[var(--ink)]" : "font-medium text-[var(--muted-2)] group-hover:text-[var(--ink)]"
            }`}
          >
            {UI.projGoDone}
          </span>
        </button>
      </div>
    </div>
  );
}

// ————————————————————————————————————————————————
// project header identity (icon, title, badge, time, progress) — shared by columns
// ————————————————————————————————————————————————
function ProjectIdentity({ p, tone, showProgress }: { p: Project; tone: (typeof TONES)[Project["difficulty"]]; showProgress?: boolean }) {
  const { projDone } = useCourse();
  const n = stepCountOf(p);
  const done = projDone[p.id] ?? Array.from({ length: n }, () => false);
  const doneCount = done.filter(Boolean).length;

  return (
    <>
      <div className="flex items-start gap-3">
        <span
          className="grid place-items-center w-11 h-11 rounded-2xl border shrink-0"
          style={{ background: tone.iconBg, borderColor: tone.iconLine, color: tone.iconColor }}
        >
          {ICONS[p.icon]}
        </span>
        <div className="min-w-0">
          <h1 className="font-display text-[17px] font-bold tracking-tight text-[var(--ink)] leading-snug">{p.title}</h1>
          <div className="flex items-center gap-2 flex-wrap mt-1">
            <span
              className="rounded-full border px-2 h-5 grid place-items-center text-[10.5px] font-bold tracking-wide"
              style={{ color: tone.badgeColor, borderColor: tone.badgeLine, background: tone.badgeBg }}
            >
              {p.difficulty}
            </span>
            <span className="flex items-center gap-1 text-[11px] font-semibold text-[var(--muted-2)] whitespace-nowrap">
              <Clock size={11} /> {p.hours}
            </span>
            <span className="flex items-center gap-1 text-[11px] font-semibold text-[var(--muted-2)] whitespace-nowrap">
              <ListOrdered size={11} /> {n} {UI.projSteps}
            </span>
          </div>
        </div>
      </div>
      {showProgress && n > 0 && (
        <div className="flex items-center gap-2 mt-3">
          <div className="flex-1 h-[6px] rounded-full bg-[var(--card-2)] border border-[var(--line)] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[var(--brand)] to-[var(--brand-2)] transition-[width] duration-300"
              style={{ width: `${(doneCount / n) * 100}%` }}
            />
          </div>
          <span className="text-[11px] font-bold text-[var(--muted-2)] tabular-nums shrink-0">
            {doneCount}/{n}
          </span>
        </div>
      )}
    </>
  );
}

// ————————————————————————————————————————————————
// detail view — studio layout per breakpoint
// ————————————————————————————————————————————————
function ProjectDetail({ p }: { p: Project }) {
  const { closeProject, openProject, projStep, setProjStep } = useCourse();
  const tone = TONES[p.difficulty];
  const steps = stepsOf(p);
  const n = steps.length;
  const cur = Math.min(projStep[p.id] ?? 0, n);
  const atDone = cur >= n;

  const idx = projects.findIndex((x) => x.id === p.id);
  const nextP = projects[(idx + 1) % projects.length];

  const goNext = () => {
    if (atDone) {
      closeProject();
      setTimeout(() => openProject(nextP.id), 0);
    } else {
      setProjStep(p.id, cur + 1);
    }
  };

  const nav = (nextLabel?: string) => (
    <div className="flex items-center gap-2 pt-3 mt-auto border-t border-[var(--line-soft)] shrink-0">
      <button
        onClick={() => setProjStep(p.id, cur - 1)}
        disabled={cur === 0}
        className="flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--card-2)] px-4 h-11 text-[13px] font-semibold text-[var(--muted)] disabled:opacity-40 disabled:cursor-not-allowed hover:enabled:border-[var(--edge)] transition-all cursor-pointer shrink-0"
      >
        <ArrowLeft size={14} /> Back
      </button>
      <button
        onClick={goNext}
        className="flex-1 flex items-center justify-center gap-1.5 rounded-xl px-4 h-11 text-[13px] font-bold text-white shadow-[var(--pop-shadow-ink)] active:brightness-95 transition-all cursor-pointer min-w-0 bg-gradient-to-r from-[var(--brand)] to-[var(--brand-2)] hover:brightness-105"
      >
        <span className="truncate">{atDone ? `Next project: ${nextP.title}` : nextLabel ?? "Next step"}</span>
        <ArrowRight size={14} className="shrink-0" />
      </button>
    </div>
  );

  const donePanel = (
    <div className="flex flex-col gap-4">
      <div className="rounded-2xl border border-[var(--brand-tile-line)] bg-gradient-to-br from-[var(--brand-tile)] to-[var(--card)] p-4 sm:p-5 flex items-start gap-3">
        <span className="grid place-items-center w-10 h-10 rounded-xl bg-gradient-to-b from-[var(--brand)] to-[var(--brand-2)] text-white shrink-0 shadow-[var(--pop-shadow-ink)]">
          <Rocket size={18} />
        </span>
        <div className="min-w-0">
          <div className="text-[11px] font-extrabold tracking-[0.14em] text-[var(--brand-deep)] mb-1">{UI.projWhenDone}</div>
          <p className="text-[14px] leading-relaxed text-[var(--ink)] font-medium">
            <CodeText text={p.outcome} />
          </p>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-[11px] font-extrabold tracking-[0.14em] text-[var(--muted-2)]">{UI.projNextProject}</span>
        <button
          onClick={goNext}
          className="card-surface p-3.5 flex items-center justify-between group hover:border-[var(--line-strong)] transition-all cursor-pointer"
        >
          <span className="font-display text-[14px] font-bold text-[var(--ink)] truncate">{nextP.title}</span>
          <span className="flex items-center gap-1.5 text-[12px] font-bold text-[var(--brand-deep)] shrink-0">
            {UI.projOpen} <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
          </span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* ————— desktop ≥1024px: fixed-height three-column studio, page never scrolls ————— */}
      <div className="hidden lg:grid h-full grid-cols-[280px_minmax(0,1fr)_320px] gap-3 p-3">
        {/* LEFT — identity + progress + step list */}
        <div className="card-surface p-3.5 flex flex-col min-h-0 gap-3">
          <div className="flex-1 min-h-0 overflow-y-auto scroll-thin -mr-1.5 pr-1.5 flex flex-col gap-3">
            <button
              onClick={closeProject}
              className="flex items-center gap-1.5 text-[12px] font-bold text-[var(--muted-2)] hover:text-[var(--brand-deep)] transition-colors cursor-pointer self-start"
            >
              <ArrowLeft size={14} /> {UI.projectsBack}
            </button>
            <ProjectIdentity p={p} tone={tone} showProgress />
            <div className="text-[10.5px] font-extrabold tracking-[0.14em] text-[var(--muted-2)] pt-1">{UI.projGuide}</div>
            <StepList p={p} steps={steps} cur={cur} />
          </div>
        </div>

        {/* CENTER — one step at a time, nav pinned at the bottom */}
        <div className="card-surface p-4 xl:p-5 flex flex-col min-h-0">
          <div className="flex-1 min-h-0 overflow-y-auto scroll-thin -mr-1.5 pr-1.5">
            {atDone ? donePanel : <StepBody st={steps[cur]} n={cur + 1} />}
          </div>
          {nav(atDone ? undefined : cur === n - 1 ? UI.projGoDone : "Next step")}
        </div>

        {/* RIGHT — collapsible overview cards */}
        <div className="min-h-0 overflow-y-auto scroll-thin flex flex-col gap-2.5 -mr-1 pr-1">
          <OverviewCards p={p} />
        </div>
      </div>

      {/* ————— tablet 768–1023px: overview collapsible on top, step list + step below ————— */}
      <div className="hidden md:flex lg:hidden flex-col gap-3 p-3">
        <div className="card-surface p-4">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <ProjectIdentity p={p} tone={tone} />
            <button
              onClick={closeProject}
              className="flex items-center gap-1.5 text-[12px] font-bold text-[var(--muted-2)] hover:text-[var(--brand-deep)] transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft size={14} /> {UI.projectsBack}
            </button>
          </div>
        </div>
        <TabletOverview p={p} />
        <div className="grid grid-cols-[240px_minmax(0,1fr)] gap-3 items-start">
          <div className="card-surface p-2.5">
            <div className="text-[10.5px] font-extrabold tracking-[0.14em] text-[var(--muted-2)] px-1.5 pb-1.5">{UI.projGuide}</div>
            <StepList p={p} steps={steps} cur={cur} compact />
          </div>
          <div className="card-surface p-4 flex flex-col min-h-[320px]">
            {atDone ? donePanel : <StepBody st={steps[cur]} n={cur + 1} />}
            {nav(atDone ? undefined : cur === n - 1 ? UI.projGoDone : "Next step")}
          </div>
        </div>
      </div>

      {/* ————— mobile <768px: Steps / Overview tabs + sticky bottom bar ————— */}
      <MobileDetail p={p} steps={steps} atDone={atDone} cur={cur} tone={tone} nav={nav} donePanel={donePanel} />
    </>
  );
}

function TabletOverview({ p }: { p: Project }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="card-surface p-4">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between cursor-pointer group"
        aria-expanded={open}
      >
        <span className="text-[11px] font-extrabold tracking-[0.14em] text-[var(--muted-2)] group-hover:text-[var(--ink-2)] transition-colors">
          {UI.projOverview}
        </span>
        <ChevronDown size={16} className={`text-[var(--muted-2)] transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-3">
          <OverviewCards p={p} />
        </div>
      )}
    </div>
  );
}

function MobileDetail({
  p,
  steps,
  atDone,
  cur,
  tone,
  nav,
  donePanel,
}: {
  p: Project;
  steps: GStep[];
  atDone: boolean;
  cur: number;
  tone: (typeof TONES)[Project["difficulty"]];
  nav: (nextLabel?: string) => React.ReactNode;
  donePanel: React.ReactNode;
}) {
  const [tab, setTab] = useState<"steps" | "overview">("steps");
  const { setProjStep, projDone } = useCourse();
  const n = steps.length;

  return (
    <div className="md:hidden flex flex-col">
      {/* tabs */}
      <div className="sticky top-0 z-30 bg-[var(--paper)] px-3 pt-2 pb-1.5">
        <div className="grid grid-cols-2 gap-1 rounded-xl border border-[var(--line)] bg-[var(--card)] p-1">
          {(["steps", "overview"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`h-9 rounded-lg text-[12.5px] font-bold transition-all cursor-pointer ${
                tab === t
                  ? "bg-gradient-to-r from-[var(--brand)] to-[var(--brand-2)] text-white shadow-[var(--pop-shadow-ink)]"
                  : "text-[var(--muted-2)] hover:text-[var(--ink-2)]"
              }`}
            >
              {t === "steps" ? UI.projStepsTab : UI.projOverviewTab}
            </button>
          ))}
        </div>
      </div>

      {tab === "steps" ? (
        <div className="px-3 pb-3 flex flex-col gap-2.5">
          {/* identity summary */}
          <div className="card-surface p-3.5">
            <ProjectIdentity p={p} tone={tone} showProgress />
          </div>

          {/* horizontal step numbers */}
          <div className="flex items-center gap-2 overflow-x-auto scroll-thin pb-1 -mx-1 px-1">
            {steps.map((_, i) => {
              const isDone = (projDone[p.id] ?? [])[i];
              const active = i === cur;
              return (
                <button
                  key={i}
                  onClick={() => setProjStep(p.id, i)}
                  className={`grid place-items-center w-10 h-10 rounded-full border-2 text-[13px] font-bold shrink-0 cursor-pointer ${
                    active
                      ? "bg-gradient-to-b from-[var(--brand)] to-[var(--brand-2)] border-[var(--brand-2)] text-white scale-105"
                      : isDone
                        ? "bg-[var(--brand-tile)] border-[var(--brand-2)] text-[var(--brand-deep)]"
                        : "bg-[var(--card)] border-[var(--line-strong)] text-[var(--muted-2)]"
                  }`}
                >
                  {i + 1}
                </button>
              );
            })}
            <button
              onClick={() => setProjStep(p.id, n)}
              className={`grid place-items-center w-10 h-10 rounded-full border-2 shrink-0 cursor-pointer ${
                cur >= n
                  ? "bg-gradient-to-b from-[var(--brand)] to-[var(--brand-2)] border-[var(--brand-2)] text-white"
                  : "bg-[var(--card)] border-[var(--line-strong)] text-[var(--muted-2)]"
              }`}
            >
              <Flag size={13} />
            </button>
          </div>

          {/* current step */}
          <div className="card-surface p-4 flex flex-col min-h-[300px]">
            {atDone ? donePanel : <StepBody st={steps[cur]} n={cur + 1} />}
          </div>

          {/* sticky bottom bar: Back · Step X / N · Next */}
          <div className="sticky bottom-0 z-20 -mx-3 px-3 pb-2 pt-1 bg-gradient-to-t from-[var(--paper)] via-[var(--paper)]/95 to-transparent">
            <div className="card-surface flex items-center gap-2 p-2 shadow-[var(--pop-shadow)]">{nav(atDone ? undefined : cur === n - 1 ? UI.projGoDone : "Next step")}</div>
          </div>
        </div>
      ) : (
        <div className="px-3 pb-6 flex flex-col gap-2.5">
          <button
            onClick={() => setTab("steps")}
            className="card-surface p-3 flex items-center justify-between cursor-pointer"
          >
            <span className="text-[12.5px] font-bold text-[var(--ink)]">
              {cur >= n ? UI.projGoDone : `Step ${cur + 1}: ${steps[cur].title}`}
            </span>
            <span className="text-[11.5px] font-bold text-[var(--brand-deep)]">{UI.projStepsTab} →</span>
          </button>
          <OverviewCards p={p} />
        </div>
      )}
    </div>
  );
}

// ————————————————————————————————————————————————
// project card (list view)
// ————————————————————————————————————————————————
function ProjectCard({ p }: { p: Project }) {
  const { openProject, projDone } = useCourse();
  const tone = TONES[p.difficulty];
  const n = stepCountOf(p);
  const done = projDone[p.id] ?? [];
  const doneCount = Math.min(n, done.filter(Boolean).length);

  return (
    <button
      onClick={() => openProject(p.id)}
      className="card-surface text-left p-4 flex flex-col gap-3 group hover:border-[var(--line-strong)] hover:shadow-[var(--pop-shadow-ink)] transition-all cursor-pointer"
    >
      <div className="flex items-start justify-between gap-2">
        <span
          className="grid place-items-center w-10 h-10 rounded-xl border shrink-0"
          style={{ background: tone.iconBg, borderColor: tone.iconLine, color: tone.iconColor }}
        >
          {ICONS[p.icon]}
        </span>
        <span
          className="rounded-full border px-2.5 h-6 grid place-items-center text-[11px] font-bold tracking-wide shrink-0"
          style={{ color: tone.badgeColor, borderColor: tone.badgeLine, background: tone.badgeBg }}
        >
          {p.difficulty}
        </span>
      </div>

      <div>
        <div className="font-display text-[15.5px] font-bold text-[var(--ink)] leading-snug">{p.title}</div>
        <div className="text-[11.5px] leading-relaxed text-[var(--muted)] mt-1.5">{p.tagline}</div>
      </div>

      <div className="flex items-center gap-3 text-[11.5px] font-semibold text-[var(--muted-2)] whitespace-nowrap">
        <span className="flex items-center gap-1.5 shrink-0">
          <Clock size={12} /> {shortHours(p.hours)}
        </span>
        <span className="flex items-center gap-1.5 shrink-0">
          <ListOrdered size={12} /> {n} {UI.projSteps}
        </span>
      </div>

      {doneCount > 0 && (
        <div className="flex items-center gap-2">
          <div className="flex-1 h-[5px] rounded-full bg-[var(--card-2)] border border-[var(--line)] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[var(--brand)] to-[var(--brand-2)]"
              style={{ width: `${(doneCount / n) * 100}%` }}
            />
          </div>
          <span className="text-[11px] font-bold text-[var(--brand-deep)] tabular-nums shrink-0">
            {doneCount}/{n} {UI.projDone}
          </span>
        </div>
      )}

      <div className="flex items-center gap-1.5 flex-wrap">
        {p.concepts.slice(0, 3).map((c) => (
          <span
            key={c}
            className="rounded-full bg-[var(--card-2)] border border-[var(--line)] px-2 h-6 grid place-items-center text-[11px] font-semibold text-[var(--muted)]"
          >
            {c}
          </span>
        ))}
        {p.concepts.length > 3 && (
          <span className="text-[11px] font-bold text-[var(--muted-2)]">+{p.concepts.length - 3}</span>
        )}
      </div>

      <div className="flex items-center justify-between pt-1 border-t border-[var(--line-soft)]">
        <span className="text-[11px] font-bold text-[var(--brand-deep)]">{UI.openProject}</span>
        <ChevronRight
          size={15}
          className="text-[var(--muted-2)] group-hover:text-[var(--brand-deep)] group-hover:translate-x-0.5 transition-all"
        />
      </div>
    </button>
  );
}

// ————————————————————————————————————————————————
// list view
// ————————————————————————————————————————————————
function ProjectList() {
  const [filter, setFilter] = useState<"All" | Project["difficulty"]>("All");
  const shown = filter === "All" ? projects : projects.filter((p) => p.difficulty === filter);
  const counts = {
    All: projects.length,
    Beginner: projects.filter((p) => p.difficulty === "Beginner").length,
    Intermediate: projects.filter((p) => p.difficulty === "Intermediate").length,
    Advanced: projects.filter((p) => p.difficulty === "Advanced").length,
  };

  const filterBtn = (label: string, value: "All" | Project["difficulty"]) => (
    <button
      key={value}
      onClick={() => setFilter(value)}
      className={`rounded-full px-3.5 h-8 text-[11.5px] font-bold transition-all cursor-pointer border shrink-0 ${
        filter === value
          ? "bg-gradient-to-r from-[var(--brand)] to-[var(--brand-2)] border-transparent text-white shadow-[var(--pop-shadow-ink)]"
          : "bg-[var(--card)] border-[var(--line)] text-[var(--ink-2)] hover:border-[var(--edge)]"
      }`}
    >
      {label} <span className={filter === value ? "text-white/80" : "text-[var(--muted-2)]"}>{counts[value]}</span>
    </button>
  );

  const pills = (
    <div className="flex items-center gap-2 flex-wrap">
      {filterBtn(UI.filterAll, "All")}
      {filterBtn("Beginner", "Beginner")}
      {filterBtn("Intermediate", "Intermediate")}
      {filterBtn("Advanced", "Advanced")}
    </div>
  );

  return (
    <div className="w-full max-w-[1400px] mx-auto px-3 sm:px-5 py-4 sm:py-6 lg:h-full lg:overflow-y-auto scroll-thin">
      {/* header — title left, filter pills right on desktop */}
      <div className="lg:flex lg:items-end lg:justify-between lg:gap-6">
        <div className="min-w-0">
          <div className="text-[11px] font-extrabold tracking-[0.16em] text-[var(--brand-deep)] mb-1.5">{UI.projectsKicker}</div>
          <h1 className="font-display text-[26px] sm:text-[30px] font-bold tracking-tight text-[var(--ink)] leading-tight">
            {UI.projectsTitle}
          </h1>
          <p className="text-[12.5px] text-[var(--muted)] mt-1.5 max-w-[560px] leading-relaxed">{UI.projectsSubtitle}</p>
        </div>
        <div className="mt-4 lg:mt-0 lg:shrink-0 lg:pb-1.5">{pills}</div>
      </div>

      {/* grid — 2 columns from 1024px, 3 from 1400px */}
      <div className="proj-grid-3 grid grid-cols-1 lg:grid-cols-2 gap-3 mt-4 lg:mt-5">
        {shown.map((p) => (
          <ProjectCard key={p.id} p={p} />
        ))}
      </div>
      {shown.length === 0 && (
        <div className="text-center text-[12px] text-[var(--muted)] py-14">No projects at this level yet.</div>
      )}
    </div>
  );
}

// ————————————————————————————————————————————————
// exported view: list ⇄ detail
// ————————————————————————————————————————————————
export function ProjectsView() {
  const { activeProject } = useCourse();
  const project = activeProject ? findProject(activeProject) : null;

  return (
    <section className="flex-1 min-w-0 lg:h-full lg:min-h-0 lg:overflow-hidden">
      {project ? <ProjectDetail p={project} /> : <ProjectList />}
    </section>
  );
}
