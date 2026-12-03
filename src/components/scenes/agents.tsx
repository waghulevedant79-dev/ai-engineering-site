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
  TokenRow,
} from "@/components/iso/kit";

// ————————————————————————————————————————————————
// 13 · Tool Calling
// ————————————————————————————————————————————————
export function SceneToolCalling({ step, paused }: SceneProps) {
  const s = step;
  return (
    <SceneSvg paused={paused} replayKey={step} viewBox="0 0 1000 470">
      {/* user + model */}
      <IsoSlab x={110} y={360} hw={64} hh={30} h={12} tone="stone" pop={s >= 0} />
      <Laptop x={110} y={322} s={0.62} pop={s >= 0} />
      <Pill x={140} y={425} text="balance of ACC-2917?" icon="user" tone="rust" />
      <IsoBox x={330} y={300} hw={72} hh={36} h={72} tone="blue" label="LLM" icon="brain" glow={s >= 2 ? "cool" : null} />

      {/* tool registry */}
      <g className="anim-pop" style={{ animationDelay: "80ms" }}>
        <text x={710} y={86} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">TOOL REGISTRY (DECLARED)</text>
      </g>
      {[
        { n: "get_balance", d: "account_id: string", on: s >= 4 },
        { n: "search_docs", d: "query: string", on: s >= 1 },
        { n: "send_email", d: "to, subject, body", on: s >= 1 },
        { n: "get_calendar", d: "date: string", on: s >= 1 },
      ].map((t, i) => (
        <g key={t.n} className="anim-pop" style={{ animationDelay: `${i * 90}ms` }}>
          <rect x={560} y={100 + i * 56} width={300} height={46} rx={9}
            fill={t.on && i === 0 ? "var(--green-tile)" : "var(--sheet)"}
            stroke={t.on && i === 0 ? "var(--green-3)" : "var(--line-strong)"} strokeWidth={1.5} />
          <Icon name={i === 0 ? "coins" : i === 1 ? "search" : i === 2 ? "mail" : "cal"} x={584} y={123 + i * 56} s={0.64} />
          <text x={604} y={121 + i * 56} fontSize={13} fontWeight={700} fill="var(--ink)">{t.n}</text>
          <text x={604} y={139 + i * 56} fontSize={13} fill="var(--muted)">{t.d}</text>
        </g>
      ))}

      {/* prompt → model */}
      <Flow d="M 190 308 C 220 310, 246 310, 270 306" color="var(--danger)" marker="rust" visible={s >= 0} />

      {/* call chip travels to runtime */}
      {s >= 2 && (
        <>
          <TokenRow x={330} y={388} tokens={[{ t: "get_balance(", tone: "sub" }, { t: '"ACC-2917"', tone: "gen" }, { t: ")", tone: "sub" }]} />
          <Flow d="M 450 388 C 510 394, 575 374, 639 352" color="var(--danger)" marker="rust" visible={s >= 2} dur={1.4} />
          <Pill x={780} y={352} text="runtime validates args + authz" tone={s >= 3 ? "green" : "white"} icon="shield" pop={s >= 3} />
        </>
      )}
      {/* execute */}
      {s >= 4 && (
        <>
          <circle r={5.5} fill="var(--ok)">
            <animateMotion dur="1.6s" repeatCount="indefinite" path="M 639 352 C 575 374, 510 394, 450 388" />
          </circle>
          <Pill x={780} y={396} text="result: $1,204.50 · 85 ms" tone="green" icon="bolt" pop={s >= 4} />
        </>
      )}
      {/* feed back + answer */}
      {s >= 5 && <Flow d="M 410 376 C 388 372, 362 369, 336 364" color="var(--info)" marker="blue" visible={s >= 5} />}
      {s >= 6 && (
        <g className="anim-pop">
          <rect x={90} y={112} width={260} height={72} rx={12} fill="var(--green-tile)" stroke="var(--green-tile-line)" strokeWidth={1.8} />
          <text x={220} y={144} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--ink)">"Balance is $1,204.50."</text>
          <text x={220} y={168} textAnchor="middle" fontSize={13} fill="var(--ink-2)">grounded in a live query</text>
        </g>
      )}
      {s === 7 && <Pill x={480} y={428} text="descriptions are prompts — document like a teammate" tone="violet" icon="book" />}
      {s === 8 && (
        <g className="anim-pop">
          <Pill x={480} y={428} text="guards: schema check · 10 s timeout · 3-round cap" tone="rust" icon="warn" />
        </g>
      )}
      {s >= 9 && (
        <text x={500} y={454} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">
          model asks → runtime acts → model reads → answers from facts
        </text>
      )}
    </SceneSvg>
  );
}

