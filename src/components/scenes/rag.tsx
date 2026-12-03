"use client";

import React from "react";
import { SceneProps } from "@/data/types";
import {
  SceneSvg,
  IsoBox,
  IsoSlab,
  Pill,
  Flow,
  Gauge,
  Bar,
  Icon,
  Person,
  TokenRow,
  CheckItem,
} from "@/components/iso/kit";

// ————————————————————————————————————————————————
// 07 · Embeddings & Vector Space
// ————————————————————————————————————————————————
const PTS: [number, number, boolean][] = [
  // x, y, is-password-cluster
  [210, 220, true], [252, 238, true], [186, 254, true], [270, 206, true],
  [520, 340, false], [572, 352, false], [508, 382, false], [600, 160, false],
  [632, 186, false], [120, 345, false], [90, 295, false], [380, 140, false],
];

export function SceneEmbeddings({ step, paused }: SceneProps) {
  const s = step;
  return (
    <SceneSvg paused={paused} replayKey={step} viewBox="0 0 1000 470">
      {/* space frame */}
      <rect x={70} y={100} width={620} height={320} rx={16} fill="var(--sheet)" stroke="var(--ink)" strokeWidth={1.8} />
      <text x={92} y={130} fontSize={13} fontWeight={700} fill="var(--muted)">VECTOR SPACE · 1,536 D (2-D SKETCH)</text>

      {/* question pill */}
      <Pill x={800} y={70} text="How do I reset my password?" icon="user" tone="rust" pop={s >= 0} />

      {/* corpus pills pre-embedding */}
      {s === 0 && (
        <>
          <Pill x={250} y={210} text="reset my password…" tone="white" />
          <Pill x={330} y={256} text="can't sign in since 3.2" tone="white" />
          <Pill x={560} y={330} text="refund policy" tone="white" />
        </>
      )}

      {/* embed model — raised so its label pill clears the bottom edge */}
      {s >= 1 && (
        <>
          <IsoBox x={170} y={396} hw={56} hh={26} h={40} tone="violet" label="Embed model" icon="chip" iconS={0.85} />
          <Flow d="M 790 90 C 700 180, 460 290, 218 368" color="var(--danger)" marker="rust" visible={s >= 1} dur={2.2} />
        </>
      )}

      {/* points */}
      {s >= 1 &&
        PTS.map(([x, y, isPw], i) => (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={isPw && s >= 3 ? 8 : 5.5}
            fill={isPw ? (s >= 3 ? "var(--ok-2)" : "var(--info-2)") : s >= 4 ? "var(--info-2)" : "var(--line-strong)"}
            stroke="var(--ink)"
            strokeWidth={1.4}
            className="anim-pop"
            style={{ animationDelay: `${i * 45}ms` }}
          />
        ))}

      {/* cluster ring + labels */}
      {s >= 2 && (
        <>
          <ellipse cx={228} cy={228} rx={95} ry={64} fill="none" stroke="var(--ok-2)" strokeWidth={2} strokeDasharray="6 6" className="pulse-soft" />
          <text x={210} y={315} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--green-deep)">password / sign-in cluster</text>
          <text x={545} y={318} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">refund cluster</text>
        </>
      )}

      {/* cosine */}
      {s >= 3 && (
        <g className="anim-pop">
          <Flow d="M 795 92 C 660 130, 500 180, 340 225" color="var(--ok)" marker="green" dot={false} dash visible />
          <text x={440} y={150} fontSize={14} fontWeight={700} fill="var(--green-deep)">cos = 0.91</text>
        </g>
      )}
      {s >= 4 && <text x={668} y={408} textAnchor="end" fontSize={13} fontWeight={700} fill="var(--muted)">12,400 chunks embedded offline → indexed</text>}

      {/* limits */}
      {s === 6 && (
        <>
          <ellipse cx={550} cy={250} rx={100} ry={70} fill="url(#hot)" />
          <text x={550} y={256} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--rust)">vectors align, meaning doesn't ✗</text>
        </>
      )}
      {s === 7 && <Pill x={430} y={443} text="query + corpus: same model, always" tone="green" icon="check" />}
      {s >= 8 && (
        <text x={500} y={454} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">
          embed once offline · embed the query online · compare by cosine
        </text>
      )}
    </SceneSvg>
  );
}

