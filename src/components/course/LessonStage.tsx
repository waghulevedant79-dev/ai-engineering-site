"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Clock,
  BarChart3,
  ListOrdered,
  RotateCcw,
  Pause,
  Play,
  Users,
  Zap,
  AlertTriangle,
  Server,
  Coins,
  Cpu,
  FileText,
  Sparkles,
  Target,
  ArrowLeftRight,
  Plus,
  Minus,
  Maximize,
  Maximize2,
  X,
} from "lucide-react";
import { Lesson, Metric, MetricTone } from "@/data/types";
import { SCENES } from "@/components/scenes";
import { useCourse, ZOOM_STEPS } from "@/lib/store";
import { UI } from "@/lib/ui";

const METRIC_ICONS: Record<Metric["icon"], React.ReactNode> = {
  users: <Users size={12} />,
  req: <ArrowLeftRight size={12} />,
  clock: <Clock size={12} />,
  warn: <AlertTriangle size={12} />,
  server: <Server size={12} />,
  bolt: <Zap size={12} />,
  coins: <Coins size={12} />,
  chip: <Cpu size={12} />,
  doc: <FileText size={12} />,
  spark: <Sparkles size={12} />,
  target: <Target size={12} />,
  cpu: <Cpu size={12} />,
};

function MetricChip({ m, step }: { m: Metric; step: number }) {
  const v = m.values[step] ?? m.values[m.values.length - 1];
  const tone: MetricTone = m.tones?.[step] ?? "neutral";
  const color =
    tone === "bad"
      ? "var(--danger)"
      : tone === "warn"
        ? "var(--warn)"
        : tone === "good"
          ? "var(--ok-deep)"
          : "var(--ink)";
  return (
    <div className="rounded-xl border border-[var(--line)] bg-[var(--card)] px-3 py-1.5 flex flex-col gap-0.5 min-w-0 shadow-[var(--pop-shadow)]">
      <span className="flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-[var(--muted-2)] uppercase whitespace-nowrap">
        {METRIC_ICONS[m.icon]}
        {m.label}
      </span>
      <span className="font-display text-[14px] font-bold leading-tight whitespace-nowrap" style={{ color }}>
        {v}
      </span>
    </div>
  );
}

