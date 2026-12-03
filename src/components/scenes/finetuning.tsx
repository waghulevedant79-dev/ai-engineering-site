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
// 10 · Pretraining vs Fine-tuning
// ————————————————————————————————————————————————
export function ScenePretrainFinetune({ step, paused }: SceneProps) {
  const s = step;
  return (
    <SceneSvg paused={paused} replayKey={step} viewBox="0 0 1000 470">
      {/* base model mountain */}
      <g>
        <polygon points="90,430 290,90 490,430" fill="var(--iso-blue-l)" stroke="var(--ink)" strokeWidth={2} />
        <polygon points="290,430 290,90 490,430" fill="var(--iso-blue-r)" stroke="var(--ink)" strokeWidth={2} />
        <text x={290} y={418} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--ink)">BASE MODEL · 52% task accuracy</text>
      </g>
      {/* token rain */}
      {s >= 1 && (
        <g>
          <text x={290} y={56} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--blue-deep)">PRETRAINING · 10T TOKENS · $12M</text>
          {[-160, -100, -40, 20, 80, 140].map((dx, i) => (
            <circle key={i} r={4} fill="var(--info)">
              <animateMotion dur={`${2 + (i % 3) * 0.5}s`} begin={`${i * 0.3}s`} repeatCount="indefinite"
                path={`M ${290 + dx} 70 L ${290 + dx * 0.6} 398`} />
            </circle>
          ))}
        </g>
      )}
      {/* SFT band */}
      {s >= 2 && (
        <>
          <rect x={140} y={310} width={340} height={40} rx={10} fill="var(--violet)" opacity={0.92} stroke="var(--ink)" strokeWidth={1.6} className="anim-pop" />
          <text x={310} y={335} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--ink)">SFT · 1M instruction pairs → obeys · 78%</text>
        </>
      )}
      {/* task tune band */}
      {s >= 3 && (
        <>
          <rect x={160} y={256} width={300} height={40} rx={10} fill="var(--green)" opacity={0.92} stroke="var(--ink)" strokeWidth={1.6} className="anim-pop" />
          <text x={310} y={281} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--ink)">task fine-tune · 50k examples → 92%</text>
        </>
      )}
      {s >= 5 && (
        <Pill x={820} y={300} text="LoRA: only ~2% of weights" tone="green" icon="chip" />
      )}
      {s === 4 && (
        <>
          <ellipse cx={290} cy={220} rx={210} ry={120} fill="url(#hot)" />
          <Pill x={290} y={200} text="fine-tuning ≠ fresh knowledge — that's retrieval" tone="rust" icon="warn" />
        </>
      )}
      {s === 6 && <Pill x={812} y={356} text="500 clean examples > 50k scraped" tone="violet" icon="doc" />}
      {s === 7 && (
        <g className="anim-pop">
          <CheckItem x={740} y={400} text="fresh facts → RAG" done />
          <CheckItem x={740} y={428} text="style/format → fine-tune" done />
        </g>
      )}
      {s >= 8 && (
        <text x={500} y={454} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">
          52% → 92% for $210
        </text>
      )}
      {/* accuracy gauge */}
      <Gauge x={820} y={110} pct={[52, 52, 71, 78, 78, 92, 92, 92, 92][s]} label={`${[52, 52, 71, 78, 78, 92, 92, 92, 92][s]}%`} />
      <text x={820} y={152} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">TASK ACCURACY</text>
    </SceneSvg>
  );
}