// ————————————————————————————————————————————————
// 08 · Semantic Search
// ————————————————————————————————————————————————
export function SceneSemanticSearch({ step, paused }: SceneProps) {
  const s = step;
  const filtered = s >= 5;
  return (
    <SceneSvg paused={paused} replayKey={step} viewBox="0 0 1000 470">
      {/* query */}
      <Pill x={150} y={80} text="error ECONNRESET retry" icon="search" tone="rust" pop={s >= 0} />

      {/* corpus */}
      <text x={80} y={150} fontSize={13} fontWeight={700} fill="var(--muted)">
        {s === 0 ? "ONE GIANT EMBEDDED DOC" : filtered ? "FILTERED CORPUS · 412" : "CHUNKS · 12,400"}
      </text>
      {/* dot grid */}
      {Array.from({ length: filtered ? 7 : 60 }).map((_, i) => {
        const gx = 90 + (i % (filtered ? 7 : 12)) * 34 + (filtered ? 30 : 0);
        const gy = 180 + Math.floor(i / (filtered ? 7 : 12)) * 34;
        const top = filtered ? i < 2 : i === 3 || i === 14;
        return (
          <circle key={i} cx={gx} cy={gy} r={top ? 7 : 5}
            fill={s === 0 ? "var(--line-strong)" : top ? "var(--ok-2)" : filtered ? "var(--line-strong)" : "var(--info-2)"}
            stroke="var(--ink)" strokeWidth={1.3}
            className="anim-pop" style={{ animationDelay: `${i * 14}ms` }} />
        );
      })}

      {/* funnel */}
      {s >= 2 && (
        <g className="anim-pop">
          <path d="M 500 190 L 700 190 L 660 250 L 540 250 Z" fill="var(--violet)" opacity={0.4} stroke="var(--ink)" strokeWidth={1.6} />
          <text x={620} y={225} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--ink)">top-k = 5</text>
        </g>
      )}

      {/* ECONNRESET miss */}
      {s === 3 && (
        <>
          <ellipse cx={230} cy={214} rx={85} ry={62} fill="url(#hot)" />
          <Pill x={280} y={350} text="cosine sings about 'connection', skips ECONNRESET ✗" tone="rust" />
        </>
      )}

      {/* hybrid */}
      {s >= 4 && (
        <Pill x={850} y={215} text="vectors + BM25 → RRF merge" tone="green" icon="filter" pop={s >= 4} />
      )}

      {/* rerank */}
      {s >= 6 && (
        <g className="anim-pop">
          <IsoBox x={850} y={330} hw={62} hh={30} h={48} tone="violet" label="Rerank ×25" icon="target" iconS={0.9} />
          <Bar x={520} y={356} w={240} pct={93} label="hit@5 after rerank" value="93%" color="var(--ok-2)" delay={120} />
        </g>
      )}

      {/* hit@5 progression */}
      {s >= 2 && s < 6 && (
        <Bar x={520} y={356} w={240} pct={[61, 74, 74, 79, 86][Math.min(4, s - 2)]} label="hit@5" value={`${[61, 74, 74, 79, 86][Math.min(4, s - 2)]}%`} color="var(--ok-2)" />
      )}

      {s === 7 && <Pill x={300} y={410} text="200 golden queries, hit@5 tracked per change" tone="violet" icon="target" />}
      {s >= 8 && (
        <text x={500} y={454} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">
          chunk → filter → search wide → rerank sharp → hand 5 to the model
        </text>
      )}
    </SceneSvg>
  );
}