// ————————————————————————————————————————————————
// fullscreen diagram viewer (phones/tablets): pinch + drag zoom, close, rotate hint
// ————————————————————————————————————————————————
function FullscreenViewer({ lesson, onClose }: { lesson: Lesson; onClose: () => void }) {
  const { step, paused } = useCourse();
  const Scene = SCENES[lesson.id];
  const [zoom, setZoom] = useState(1);
  const scrollRef = useRef<HTMLDivElement>(null);
  const panRef = useRef<{ x: number; y: number; sl: number; st: number } | null>(null);
  const pointers = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchRef = useRef<{ dist: number; zoom: number } | null>(null);
  const [panning, setPanning] = useState(false);

  const twoFingerDist = () => {
    const pts = [...pointers.current.values()];
    return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
  };
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    el.setPointerCapture(e.pointerId);
    if (pointers.current.size === 2) {
      pinchRef.current = { dist: twoFingerDist(), zoom };
      panRef.current = null;
      setPanning(false);
    } else if (pointers.current.size === 1 && zoom > 1.001) {
      panRef.current = { x: e.clientX, y: e.clientY, sl: el.scrollLeft, st: el.scrollTop };
      setPanning(true);
    }
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el || !pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size >= 2 && pinchRef.current) {
      const d = twoFingerDist();
      setZoom(Math.min(4, Math.max(0.75, (pinchRef.current.zoom * d) / pinchRef.current.dist)));
      return;
    }
    const p = panRef.current;
    if (!p) return;
    el.scrollLeft = p.sl - (e.clientX - p.x);
    el.scrollTop = p.st - (e.clientY - p.y);
  };
  const endPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinchRef.current = null;
    if (pointers.current.size === 0) {
      panRef.current = null;
      setPanning(false);
    }
  };

  // esc closes + lock the page behind the overlay
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const stepZoom = (dir: 1 | -1) => {
    const next = ZOOM_STEPS.find((z) => (dir > 0 ? z > zoom + 1e-6 : z < zoom - 1e-6));
    setZoom(dir > 0 ? Math.min(4, next ?? 4) : Math.max(0.75, [...ZOOM_STEPS].reverse().find((z) => z < zoom - 1e-6) ?? 0.75));
  };

  return (
    <div className="fixed inset-0 z-[90] bg-[var(--paper)] flex flex-col" role="dialog" aria-modal="true" aria-label="Fullscreen diagram">
      {/* top bar: title + zoom + close */}
      <div className="shrink-0 flex items-center gap-2 pl-4 pr-2 h-13 py-2 border-b border-[var(--line)] bg-[var(--card)]">
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-bold text-[var(--muted-2)] uppercase tracking-wider truncate">Diagram</div>
          <div className="text-[13px] font-bold text-[var(--ink)] truncate leading-tight">{lesson.title}</div>
        </div>
        <div className="flex items-center gap-0.5 rounded-xl border border-[var(--line)] bg-[var(--card-2)] px-1 py-1">
          <button onClick={() => stepZoom(-1)} className="grid place-items-center w-9 h-9 rounded-lg hover:bg-[var(--card)] cursor-pointer" aria-label={UI.zoomOut}>
            <Minus size={16} />
          </button>
          <span className="w-11 text-center text-[12px] font-bold tabular-nums">{Math.round(zoom * 100)}%</span>
          <button onClick={() => stepZoom(1)} className="grid place-items-center w-9 h-9 rounded-lg hover:bg-[var(--card)] cursor-pointer" aria-label={UI.zoomIn}>
            <Plus size={16} />
          </button>
        </div>
        <button
          onClick={onClose}
          className="grid place-items-center w-11 h-11 rounded-xl border border-[var(--line)] bg-[var(--card-2)] hover:bg-[var(--card)] cursor-pointer"
          aria-label="Close fullscreen diagram"
        >
          <X size={18} />
        </button>
      </div>

      {/* canvas */}
      <div
        ref={scrollRef}
        className="flex-1 min-h-0 overflow-auto scroll-thin flex bg-[var(--sheet)]"
        style={{ cursor: zoom > 1.001 ? (panning ? "grabbing" : "grab") : "default", touchAction: zoom > 1.001 ? "none" : "auto", overscrollBehavior: "contain" }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endPointer}
        onPointerCancel={endPointer}
      >
        <div className="relative m-auto" style={{ width: `${zoom * 100}%`, height: `${zoom * 100}%`, minWidth: `${zoom * 100}%` }}>
          {Scene ? <Scene step={step} total={lesson.steps.length} paused={paused} replayKey={step} /> : null}
        </div>
      </div>

      {/* rotate hint — only while the phone is portrait */}
      <div className="shrink-0 h-10 flex items-center justify-center gap-2 text-[12px] font-semibold text-[var(--muted-2)] border-t border-[var(--line)] bg-[var(--card)] landscape:hidden">
        <RotateCcw size={13} /> {UI.rotateHint}
      </div>
    </div>
  );
}

