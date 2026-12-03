"use client";

import React from "react";
import { SceneProps } from "@/data/types";
import {
  SceneSvg,
  IsoBox,
  IsoSlab,
  Laptop,
  Pill,
  Flow,
  Gauge,
  Bar,
  Icon,
  Person,
  CheckItem,
} from "@/components/iso/kit";

// ————————————————————————————————————————————————
// 22 · Design a Chatbot
// ————————————————————————————————————————————————
export function SceneChatbot({ step, paused }: SceneProps) {
  const s = step;
  return (
    <SceneSvg paused={paused} replayKey={step} viewBox="0 0 1000 470">
      {/* client */}
      <IsoSlab x={110} y={348} hw={66} hh={31} h={12} tone="stone" pop={s >= 0} />
      <Laptop x={110} y={298} s={0.62} pop={s >= 0} />
      <text x={110} y={427} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">browser</text>

      {/* backend */}
      <IsoBox x={320} y={320} hw={76} hh={34} h={54} tone={s >= 2 ? "green" : "violet"}
        label={s >= 2 ? "Backend + sessions" : "Backend"} icon={s >= 2 ? "db" : "code"} pop={s >= 1} />

      {/* model */}
      <IsoBox x={540} y={308} hw={64} hh={32} h={54} tone="blue" label="Model API" icon="brain" pop={s >= 1} />
      <Flow d="M 156 291 C 200 293, 228 294, 245 294" color="var(--danger)" marker="rust" visible={s >= 1} />
      <Flow d="M 398 288 C 424 286, 446 286, 475 284" color="var(--info)" marker="blue" visible={s >= 1} />

      {/* grounded gauge (left of backend, clear of the dashboard panel) */}
      <Gauge x={380} y={148} pct={s >= 5 ? 88 : 0} label={`${s >= 5 ? 88 : 0}%`} />
      <text x={380} y={192} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">GROUNDED</text>

      {/* sessions */}
      {s >= 2 && <Pill x={240} y={398} text="sessions in Postgres · client holds ID only" tone="green" icon="db" pop={s >= 2} />}
      {/* streaming */}
      {s >= 3 && (
        <>
          <Flow d="M 477 306 C 430 348, 340 352, 178 348" color="var(--ok)" marker="green" dash visible={s >= 3} />
          <Pill x={590} y={386} text="SSE stream · p50 6.2 s → 2.1 s" tone="green" icon="bolt" pop={s >= 3} />
        </>
      )}
      {/* prefix cache */}
      {s >= 4 && <Pill x={580} y={196} text="prefix cache: instructions first" tone="violet" icon="clock" pop={s >= 4} />}
      {/* RAG */}
      {s >= 5 && (
        <>
          <IsoBox x={800} y={204} hw={62} hh={30} h={46} tone="orange" label="RAG" icon="search" iconS={0.85} pop={s >= 5} />
          <Flow d="M 605 296 C 650 284, 700 252, 744 208" color="var(--warn)" marker="ink" visible={s >= 5} />
          <Pill x={800} y={280} text="grounded 0% → 88%" tone="orange" icon="target" pop={s >= 5} />
        </>
      )}
      {/* guardrails */}
      {s >= 6 && (
        <>
          <IsoBox x={800} y={376} hw={62} hh={30} h={46} tone="rose" label="Guards" icon="shield" iconS={0.8} pop={s >= 6} />
          <Pill x={610} y={420} text="input screen + output validators" tone="rust" icon="shield" pop={s >= 6} />
        </>
      )}
      {/* router */}
      {s >= 7 && (
        <>
          <IsoBox x={540} y={120} hw={54} hh={26} h={40} tone="violet" label="Router" icon="filter" iconS={0.8} pop={s >= 7} />
          <Pill x={780} y={104} text="68% easy → small model · $0.004/answer" tone="green" icon="coins" pop={s >= 7} />
        </>
      )}
      {/* failures */}
      {s === 8 && <Pill x={240} y={446} text="degradation ladder: retry → fallback → human" tone="rust" icon="warn" />}
      {/* measurement */}
      {s >= 9 && (
        <g className="anim-pop">
          <text x={110} y={96} fontSize={13} fontWeight={700} fill="var(--muted)">DAY-ONE DASHBOARDS</text>
          <CheckRows />
        </g>
      )}
      {s >= 10 && (
        <text x={500} y={454} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">
          sessions → streaming → caching → grounding → guards → routing → measurement
        </text>
      )}
    </SceneSvg>
  );
}