// ————————————————————————————————————————————————
// 09 · The RAG Pipeline
// ————————————————————————————————————————————————
export function SceneRAGPipeline({ step, paused }: SceneProps) {
  const s = step;
  return (
    <SceneSvg paused={paused} replayKey={step} viewBox="0 0 1000 470">
      <text x={80} y={62} fontSize={13} fontWeight={700} fill="var(--violet-deep)">OFFLINE · INGESTION</text>
      {/* ingestion row */}
      {[
        { x: 120, label: "Sources", icon: "docs" as const, tone: "violet" as const },
        { x: 300, label: "Parse + chunk", icon: "wrench" as const, tone: "violet" as const },
        { x: 480, label: "Embed", icon: "chip" as const, tone: "violet" as const },
        { x: 660, label: "Vector index", icon: "db" as const, tone: "violet" as const },
      ].map((b, i) => (
        <IsoBox key={b.x} x={b.x} y={150} hw={64} hh={30} h={48} tone={b.tone} label={b.label} icon={b.icon} iconS={0.8}
          pop={s >= 1} delay={i * 130} />
      ))}
      <Flow d="M 188 102 L 234 102" color="var(--brand-2)" marker="violet" dot={false} visible={s >= 1} />
      <Flow d="M 368 102 L 414 102" color="var(--brand-2)" marker="violet" dot={false} visible={s >= 1} />
      <Flow d="M 548 102 L 594 102" color="var(--brand-2)" marker="violet" dot={false} visible={s >= 1} />
      {s >= 2 && <Pill x={660} y={38} text="sync on change events · lag 4 min" tone="violet" icon="clock" />}

      <text x={80} y={288} fontSize={13} fontWeight={700} fill="var(--rust)">ONLINE · QUERY PATH</text>

      {/* query row */}
      <IsoSlab x={140} y={368} hw={66} hh={31} h={12} tone="stone" pop={s >= 0} />
      <Person x={140} y={330} s={0.95} pop={s >= 3} />
      <Pill x={140} y={446} text="refund window?" icon="user" tone="rust" pop={s >= 3} />
      <IsoBox x={340} y={376} hw={60} hh={27} h={44} tone="violet" label="Embed q" icon="chip" iconS={0.8} pop={s >= 4} />
      <IsoBox x={540} y={376} hw={64} hh={27} h={44} tone="orange" label="Search+rerank" icon="search" iconS={0.8} pop={s >= 5} />
      <IsoBox x={740} y={376} hw={60} hh={27} h={44} tone="blue" label="Generate" icon="brain" iconS={0.9} pop={s >= 8} />
      <Flow d="M 212 350 C 236 344, 260 338, 282 334" color="var(--danger)" marker="rust" dot={false} visible={s >= 4} />
      <Flow d="M 404 354 L 474 354" color="var(--danger)" marker="rust" visible={s >= 5} />
      <Flow d="M 604 354 L 676 354" color="var(--warn-2)" marker="ink" dot={false} visible={s >= 8} />

      {/* retrieval metadata */}
      {s >= 6 && (
        <g className="anim-pop">
          <Pill x={280} y={246} text="filter product=annual · hybrid · 180 ms" tone="white" icon="filter" />
        </g>
      )}
      {/* assembled prompt */}
      {s >= 7 && (
        <g className="anim-pop">
          <rect x={470} y={240} width={310} height={60} rx={10} fill="var(--sheet)" stroke="var(--ink)" strokeWidth={1.6} />
          <text x={486} y={266} fontSize={13} fontWeight={700} fill="var(--ink)">[1]…[5] evidence blocks + rules</text>
          <text x={486} y={288} fontSize={13} fill="var(--ink-2)">3,000 evidence tokens of 8,192</text>
        </g>
      )}
      {/* answer + citations */}
      {s >= 9 && (
        <g className="anim-pop">
          <rect x={820} y={252} width={150} height={66} rx={10} fill="var(--green-tile)" stroke="var(--green-tile-line)" strokeWidth={1.6} />
          <text x={895} y={280} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--ink)">14 days [2]</text>
          <text x={895} y={302} textAnchor="middle" fontSize={13} fill="var(--ink-2)">cited + streamed</text>
        </g>
      )}
      {s === 10 && (
        <Pill x={500} y={448} text="no evidence? honest 'not in our docs' + human handoff" tone="rust" icon="warn" />
      )}
      {s >= 11 && (
        <text x={500} y={454} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">
          ingest → embed → filter → search → rerank → assemble → generate → cite
        </text>
      )}
    </SceneSvg>
  );
}
