"use client";

import React from "react";
import { SceneProps } from "@/data/types";
import {
  SceneSvg,
  IsoBox,
  Pill,
  Flow,
  Gauge,
  Bar,
  Icon,
  Person,
  CheckItem,
} from "@/components/iso/kit";

// ————————————————————————————————————————————————
// 16 · Building Evals
// ————————————————————————————————————————————————
export function SceneEvals({ step, paused }: SceneProps) {
  const s = step;
  const pass = [0, 0, 74, 74, 81, 86, 86, 83, 83, 83][s];
  return (
    <SceneSvg paused={paused} replayKey={step} viewBox="0 0 1000 470">
      {/* golden set grid */}
      <text x={80} y={80} fontSize={13} fontWeight={700} fill="var(--muted)">GOLDEN SET · FROZEN + VERSIONED</text>
      <rect x={80} y={92} width={320} height={240} rx={14} fill="var(--sheet)" stroke="var(--ink)" strokeWidth={2} />
      {Array.from({ length: 32 }).map((_, i) => {
        const gx = 100 + (i % 8) * 37;
        const gy = 112 + Math.floor(i / 8) * 52;
        const good = ((i * 7 + pass) % 10) < pass / 10;
        const fail = ((i * 13 + 3) % 10) >= pass / 10;
        return (
          <rect key={i} x={gx} y={gy} width={27} height={40} rx={6}
            fill={s >= 2 ? (good ? "var(--green)" : fail ? "var(--rose)" : "var(--blue)") : "var(--card-2)"}
            stroke="var(--ink)" strokeWidth={1.2}
            className="anim-pop" style={{ animationDelay: `${i * 18}ms` }} />
        );
      })}
      <text x={240} y={360} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">real inputs · expected outputs · edges</text>

      {/* runner */}
      {s >= 2 && (
        <>
          <IsoBox x={620} y={210} hw={66} hh={32} h={54} tone="violet" label="Eval runner" icon="wrench" iconS={0.9} pop={s >= 2} />
          <Flow d="M 404 178 C 450 178, 500 178, 553 178" color="var(--brand-2)" marker="violet" visible={s >= 2} />
          <Gauge x={620} y={310} pct={pass} label={`${pass}%`} />
          <text x={620} y={354} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">PASS RATE</text>
        </>
      )}

      {/* metrics */}
      {s >= 3 && (
        <g className="anim-pop">
          <Pill x={258} y={400} text="exact-match for extractable · rubric for free-form" tone="white" icon="target" />
        </g>
      )}
      {s >= 4 && <Pill x={705} y={396} text="judge calibrated: 82% human agreement" tone="violet" icon="users" />}
      {s >= 5 && <Pill x={620} y={100} text="every change: run 120 → read the delta" tone="green" icon="bolt" />}
      {s >= 6 && s < 8 && <Pill x={240} y={444} text="CI gate: drop > 2% blocks the merge" tone="green" icon="shield" />}
      {s === 7 && <Pill x={640} y={444} text="+12 production failures added → set harder" tone="violet" icon="doc" />}
      {s === 8 && <Pill x={240} y={444} text="held-out slice you never develop against" tone="rust" icon="eye" />}
      {s >= 9 && (
        <text x={500} y={454} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">
          golden set → calibrated metrics → CI gate → feed failures back
        </text>
      )}
    </SceneSvg>
  );
}

// ————————————————————————————————————————————————
// 17 · LLM-as-Judge
// ————————————————————————————————————————————————
export function SceneJudge({ step, paused }: SceneProps) {
  const s = step;
  const agree = [0, 55, 68, 82, 82, 87, 87, 87, 87][s];
  return (
    <SceneSvg paused={paused} replayKey={step} viewBox="0 0 1000 470">
      {/* two candidates */}
      <rect x={80} y={110} width={220} height={120} rx={14} fill="var(--blue)" stroke="var(--ink)" strokeWidth={2} />
      <text x={190} y={142} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--ink)">Answer A</text>
      <text x={190} y={170} textAnchor="middle" fontSize={13} fill="var(--ink-2)">short, correct, cites source</text>
      <rect x={320} y={110} width={220} height={120} rx={14} fill="var(--violet)" stroke="var(--ink)" strokeWidth={2} />
      <text x={430} y={142} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--ink)">Answer B</text>
      <text x={430} y={170} textAnchor="middle" fontSize={13} fill="var(--ink-2)">long, hedgy, no citation</text>

      {/* judge */}
      <IsoBox x={800} y={180} hw={66} hh={32} h={56} tone="violet" label={s >= 1 ? "LLM judge" : "?"} icon="gauge" />
      <Flow d="M 540 160 C 590 160, 640 156, 733 152" color="var(--brand-2)" marker="violet" visible={s >= 1} />

      {/* verdict */}
      {s >= 1 && (
        <Pill x={800} y={260}
          text={s === 1 ? "pointwise: 7/10" : s === 2 ? "pairwise: A wins" : s === 5 ? "A wins (both orders)" : "A wins"}
          tone={s === 1 ? "orange" : "green"} icon="check" pop={s >= 1} />
      )}

      {/* agreement meter */}
      <Gauge x={800} y={330} pct={agree} label={`${agree}%`} />
      <text x={800} y={374} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">HUMAN AGREEMENT</text>

      {/* position bias */}
      {s === 4 && (
        <>
          <ellipse cx={800} cy={240} rx={120} ry={80} fill="url(#hot)" />
          <Pill x={240} y={290} text="position bias: first shown wins 31% more" tone="rust" icon="warn" />
        </>
      )}
      {s >= 5 && <Pill x={240} y={290} text="run both orders · disagree → human" tone="green" icon="check" />}
      {s >= 6 && <Pill x={242} y={340} text="rubric tie-breaker · length bias +23% → +6%" tone="violet" icon="doc" />}
      {s === 7 && <Pill x={240} y={390} text="ensemble judges · deterministic checks first" tone="white" icon="shield" />}
      {s >= 8 && (
        <text x={500} y={454} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">
          pairwise · calibrated · order-swapped · length-blind · ensembled
        </text>
      )}
    </SceneSvg>
  );
}