function CheckRows() {
  return (
    <>
      <rect x={90} y={108} width={220} height={116} rx={10} fill="var(--sheet)" stroke="var(--line-strong)" strokeWidth={1.4} />
      <text x={106} y={132} fontSize={13} fontWeight={600} fill="var(--ink-2)">· containment rate</text>
      <text x={106} y={152} fontSize={13} fontWeight={600} fill="var(--ink-2)">· grounded-answer rate</text>
      <text x={106} y={172} fontSize={13} fontWeight={600} fill="var(--ink-2)">· p50 / p95 perceived</text>
      <text x={106} y={192} fontSize={13} fontWeight={600} fill="var(--ink-2)">· cost per answer</text>
      <text x={106} y={212} fontSize={13} fontWeight={600} fill="var(--ink-2)">· thumb-downs + traces</text>
    </>
  );
}

// ————————————————————————————————————————————————
// 23 · Design a RAG Assistant
// ————————————————————————————————————————————————
export function SceneRAGSystem({ step, paused }: SceneProps) {
  const s = step;
  return (
    <SceneSvg paused={paused} replayKey={step} viewBox="0 0 1000 470">
      {/* sources */}
      <text x={80} y={62} fontSize={13} fontWeight={700} fill="var(--violet-deep)">INGESTION (OFFLINE)</text>
      <IsoBox x={110} y={140} hw={54} hh={24} h={44} tone="violet" label="Sources" icon="docs" iconS={0.75} pop={s >= 0} />
      <IsoBox x={250} y={140} hw={54} hh={24} h={44} tone="violet" label="Parsers" icon="wrench" iconS={0.75} pop={s >= 1} />
      <IsoBox x={390} y={140} hw={54} hh={24} h={44} tone="violet" label="Chunker" icon="code" iconS={0.75} pop={s >= 4} />
      <IsoBox x={530} y={140} hw={54} hh={24} h={44} tone="violet" label="Embed" icon="chip" iconS={0.75} pop={s >= 1} />
      <IsoBox x={670} y={140} hw={54} hh={24} h={44} tone="violet" label="Index" icon="db" iconS={0.75} pop={s >= 1} />
      <Flow d="M 165 96 L 195 96" color="var(--brand-2)" marker="violet" dot={false} visible={s >= 1} />
      <Flow d="M 305 96 L 335 96" color="var(--brand-2)" marker="violet" dot={false} visible={s >= 1} />
      <Flow d="M 445 96 L 475 96" color="var(--brand-2)" marker="violet" dot={false} visible={s >= 4} />
      <Flow d="M 585 96 L 615 96" color="var(--brand-2)" marker="violet" dot={false} visible={s >= 1} />
      {s === 0 && <Pill x={560} y={186} text="40,000 docs · 3 sources · live ACLs" tone="white" icon="docs" />}
      {s === 2 && <Pill x={390} y={210} text="nightly rebuild → 24 h stale ✗" tone="rust" icon="warn" />}
      {s === 3 && <Pill x={390} y={210} text="webhook sync → 4 min lag ✓" tone="green" icon="check" />}
      {s >= 4 && <Pill x={250} y={210} text="heading-aware chunks + breadcrumbs" tone="orange" icon="doc" />}
      {s >= 5 && <Pill x={670} y={210} text="tombstones on delete" tone="violet" icon="shield" />}

      {/* query path */}
      <text x={80} y={252} fontSize={13} fontWeight={700} fill="var(--rust)">QUERY PATH (ONLINE)</text>
      <IsoSlab x={110} y={390} hw={58} hh={27} h={10} tone="stone" pop={s >= 0} />
      <Person x={110} y={352} s={0.85} pop={s >= 0} />
      <IsoBox x={280} y={380} hw={54} hh={26} h={42} tone="violet" label="Plan" icon="target" iconS={0.75} pop={s >= 8} />
      <IsoBox x={440} y={380} hw={54} hh={26} h={42} tone="orange" label="Hybrid" icon="search" iconS={0.75} pop={s >= 5} />
      <IsoBox x={600} y={380} hw={54} hh={26} h={42} tone="orange" label="Rerank" icon="filter" iconS={0.75} pop={s >= 5} />
      <IsoBox x={760} y={380} hw={54} hh={26} h={42} tone="blue" label="Synthesize" icon="brain" iconS={0.75} pop={s >= 9} />
      <Flow d="M 124 360 C 160 352, 196 344, 226 340" color="var(--danger)" marker="rust" dot={false} visible={s >= 8} />
      <Flow d="M 335 338 L 385 338" color="var(--danger)" marker="rust" dot={false} visible={s >= 5} />
      <Flow d="M 495 338 L 545 338" color="var(--warn-2)" marker="ink" dot={false} visible={s >= 5} />
      <Flow d="M 655 338 L 705 338" color="var(--warn-2)" marker="ink" visible={s >= 9} />

      {/* ACL */}
      {s >= 6 && (
        <>
          <Pill x={440} y={296} text="ACL filter before scoring — always" tone="green" icon="key" />
          <Flow d="M 440 309 L 440 315" color="var(--ok)" marker="green" dot={false} visible={s >= 6} />
        </>
      )}
      {/* conflicts */}
      {s === 9 && <Pill x={600} y={451} text="conflicts quoted with dates, not cherry-picked" tone="violet" icon="eye" />}
      {/* honesty */}
      {s === 10 && <Pill x={240} y={451} text="below floor: 'not in our docs' + handoff" tone="rust" icon="warn" />}
      {/* meters */}
      <Gauge x={880} y={230} pct={[0, 54, 54, 54, 71, 79, 79, 79, 86, 91, 91, 91][s]} label={`${[0, 54, 54, 54, 71, 79, 79, 79, 86, 91, 91, 91][s]}%`} />
      <text x={880} y={272} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">HIT @ 5</text>
      {s >= 11 && (
        <text x={500} y={454} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">
          hit@5 54% → 91% · lag 24 h → 4 min · faithfulness 93%
        </text>
      )}
    </SceneSvg>
  );
}

