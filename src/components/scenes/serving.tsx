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
} from "@/components/iso/kit";

// ————————————————————————————————————————————————
// 19 · KV Cache & Batching
// ————————————————————————————————————————————————
export function SceneKVCache({ step, paused }: SceneProps) {
  const s = step;
  const util = [11, 11, 14, 14, 14, 14, 62, 86, 86, 86][s];
  const ttft = ["620 ms", "620 ms", "340 ms", "340 ms", "340 ms", "115 ms", "115 ms", "115 ms", "115 ms", "115 ms"][s];
  const cacheRows = s === 0 ? 1 : s < 5 ? 5 : s < 7 ? 8 : 12;
  return (
    <SceneSvg paused={paused} replayKey={step} viewBox="0 0 1000 470">
      {/* model */}
      <IsoBox x={220} y={300} hw={78} hh={39} h={88} tone="blue" label="Model" icon="brain" iconS={1.1}
        glow={s >= 1 && s < 5 ? "cool" : null} />
      <text x={220} y={388} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">prefill = parallel · decode = serial</text>

      {/* KV cache block */}
      <g>
        <text x={465} y={88} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">KV CACHE · PER REQUEST</text>
        <rect x={380} y={100} width={170} height={210} rx={12} fill="var(--sheet)" stroke="var(--ink)" strokeWidth={2} />
        {Array.from({ length: cacheRows }).map((_, i) => (
          <rect key={i} x={392} y={112 + i * 15.5} width={146} height={12} rx={4}
            fill={i < 5 ? "var(--violet)" : "var(--orange)"} stroke="var(--ink)" strokeWidth={1}
            className="anim-pop" style={{ animationDelay: `${i * 60}ms` }} />
        ))}
        <text x={465} y={340} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--ink)">
          {s === 0 ? "0.4 GB" : s < 7 ? "0.4 GB × batch" : s === 7 ? "14 GB total" : "14 GB · the ceiling"}
        </text>
      </g>

      {/* prefill vs decode labels */}
      {s >= 2 && <Pill x={220} y={120} text={`prefill 2,000 tok → TTFT ${ttft}`} tone="violet" icon="bolt" pop={s >= 2} />}
      {s >= 5 && <Pill x={220} y={154} text="prefix cache: 1,800 tok reused" tone="green" icon="check" pop={s >= 5} />}

      {/* decode dots */}
      {s >= 3 && (
        <>
          {[0, 1, 2].map((i) => (
            <circle key={i} r={4.6} fill="var(--ok)">
              <animateMotion dur={`${1.6}s`} begin={`${i * 0.5}s`} repeatCount="indefinite" path="M 100 336 L 100 258" />
            </circle>
          ))}
          <text x={100} y={356} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--green-deep)">decode 38 tok/s</text>
        </>
      )}

      {/* batch grid */}
      {s >= 6 && (
        <g>
          <text x={770} y={88} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">CONTINUOUS BATCH</text>
          {Array.from({ length: 24 }).map((_, i) => (
            <rect key={i} x={680 + (i % 6) * 36} y={100 + Math.floor(i / 6) * 32} width={28} height={24} rx={5}
              fill={i < 20 ? "var(--green)" : i < 22 ? "var(--orange)" : "var(--sheet)"}
              stroke="var(--ink)" strokeWidth={1.3}
              className="anim-pop" style={{ animationDelay: `${i * 40}ms` }} />
          ))}
          <text x={770} y={282} textAnchor="middle" fontSize={13} fill="var(--muted)">join mid-flight · leave when done</text>
        </g>
      )}

      {/* utilization gauge */}
      <Gauge x={770} y={320} pct={util} label={`${util}%`} />
      <text x={770} y={366} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">GPU UTILIZATION</text>

      {s === 8 && <Pill x={770} y={408} text="every seat in the batch pays KV memory" tone="rust" icon="warn" />}
      {s >= 9 && (
        <text x={500} y={454} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">
          cache the prefix · batch the decode · budget the cache
        </text>
      )}
    </SceneSvg>
  );
}