// ————————————————————————————————————————————————
// lesson stage: header chips + diagram box with control titlebar
// ————————————————————————————————————————————————
export function LessonStage({ lesson, sectionNum, sectionTitle, lessonNum, totalInSection }: {
  lesson: Lesson;
  sectionNum: string;
  sectionTitle: string;
  lessonNum: number;
  totalInSection: number;
}) {
  const { step, paused, togglePaused, replay, zoom, zoomIn, zoomOut, resetZoom, setZoom } = useCourse();
  const ui = UI;
  const Scene = SCENES[lesson.id];
  const nSteps = lesson.steps.length;
  const curStep = lesson.steps[step];
  const [full, setFull] = useState(false);

  // ——— phones start zoomed in so the diagram is readable; tablets slightly ———
  const bootedZoom = useRef(false);
  useEffect(() => {
    if (bootedZoom.current) return;
    bootedZoom.current = true;
    const w = window.innerWidth;
    if (w < 640 && zoom === 1) setZoom(2.5);
    else if (w < 1024 && zoom === 1) setZoom(1.4);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ——— drag-to-pan when zoomed + two-finger pinch-to-zoom (inline canvas) ———
  const scrollRef = useRef<HTMLDivElement>(null);
  const panRef = useRef<{ x: number; y: number; sl: number; st: number } | null>(null);
  const pointers = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchRef = useRef<{ dist: number; zoom: number } | null>(null);
  const [panning, setPanning] = useState(false);

  const twoFingerDist = () => {
    const pts = [...pointers.current.values()];
    return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    el.setPointerCapture(e.pointerId);
    if (pointers.current.size === 2) {
      pinchRef.current = { dist: twoFingerDist(), zoom: useCourse.getState().zoom };
      panRef.current = null;
      setPanning(false);
    } else if (pointers.current.size === 1 && useCourse.getState().zoom > 1.001) {
      panRef.current = { x: e.clientX, y: e.clientY, sl: el.scrollLeft, st: el.scrollTop };
      setPanning(true);
    }
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el || !pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size >= 2 && pinchRef.current) {
      const d = twoFingerDist();
      const next = Math.min(3, Math.max(0.5, (pinchRef.current.zoom * d) / pinchRef.current.dist));
      setZoom(next);
      return;
    }
    const p = panRef.current;
    if (!p) return;
    el.scrollLeft = p.sl - (e.clientX - p.x);
    el.scrollTop = p.st - (e.clientY - p.y);
  };
  const endPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinchRef.current = null;
    if (pointers.current.size === 0) {
      panRef.current = null;
      setPanning(false);
    }
  };

  // ctrl/⌘ + wheel zoom (non-passive so preventDefault works)
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      if (e.deltaY < 0) zoomIn();
      else zoomOut();
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [zoomIn, zoomOut]);

  const zoomed = zoom > 1.001;
  const iconBtn =
    "grid place-items-center w-8 h-8 sm:w-7 sm:h-7 rounded-lg hover:bg-[var(--card-2)] text-[var(--ink-2)] transition-colors cursor-pointer";

  return (
    <section className="flex-1 min-w-0 flex flex-col card-surface overflow-hidden">
      {/* header */}
      <div className="px-4 sm:px-6 pt-3 sm:pt-4 shrink-0">
        <div className="flex items-start sm:items-center justify-between gap-3 sm:gap-4 flex-wrap">
          <div className="min-w-0">
            <div className="text-[11px] font-semibold text-[var(--muted)] mb-1">
              {sectionNum}. {sectionTitle} / Lesson {lessonNum} of {totalInSection}
            </div>
            <h1 className="font-display text-[20px] sm:text-[25px] font-bold tracking-tight text-[var(--ink)] leading-tight">
              {lesson.title}
            </h1>
            <p className="text-[12.5px] text-[var(--muted)] mt-1 leading-relaxed break-words">{lesson.desc}</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="flex items-center gap-1.5 rounded-lg border border-[var(--brand-tile-line)] bg-[var(--brand-tile)] px-3 h-7 text-[11px] font-semibold text-[var(--brand-deep)]">
              <Clock size={12} /> {lesson.minutes} min
            </span>
            <span className="flex items-center gap-1.5 rounded-lg border border-[var(--violet-tile-line)] bg-[var(--violet-tile)] px-3 h-7 text-[11px] font-semibold text-[var(--violet-deep)]">
              <BarChart3 size={12} /> {lesson.difficulty}
            </span>
            <span className="flex items-center gap-1.5 rounded-lg border border-transparent bg-[var(--orange)] px-3 h-7 text-[11px] font-semibold text-[var(--orange-deep)]">
              <ListOrdered size={12} /> {nSteps} steps
            </span>
          </div>
        </div>

        {/* metric chips — 2×2 grid on phones, flowing row on larger screens */}
        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-stretch sm:flex-wrap sm:gap-2 mt-3 flex-1 min-w-[200px]">
          {lesson.metrics.map((m) => (
            <MetricChip key={m.id} m={m} step={step} />
          ))}
        </div>
      </div>

      {/* diagram box — control titlebar on top, canvas below (aspect-fit on phones) */}
      <div className="px-3 sm:px-4 py-3 flex flex-col sm:h-[500px] lg:h-auto lg:flex-1 lg:min-h-[300px]">
        <div className="scene-bg card-surface !bg-[var(--sheet)] flex-1 min-h-0 relative overflow-hidden rounded-2xl flex flex-col">
          {/* titlebar: replay / pause left · zoom + fullscreen right — never covers the scene */}
          <div className="shrink-0 h-10 flex items-center justify-between gap-2 pl-1.5 pr-1.5 border-b border-[var(--line-soft)] bg-[var(--card)]/70 backdrop-blur">
            <div className="flex items-center gap-1">
              <button
                onClick={replay}
                className={`${iconBtn} w-9 h-9 sm:w-8 sm:h-8`}
                aria-label={ui.replayAria}
                title={ui.replay}
              >
                <RotateCcw size={14} />
              </button>
              <button
                onClick={togglePaused}
                className={`${iconBtn} w-9 h-9 sm:w-8 sm:h-8`}
                aria-label={paused ? ui.resume : ui.pause}
                title={paused ? ui.resume : ui.pause}
              >
                {paused ? <Play size={14} /> : <Pause size={14} />}
              </button>
            </div>
            <div className="flex items-center gap-0.5 rounded-xl border border-[var(--line)] bg-[var(--card)]/95 px-1 py-1 origin-top-right scale-90 sm:scale-100">
              <button onClick={zoomOut} className={iconBtn} aria-label={ui.zoomOut} title={ui.zoomOut}>
                <Minus size={14} strokeWidth={2.4} />
              </button>
              <button
                onClick={resetZoom}
                className="w-[44px] text-center text-[11px] font-bold tabular-nums text-[var(--ink)] hover:text-[var(--brand-deep)] transition-colors cursor-pointer"
                aria-label={ui.zoomReset}
                title={ui.zoomReset}
              >
                {Math.round(zoom * 100)}%
              </button>
              <button onClick={zoomIn} className={iconBtn} aria-label={ui.zoomIn} title={ui.zoomIn}>
                <Plus size={14} strokeWidth={2.4} />
              </button>
              <span className="w-px h-4 bg-[var(--line)] mx-0.5" />
              <button onClick={resetZoom} className={iconBtn} aria-label={ui.zoomFit} title={ui.zoomFit}>
                <Maximize size={13} />
              </button>
              <span className="w-px h-4 bg-[var(--line)] mx-0.5" />
              <button
                onClick={() => setFull(true)}
                className={iconBtn}
                aria-label={ui.fullscreen}
                title={ui.fullscreen}
              >
                <Maximize2 size={13} />
              </button>
            </div>
          </div>

          {/* canvas — sized to the diagram's aspect ratio on phones (no empty bands) */}
          <div className="relative w-full aspect-[1000/470] sm:aspect-auto sm:flex-1 sm:min-h-0">
            <div
              ref={scrollRef}
              className="absolute inset-0 overflow-auto scroll-thin flex"
              style={{
                cursor: zoomed ? (panning ? "grabbing" : "grab") : "default",
                touchAction: zoomed ? "none" : "auto",
                overscrollBehavior: "contain",
              }}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={endPointer}
              onPointerCancel={endPointer}
            >
              <div
                className="relative m-auto transition-[width,height] duration-200 ease-out"
                style={{ width: `${zoom * 100}%`, height: `${zoom * 100}%`, minWidth: `${zoom * 100}%` }}
              >
                {Scene ? <Scene step={step} total={nSteps} paused={paused} replayKey={step} /> : null}
              </div>
            </div>
          </div>
        </div>
        {/* legend */}
        <div className="flex items-center gap-4 px-1 pt-2 flex-wrap">
          {lesson.legend.map((li) => (
            <span key={li.label} className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--muted)]">
              <span
                className="inline-block w-[9px] h-[9px] rounded-full border-[1.5px]"
                style={{
                  background: li.hollow ? "transparent" : li.color,
                  borderColor: li.color,
                }}
              />
              {li.label}
            </span>
          ))}
        </div>
      </div>

      {/* step timeline */}
      <div className="px-3 sm:px-6 pb-3 sm:pb-4 shrink-0">
        <div className="card-surface !rounded-[14px] !shadow-none px-3 sm:px-5 pt-3 pb-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold tracking-widest text-[var(--muted-2)] uppercase">{ui.inThisLesson}</span>
            <span className="text-[11px] font-semibold text-[var(--muted-2)]">Step {step + 1} of {nSteps}</span>
          </div>
          <div className="relative mx-2 sm:mx-[18px] mt-2 h-[46px] md:h-[52px]">
            {/* connecting track: runs through every step, incl. 1 → 2 */}
            <div className="absolute top-[12px] left-0 right-0 h-[3px] rounded-full bg-[var(--line)]" />
            {nSteps > 1 && (
              <div
                className="absolute top-[12px] left-0 h-[3px] rounded-full bg-gradient-to-r from-[var(--brand)] to-[var(--brand-2)] transition-[width] duration-300"
                style={{ width: `${(step / (nSteps - 1)) * 100}%` }}
              />
            )}
            {lesson.steps.map((st, i) => {
              const isDone = i < step;
              const isCur = i === step;
              const leftPct = nSteps > 1 ? (i / (nSteps - 1)) * 100 : 0;
              return (
                <div
                  key={i}
                  className="absolute top-0 flex flex-col items-center"
                  style={{ left: `${leftPct}%`, transform: "translateX(-50%)" }}
                >
                  <button
                    onClick={() => useCourse.getState().setStep(i)}
                    className={`relative z-10 grid place-items-center w-[27px] h-[27px] rounded-full border-2 text-[11px] font-bold transition-all cursor-pointer ${
                      isCur
                        ? "bg-gradient-to-b from-[var(--brand)] to-[var(--brand-2)] border-[var(--brand-2)] text-white scale-110 shadow-[var(--pop-shadow-ink)]"
                        : isDone
                          ? "bg-[var(--brand-tile)] border-[var(--brand-2)] text-[var(--brand-deep)]"
                          : "bg-[var(--card)] border-[var(--line-strong)] text-[var(--muted)] hover:border-[var(--brand-2)]"
                    }`}
                    aria-label={`Go to step ${i + 1}: ${st.tl ?? st.title}`}
                    title={st.tl ?? st.title}
                  >
                    {i + 1}
                  </button>
                  <span
                    className={`mt-1.5 text-[11px] leading-tight text-center max-w-[76px] truncate hidden md:block ${
                      isCur ? "font-bold text-[var(--ink)]" : "font-medium text-[var(--muted-2)]"
                    }`}
                  >
                    {st.tl ?? st.title}
                  </span>
                </div>
              );
            })}
          </div>
          {/* phones: the current step's name under the numbers */}
          <div className="md:hidden text-center text-[11.5px] font-bold text-[var(--ink)] truncate px-2 -mt-0.5">
            {curStep.tl ?? curStep.title}
          </div>
        </div>
      </div>

      {full && <FullscreenViewer lesson={lesson} onClose={() => setFull(false)} />}
    </section>
  );
}