// ————————————————————————————————————————————————
// 24 · Design an Agent Platform
// ————————————————————————————————————————————————
export function SceneAgentPlatform({ step, paused }: SceneProps) {
  const s = step;
  return (
    <SceneSvg paused={paused} replayKey={step} viewBox="0 0 1000 470">
      {/* queue */}
      <IsoBox x={110} y={160} hw={56} hh={27} h={44} tone="violet" label="Job queue" icon="filter" iconS={0.8} pop={s >= 1} />
      {/* worker loop */}
      <IsoBox x={290} y={160} hw={62} hh={29} h={50} tone="blue" label="Worker · loop" icon="brain" iconS={0.85} pop={s >= 1} glow={s >= 2 ? "cool" : null} />
      <Flow d="M 167 116 L 227 116" color="var(--brand-2)" marker="violet" visible={s >= 1} />
      {/* tool registry */}
      <text x={685} y={70} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">TOOL REGISTRY · CAPABILITY CLASSES</text>
      {[
        { t: "read · free", c: "var(--blue)", on: s >= 2 },
        { t: "write · auto + replay", c: "var(--orange)", on: s >= 2 },
        { t: "external · checkpoint", c: "var(--rose)", on: s >= 3 },
        { t: "admin · checkpoint + audit", c: "var(--rose)", on: s >= 3 },
      ].map((r, i) => (
        <g key={r.t} className="anim-pop" style={{ animationDelay: `${i * 90}ms` }}>
          <rect x={520} y={82 + i * 40} width={330} height={32} rx={7} fill={r.on ? r.c : "var(--card-2)"} stroke="var(--ink)" strokeWidth={1.4} opacity={r.on ? 0.92 : 1} />
          <text x={536} y={103 + i * 40} fontSize={13} fontWeight={700} fill="var(--ink)">{r.t}</text>
        </g>
      ))}
      <Flow d="M 353 118 C 400 104, 450 92, 519 92" color="var(--danger)" marker="rust" visible={s >= 2} />

      {/* sandbox */}
      {s >= 4 && (
        <>
          <IsoBox x={290} y={300} hw={56} hh={27} h={44} tone="teal" label="Sandbox" icon="shield" iconS={0.8} pop={s >= 4} />
          <Pill x={240} y={380} text="no egress · scoped FS · 60 s cap" tone="teal" icon="shield" />
        </>
      )}
      {/* checkpoint human */}
      {s >= 5 && (
        <>
          <IsoSlab x={520} y={330} hw={54} hh={25} h={10} tone="stone" pop={s >= 5} />
          <Person x={520} y={296} s={0.9} pop={s >= 5} />
          <Pill x={515} y={375} text="approve: send_email?" tone="rust" icon="warn" />
          <Flow d="M 353 122 C 430 172, 480 240, 511 289" color="var(--danger)" marker="rust" dash visible={s >= 5} />
        </>
      )}
      {/* budgets */}
      {s >= 6 && (
        <>
          <Gauge x={760} y={300} pct={Math.min(100, [0, 0, 0, 0, 0, 0, 40, 40, 40, 40, 40, 40][s])} label="≤ $1.50" />
          <text x={760} y={344} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">RUN BUDGET</text>
        </>
      )}
      {/* locks */}
      {s >= 7 && <Pill x={685} y={258} text="locks + idempotency keys on writes" tone="green" icon="key" />}
      {/* handoffs */}
      {s >= 8 && <Pill x={215} y={415} text="typed handoff · inputs · done-criteria" tone="violet" icon="docs" />}
      {/* evals + traces */}
      {s >= 9 && <Pill x={793} y={380} text="replay gates every change · 72% → 85%" tone="green" icon="target" />}
      {s >= 10 && <Pill x={560} y={415} text="verdict-annotated traces per run" tone="blue" icon="eye" />}
      {/* agents count */}
      <Gauge x={110} y={250} pct={s >= 1 ? 100 : 0} label={s >= 1 ? "12 agents" : "0"} />
      {s >= 11 && (
        <text x={500} y={454} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">
          queue + loop · capability tools · ladder · sandbox · budgets · evals · traces
        </text>
      )}
    </SceneSvg>
  );
}