// ————————————————————————————————————————————————
// 11 · LoRA & PEFT
// ————————————————————————————————————————————————
export function SceneLoRA({ step, paused }: SceneProps) {
  const s = step;
  const Cell = ({ x, y, size, fill }: { x: number; y: number; size: number; fill: string }) => (
    <rect x={x} y={y} width={size} height={size} fill={fill} stroke="var(--ink)" strokeWidth={1.1} />
  );
  return (
    <SceneSvg paused={paused} replayKey={step} viewBox="0 0 1000 470">
      {s >= 9 && (
        <text x={500} y={40} textAnchor="middle" fontSize={13.5} fontWeight={700} fill="var(--muted)">
          freeze W · learn B·A — a patch the size of a photo
        </text>
      )}

      {/* frozen matrix W */}
      <text x={80} y={94} fontSize={13} fontWeight={700} fill="var(--blue-deep)">W · 4096×4096 · FROZEN</text>
      <rect x={80} y={110} width={210} height={210} fill="var(--sheet)" stroke="var(--ink)" strokeWidth={2} />
      {Array.from({ length: 4 }).map((_, r) =>
        Array.from({ length: 4 }).map((_, c) => (
          <Cell key={`${r}-${c}`} x={80 + c * 52.5} y={110 + r * 52.5} size={52.5} fill="var(--blue)" />
        ))
      )}
      <text x={185} y={348} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">16.7M params per layer</text>

      {/* adapter A/B */}
      {s >= 2 && (
        <>
          <text x={510} y={94} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--green-deep)">B·A · rank r=16 · TRAINED</text>
          <rect x={420} y={110} width={30} height={130} rx={6} fill="var(--green)" stroke="var(--ink)" strokeWidth={1.6} className="anim-pop" />
          <text x={435} y={180} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--ink)" transform="rotate(-90 435 180)">A · d×r</text>
          <rect x={420} y={252} width={160} height={30} rx={6} fill="var(--green)" stroke="var(--ink)" strokeWidth={1.6} className="anim-pop" style={{ animationDelay: "120ms" }} />
          <text x={500} y={272} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--ink)">B · r×d</text>
          <text x={500} y={312} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--green-deep)">130k params · 0.8%</text>
          {/* update arrow */}
          <Flow d="M 294 176 C 330 176, 380 180, 419 182" color="var(--danger)" marker="rust" dot={false} dash visible={s >= 2} />
        </>
      )}

      {/* formula */}
      {s >= 3 && <text x={500} y={333} textAnchor="middle" fontSize={15} fontWeight={700} fill="var(--ink)">W&apos; = W + B·A</text>}
      {s >= 3 && <Pill x={830} y={128} text="B starts at 0 → base intact" tone="white" icon="check" />}

      {/* rank knob */}
      {s >= 4 && (
        <g className="anim-pop">
          <text x={830} y={180} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">RANK</text>
          <Bar x={740} y={198} w={180} pct={25} label="r=8" value="style" color="var(--info-2)" />
          <Bar x={740} y={236} w={180} pct={50} label="r=16" value="tasks" color="var(--ok-2)" />
          <Bar x={740} y={274} w={180} pct={100} label="r=64" value="92.0%" color="var(--brand-3)" />
        </g>
      )}

      {/* hot swap */}
      {s >= 5 && (
        <>
          <IsoBox x={520} y={434} hw={60} hh={24} h={38} tone="blue" label="Base · resident" labelPos="top" icon="server" iconS={0.85} />
          <Pill x={760} y={430} text="swappable 160 MB adapters" tone="green" icon="bolt" pop={s >= 5} />
        </>
      )}

      {/* memory bars */}
      <g>
        <text x={80} y={384} fontSize={13} fontWeight={700} fill="var(--muted)">TRAINING FOOTPRINT</text>
        <Bar x={80} y={408} w={210} pct={100} label="full FT" value="640 GB" color="var(--danger-2)" />
        <Bar x={80} y={446} w={210} pct={4} label={s >= 6 ? "QLoRA" : "LoRA"} value={s >= 6 ? "24 GB" : "72 GB"} color="var(--ok-2)" />
      </g>

      {s === 7 && <Pill x={830} y={310} text="4-bit base + 16-bit adapters" tone="green" icon="chip" />}
      {s === 8 && <Pill x={830} y={348} text="eval a general holdout too" tone="rust" icon="warn" />}
    </SceneSvg>
  );
}