// ————————————————————————————————————————————————
// 20 · Quantization
// ————————————————————————————————————————————————
export function SceneQuantization({ step, paused }: SceneProps) {
  const s = step;
  const sizes = [
    { label: "FP32", v: "560 GB", pct: 100, tone: "blue" as const, bits: "32-bit", tok: "18 t/s" },
    { label: "FP16", v: "280 GB", pct: 50, tone: "violet" as const, bits: "16-bit", tok: "21 t/s" },
    { label: "INT8", v: "140 GB", pct: 25, tone: "orange" as const, bits: "8-bit", tok: "29 t/s" },
    { label: "INT4", v: "70 GB", pct: 12.5, tone: "green" as const, bits: "4-bit", tok: "38 t/s" },
  ];
  const shown = s === 0 ? 1 : s === 1 ? 2 : s === 2 ? 3 : 4;
  return (
    <SceneSvg paused={paused} replayKey={step} viewBox="0 0 1000 470">
      {/* weight cubes shrinking */}
      {sizes.slice(0, shown).map((sz, i) => {
        const size = [150, 120, 90, 62][i];
        const bx = 140 + i * 150;
        const by = 210 + (i === 3 ? 10 : i === 2 ? 5 : 0);
        return (
          <g key={sz.label} className="anim-pop" style={{ animationDelay: `${i * 200}ms` }}>
            <IsoBox x={bx} y={by + size / 2} hw={size / 2} hh={size / 4} h={size / 2} tone={sz.tone} label={sz.label} />
            <text x={bx} y={by + size * 3 / 4 + 44.5} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--ink)">{sz.v}</text>
            <text x={bx} y={by + size * 3 / 4 + 63.5} textAnchor="middle" fontSize={13} fill="var(--muted)">{sz.bits} · {sz.tok}</text>
          </g>
        );
      })}
      {s >= 1 && shown > 1 && <Flow d="M 215 210 C 240 198, 262 186, 289 180" color="var(--info)" marker="blue" dot={false} dash visible />}

      {/* quality ladder */}
      <g>
        <text x={790} y={106} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">BENCH SCORE</text>
        <Bar x={700} y={130} w={230} pct={100} label="FP16" value="100%" color="var(--info-2)" />
        {s >= 2 && <Bar x={700} y={166} w={230} pct={99.4} label="INT8" value="99.4%" color="var(--warn-2)" />}
        {s >= 3 && <Bar x={700} y={202} w={230} pct={97.1} label="INT4" value="97.1%" color="var(--ok-2)" />}
      </g>

      {/* where it hurts */}
      {s === 4 && (
        <>
          <ellipse cx={150} cy={220} rx={112} ry={90} fill="url(#hot)" />
          <Pill x={260} y={110} text="math, rare words, needle-finding degrade first" tone="rust" icon="warn" />
        </>
      )}
      {s === 5 && (
        <g className="anim-pop">
          <Pill x={766} y={356} text="mixed precision: sensitive layers stay FP16" tone="green" icon="chip" />
          <Pill x={766} y={394} text="KV cache 8-bit → batch ceiling 32 → 58" tone="violet" icon="bolt" />
        </g>
      )}
      {s === 6 && <Pill x={766} y={356} text="gate on YOUR evals, not generic benches" tone="rust" icon="target" />}
      {s === 7 && <Pill x={766} y={394} text="QAT recovers the gap if you can train" tone="white" icon="wrench" />}
      {s >= 8 && (
        <text x={500} y={454} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">
          560 GB → 70 GB · 97.1% quality · one GPU
        </text>
      )}
    </SceneSvg>
  );
}