// ————————————————————————————————————————————————
// 14 · The ReAct Loop
// ————————————————————————————————————————————————
export function SceneReAct({ step, paused }: SceneProps) {
  const s = step;
  const rounds = [0, 0, 1, 2, 3, 4, 5, 5, 6, 6, 6][s];
  const labels = [
    "search_flights → 6 hits · $740 best",
    "get_calendar → dinner 20:00 conflict",
    "re-search ≤18:00 → 3 opts, $779",
    "get_price → still $779",
    "book_flight → seat 14A ✓",
  ];
  return (
    <SceneSvg paused={paused} replayKey={step} viewBox="0 0 1000 470">
      {/* loop diagram */}
      <text x={170} y={84} fontSize={13} fontWeight={700} fill="var(--muted)">THE LOOP</text>
      <IsoBox x={170} y={220} hw={60} hh={30} h={48} tone="violet" label="Thought" icon="brain" iconS={0.85} />
      <IsoBox x={110} y={346} hw={60} hh={30} h={48} tone="rose" label="Action" icon="wrench" iconS={0.85} />
      <IsoBox x={300} y={346} hw={60} hh={30} h={48} tone="blue" label="Observation" icon="eye" iconS={0.85} />
      <Flow d="M 140 235 C 131 248, 120 259, 110 268" color="var(--brand-2)" marker="violet" visible={s >= 1} />
      <Flow d="M 170 298 L 240 298" color="var(--danger)" marker="rust" visible={s >= 1} />
      <Flow d="M 332 298 C 362 272, 300 236, 230 220" color="var(--info)" marker="blue" visible={s >= 1} />

      {/* transcript */}
      <text x={695} y={84} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">TRACE · book flight under $800</text>
      <rect x={520} y={94} width={350} height={320} rx={14} fill="var(--sheet)" stroke="var(--ink)" strokeWidth={1.8} />
      {Array.from({ length: Math.min(rounds, 5) }).map((_, i) => (
        <g key={i} className="anim-pop" style={{ animationDelay: `${i * 130}ms` }}>
          <rect x={536} y={110 + i * 58} width={318} height={48} rx={9}
            fill={i === 4 ? "var(--green-tile)" : i % 2 ? "var(--card-2)" : "var(--card)"}
            stroke="var(--line-strong)" strokeWidth={1.3} />
          <text x={552} y={129 + i * 58} fontSize={13} fontWeight={700} fill={i === 4 ? "var(--green-deep)" : "var(--muted)"}>
            R{i + 1} · {i === 0 ? "thought+action" : i === 4 ? "final act" : "revise"}
          </text>
          <text x={552} y={149 + i * 58} fontSize={13} fill="var(--ink-2)">{labels[i]}</text>
        </g>
      ))}

      {/* budget meter */}
      <Gauge x={170} y={423} pct={Math.min(100, rounds * 17)} label={`${rounds}/6`} />
      <text x={290} y={428} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">ROUND BUDGET</text>

      {s === 7 && <Pill x={695} y={440} text="no budget = open-ended bill" tone="rust" icon="warn" />}
      {s === 8 && <Pill x={695} y={440} text="independent reads run in parallel" tone="green" icon="bolt" />}
      {s === 9 && <Pill x={695} y={440} text="compaction: old observations summarized" tone="violet" icon="doc" />}
      {s >= 10 && (
        <text x={500} y={454} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">
          thought → action → observation · budgeted · verified before writes
        </text>
      )}
    </SceneSvg>
  );
}