// ————————————————————————————————————————————————
// 12 · RLHF & Alignment
// ————————————————————————————————————————————————
export function SceneRLHF({ step, paused }: SceneProps) {
  const s = step;
  const pick = s >= 2 && s < 4 ? "A" : s >= 4 ? "B" : null;
  return (
    <SceneSvg paused={paused} replayKey={step} viewBox="0 0 1000 470">
      <text x={80} y={78} fontSize={13} fontWeight={700} fill="var(--muted)">PROMPT · 9,000 PAIRS</text>
      <rect x={80} y={90} width={300} height={44} rx={10} fill="var(--sheet)" stroke="var(--ink)" strokeWidth={1.8} />
      <text x={100} y={118} fontSize={13} fontWeight={600} fill="var(--ink-2)">"how do I return an item?"</text>

      {/* candidates */}
      <rect x={80} y={156} width={170} height={100} rx={12} fill="var(--blue)" stroke="var(--ink)" strokeWidth={2}
        className={pick === "A" ? "anim-pop" : undefined}
        style={pick === "A" ? { filter: "drop-shadow(0 0 10px var(--ok-2))" } : undefined} />
      <text x={165} y={190} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--ink)">A · concise</text>
      <text x={165} y={216} textAnchor="middle" fontSize={13} fill="var(--ink-2)">"30 days, see policy"</text>
      <rect x={266} y={156} width={170} height={100} rx={12} fill="var(--violet)" stroke="var(--ink)" strokeWidth={2}
        className={pick === "B" ? "anim-pop" : undefined}
        style={pick === "B" ? { filter: "drop-shadow(0 0 10px var(--danger))" } : undefined} />
      <text x={351} y={190} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--ink)">B · rambling</text>
      <text x={351} y={216} textAnchor="middle" fontSize={13} fill="var(--ink-2)">"well, it depends…"</text>

      {/* human */}
      <Person x={165} y={330} s={1.1} pop={s >= 1} />
      <Pill x={165} y={370} text={s >= 2 ? "rater: A over B" : "which is better?"} tone={s >= 2 ? "green" : "white"} icon="user" />

      {/* reward model */}
      {s >= 3 && (
        <>
          <IsoBox x={620} y={180} hw={68} hh={34} h={54} tone="violet" label="Reward model" icon="gauge" iconS={1} pop={s >= 3} />
          <Flow d="M 440 206 C 490 206, 530 202, 583 196" color="var(--brand-2)" marker="violet" visible={s >= 3} />
          <text x={620} y={80} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--violet-deep)">71% human agreement</text>
        </>
      )}

      {/* policy loop */}
      {s >= 4 && (
        <>
          <IsoBox x={620} y={340} hw={68} hh={34} h={54} tone="blue" label="Policy (LLM)" icon="brain" iconS={1} pop={s >= 4} />
          <Flow d="M 654 197 C 696 213, 700 248, 666 275" color="var(--ok)" marker="green" visible={s >= 4} dash />
          <Flow d="M 570 277 C 538 256, 536 214, 585 196.5" color="var(--danger)" marker="rust" visible={s >= 4} dash />
          <text x={740} y={244} fontSize={13} fontWeight={700} fill="var(--muted)">PPO loop</text>
        </>
      )}

      {/* KL leash */}
      {s >= 5 && s < 7 && (
        <>
          <ellipse cx={620} cy={290} rx={130} ry={100} fill="url(#hot)" />
          <Pill x={830} y={300} text="sycophancy 18% — hacked" tone="rust" icon="warn" pop={s === 5} />
        </>
      )}
      {s >= 6 && (
        <Pill x={210} y={404} text="KL leash: stay near the SFT model" tone="green" icon="check" pop={s >= 6} />
      )}

      {/* win rate meter */}
      <Gauge x={830} y={96} pct={[47, 47, 62, 68, 71, 71, 71, 71, 71, 71][s]} label={`${[47, 47, 62, 68, 71, 71, 71, 71, 71, 71][s]}%`} />
      <text x={830} y={140} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">HUMAN WIN RATE</text>

      {s === 7 && <Pill x={210} y={440} text="DPO: pairs direct, no reward model" tone="violet" icon="bolt" />}
      {s === 8 && <Pill x={210} y={440} text="Constitutional: principles first" tone="white" icon="book" />}
      {s >= 9 && (
        <text x={500} y={454} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">
          preferences → reward → constrained optimization · 47% → 71%
        </text>
      )}
    </SceneSvg>
  );
}