// ————————————————————————————————————————————————
// 21 · Latency, Tokens & Cost
// ————————————————————————————————————————————————
export function SceneLatencyCost({ step, paused }: SceneProps) {
  const s = step;
  const ttftW = 150;
  const streamW = 330;
  const sat = [61, 61, 74, 74, 79, 79, 84, 84, 86, 86][s];
  const cost = ["$0.0124", "$0.0124", "$0.0124", "$0.0124", "$0.0098", "$0.0061", "$0.0038", "$0.0038", "$0.0021", "$0.0021"][s];
  return (
    <SceneSvg paused={paused} replayKey={step} viewBox="0 0 1000 470">
      {/* request timeline */}
      <text x={90} y={84} fontSize={13} fontWeight={700} fill="var(--muted)">ONE REQUEST · TIMELINE</text>
      <rect x={90} y={96} width={ttftW} height={32} rx={9} fill="var(--rust)" stroke="var(--ink)" strokeWidth={1.6} className="anim-pop" />
      <text x={90 + ttftW / 2} y={117} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--ink)">TTFT 620 ms</text>
      {s >= 2 && (
        <g className="anim-pop">
          <rect x={90 + ttftW + 6} y={96} width={streamW} height={32} rx={9} fill="var(--green)" stroke="var(--ink)" strokeWidth={1.6} />
          <text x={90 + ttftW + 6 + streamW / 2} y={117} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--ink)">streaming · 38 tok/s</text>
          {[0, 1, 2].map((i) => (
            <circle key={i} r={4} fill="var(--ink)">
              <animateMotion dur={`${2}s`} begin={`${i * 0.66}s`} repeatCount="indefinite" path="M 504 112 L 566 112" />
            </circle>
          ))}
        </g>
      )}
      {s >= 1 && <text x={600} y={117} fontSize={13} fontWeight={700} fill="var(--muted)">silence reads as broken</text>}

      {/* cost split */}
      <g>
        <text x={90} y={184} fontSize={13} fontWeight={700} fill="var(--muted)">COST PER REQUEST</text>
        <Bar x={90} y={212} w={320} pct={65} label="input tokens ×2,000" value="$0.0080" color="var(--info-2)" />
        <Bar x={90} y={252} w={320} pct={35} label="output tokens ×260" value="$0.0044" color="var(--ok-2)" />
        <text x={410} y={284} textAnchor="end" fontSize={14} fontWeight={700} fill="var(--ink)">total {cost}</text>
      </g>

      {/* prefix cache */}
      {s >= 4 && (
        <g className="anim-pop">
          <text x={90} y={322} fontSize={13} fontWeight={700} fill="var(--muted)">PREFIX CACHE · STATIC FIRST</text>
          <rect x={90} y={334} width={210} height={32} rx={9} fill="var(--violet)" stroke="var(--ink)" strokeWidth={1.6} />
          <text x={195} y={355} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--ink)">cached · 1,800 tok</text>
          <rect x={306} y={334} width={110} height={32} rx={9} fill="var(--orange)" stroke="var(--ink)" strokeWidth={1.6} />
          <text x={361} y={355} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--ink)">fresh</text>
        </g>
      )}

      {/* router */}
      {s >= 5 && (
        <g className="anim-pop">
          <IsoBox x={700} y={240} hw={62} hh={30} h={44} tone="violet" label="Router" labelPos="top" icon="filter" iconS={0.9} />
          <Flow d="M 700 272 C 700 300, 720 315, 736 332" color="var(--ok)" marker="green" visible={s >= 5} />
          <Pill x={780} y={344} text="62% easy → small model" tone="green" icon="bolt" pop={s >= 5} />
        </g>
      )}

      {/* satisfaction */}
      <Gauge x={898} y={110} pct={sat} label={`${sat}%`} />
      <text x={898} y={154} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">SATISFACTION</text>

      {s === 7 && <Pill x={250} y={396} text="prompt diet: 2,000 → 1,150 input tokens" tone="violet" icon="doc" />}
      {s === 8 && <Pill x={250} y={396} text="watch cost per successful task, not raw spend" tone="green" icon="coins" />}
      {s >= 9 && (
        <text x={500} y={454} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">
          stream · cache · route · trim — TTFT 620→115 ms, cost −83%
        </text>
      )}
    </SceneSvg>
  );
}