// ————————————————————————————————————————————————
// 15 · Agent Memory
// ————————————————————————————————————————————————
export function SceneAgentMemory({ step, paused }: SceneProps) {
  const s = step;
  const tier3 = s >= 5;
  return (
    <SceneSvg paused={paused} replayKey={step} viewBox="0 0 1000 470">
      {/* tier 1: window */}
      <text x={130} y={72} fontSize={13} fontWeight={700} fill="var(--muted)">TIER 1 · CONTEXT WINDOW</text>
      <rect x={60} y={84} width={240} height={170} rx={14} fill="var(--sheet)" stroke="var(--ink)" strokeWidth={2} />
      {s >= 1 && (
        <g className="anim-pop">
          <rect x={74} y={98} width={212} height={24} rx={7} fill="var(--violet)" opacity={0.9} />
          <text x={82} y={115} fontSize={13} fontWeight={700} fill="var(--ink)">instructions · 12%</text>
        </g>
      )}
      {s >= 2 && s < 5 && (
        <g className="anim-pop" style={{ animationDelay: "100ms" }}>
          <rect x={74} y={128} width={212} height={100} rx={7} fill="var(--blue)" opacity={0.85} />
          <text x={82} y={174} fontSize={13} fontWeight={700} fill="var(--ink)">{s >= 3 ? "92% full · recall 54%" : "growing history → 54%"}</text>
        </g>
      )}
      {s >= 5 && (
        <g className="anim-pop">
          <rect x={74} y={128} width={212} height={28} rx={7} fill="var(--green)" opacity={0.9} />
          <text x={82} y={147} fontSize={13} fontWeight={700} fill="var(--ink)">summary · 420 tok</text>
          <rect x={74} y={162} width={212} height={42} rx={7} fill="var(--blue)" opacity={0.85} />
          <text x={82} y={188} fontSize={13} fontWeight={700} fill="var(--ink)">recent turns · 31%</text>
          {tier3 && s >= 7 && (
            <rect x={74} y={210} width={212} height={24} rx={7} fill="var(--orange)" opacity={0.95} />
          )}
          {tier3 && s >= 7 && <text x={82} y={227} fontSize={13} fontWeight={700} fill="var(--ink)">retrieved · top-k</text>}
        </g>
      )}

      {/* tier 2: episodic log */}
      {s >= 3 && (
        <>
          <text x={480} y={72} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">TIER 2 · EPISODIC LOG</text>
          <rect x={380} y={84} width={200} height={170} rx={14} fill="var(--card)" stroke="var(--ink)" strokeWidth={2} className="anim-pop" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={i} x={394} y={98 + i * 22} width={172} height={16} rx={5} fill="var(--violet-tile)" stroke="var(--violet-tile-line)" strokeWidth={1.1} />
          ))}
          <text x={468} y={288} textAnchor="middle" fontSize={13} fill="var(--muted)">every turn persisted · audit + compaction</text>
        </>
      )}

      {/* tier 3: long-term store */}
      {tier3 && (
        <>
          <text x={800} y={72} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--green-deep)">TIER 3 · LONG-TERM</text>
          <IsoBox x={800} y={230} hw={64} hh={30} h={54} tone="green" label="Vector store" icon="db" iconS={0.9} pop={tier3} />
          <TokenRow x={800} y={310} tokens={[{ t: "38 facts", tone: "gen" }]} />
        </>
      )}

      {/* flows */}
      {s >= 3 && <Flow d="M 300 168 C 326 168, 354 168, 380 168" color="var(--brand-2)" marker="violet" visible={s >= 3} />}
      {tier3 && <Flow d="M 580 168 C 640 168, 690 182, 736 194" color="var(--ok)" marker="green" visible={tier3} />}
      {s >= 7 && <Flow d="M 766 244 C 640 268, 440 268, 300 242" color="var(--warn)" marker="ink" dash visible={s >= 7} />}
      {s >= 7 && <Pill x={430} y={312} text="read-time: retrieve top-k relevant memories" tone="green" icon="search" />}

      {/* recall gauge */}
      <Gauge x={800} y={344} pct={[0, 100, 100, 88, 54, 86, 86, 93, 93, 93][s]} label={`${[0, 100, 100, 88, 54, 86, 86, 93, 93, 93][s]}%`} />
      <text x={800} y={378} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">OLD-FACT RECALL</text>

      {s === 8 && <Pill x={260} y={352} text="stale memories resurrect — timestamp + newest wins" tone="rust" icon="warn" />}
      {s === 9 && <Pill x={260} y={352} text="owner · visibility · ttl on every memory" tone="violet" icon="key" />}
      {s >= 10 && (
        <text x={500} y={454} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">
          working · episodic · long-term — compaction + retrieval join the tiers
        </text>
      )}
    </SceneSvg>
  );
}