// ————————————————————————————————————————————————
// 18 · Tracing & Drift
// ————————————————————————————————————————————————
export function SceneTracing({ step, paused }: SceneProps) {
  const s = step;
  const spans = [
    { label: "retrieve · 180 ms", w: 110, c: "var(--orange)" },
    { label: "rerank · 60 ms", w: 70, c: "var(--teal)" },
    { label: "assemble · 8 ms", w: 40, c: "var(--card-2)" },
    { label: "generate · 2,400 ms", w: 300, c: "var(--blue)" },
    { label: "validate · 90 ms", w: 70, c: "var(--violet)" },
  ];
  const showAll = s >= 1;
  return (
    <SceneSvg paused={paused} replayKey={step} viewBox="0 0 1000 470">
      <text x={80} y={80} fontSize={13} fontWeight={700} fill="var(--muted)">TRACE · req_8f31 · waterfall</text>
      {showAll &&
        spans.map((sp, i) => (
          <g key={sp.label} className="anim-pop" style={{ animationDelay: `${i * 110}ms` }}>
            <text x={80} y={118 + i * 42} fontSize={13} fontWeight={600} fill="var(--ink-2)">{sp.label}</text>
            <rect x={240} y={104 + i * 42} width={sp.w} height={20} rx={10} fill={sp.c} stroke="var(--ink)" strokeWidth={1.4} />
          </g>
        ))}
      {showAll && <text x={580} y={118} fontSize={13} fontWeight={700} fill="var(--muted)">total 3.1 s · 9 spans</text>}

      {/* cost attribution */}
      {s >= 3 && (
        <g className="anim-pop">
          <text x={80} y={356} fontSize={13} fontWeight={700} fill="var(--muted)">COST PER SPAN</text>
          <Bar x={80} y={376} w={340} pct={83} label="generation" value="$3.16" color="var(--info-2)" />
          <Bar x={80} y={408} w={340} pct={11} label="rerank" value="$0.42" color="var(--warn-2)" />
        </g>
      )}

      {/* sampling */}
      {s >= 4 && <Pill x={770} y={180} text="sample: 100% errors + slow, 15% rest" tone="white" icon="filter" pop={s >= 4} />}
      {s >= 5 && <Pill x={770} y={224} text="p50 looks fine — p99 is 9 s" tone="rust" icon="clock" pop={s >= 5} />}

      {/* drift chart */}
      {s >= 6 && (
        <g className="anim-pop">
          <text x={770} y={292} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">QUALITY DRIFT · 3 WEEKS</text>
          <path d="M 680 314 C 730 316, 780 320, 810 347" fill="none" stroke="var(--ok-2)" strokeWidth={4} strokeLinecap="round" />
          <path d="M 810 347 C 826 361, 834 373, 840 390" fill="none" stroke="var(--danger)" strokeWidth={4} strokeLinecap="round" />
          <circle cx={810} cy={347} r={5} fill="var(--rust)" stroke="var(--ink)" strokeWidth={1.4} />
          <text x={810} y={414} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--rust)">86% → 78%</text>
        </g>
      )}
      {s === 7 && <Pill x={380} y={444} text="leading indicators: ctx length · sim distribution · cache hit" tone="violet" icon="eye" />}
      {s === 8 && <Pill x={380} y={444} text="alerts: quality -3 pts/wk · cost +20% · p99 breach" tone="green" icon="warn" />}
      {s >= 9 && (
        <text x={500} y={454} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">
          traces = the eval loop, running live on traffic
        </text>
      )}
    </SceneSvg>
  );
}
