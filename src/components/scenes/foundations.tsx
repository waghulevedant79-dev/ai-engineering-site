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
  TokenRow,
  Bar,
  Person,
  Icon,
  CheckItem,
} from "@/components/iso/kit";

// ————————————————————————————————————————————————
// 01 · How an LLM Answers
// ————————————————————————————————————————————————
export function SceneLLMLoop({ step, paused }: SceneProps) {
  const s = step;
  return (
    <SceneSvg paused={paused} replayKey={step} viewBox="0 0 1000 470">
      {/* prompt above laptop */}
      <Pill x={170} y={88} text="Explain RAG in one sentence." icon="user" tone="white" pop={s >= 0} />
      {/* laptop on slab */}
      <IsoSlab x={170} y={330} hw={110} hh={50} h={14} tone="stone" r={16} pop={s >= 0} />
      <Laptop x={170} y={292} s={1} pop={s >= 0} />
      <Pill x={170} y={420} text="you" icon="user" tone="white" pop={s >= 0} />

      {/* tokenizer — label pill sits below the cube, token rows pushed clear */}
      {s >= 1 && (
        <>
          <IsoBox x={390} y={230} hw={58} hh={28} h={46} tone="violet" label="Tokenizer" />
          <Flow d="M 295 102 C 330 132, 360 166, 382 196" color="var(--brand-2)" marker="violet" />
          <TokenRow x={430} y={300} tokens={[{ t: "Ex", tone: "sub" }, { t: "_explain", tone: "sub" }, { t: "RAG", tone: "sub" }]} />
          <TokenRow x={430} y={330} tokens={[{ t: "_in", tone: "sub" }, { t: "_one", tone: "sub" }, { t: "_sent", tone: "sub" }]} />
        </>
      )}

      {/* model box */}
      <IsoBox
        x={680}
        y={290}
        hw={86}
        hh={42}
        h={96}
        tone="blue"
        label={s >= 2 ? "Transformer" : "LLM"}
        icon="brain"
        iconS={1.15}
        glow={s >= 3 ? "cool" : null}
        pop={s >= 0}
      />
      {/* layers above the cube */}
      {s >= 3 &&
        [0, 1, 2].map((i) => (
          <rect
            key={i}
            x={628}
            y={106 + i * 16}
            width={104}
            height={9}
            rx={4.5}
            fill="var(--sheet)"
            stroke="var(--ink)"
            strokeWidth={1.2}
            className="anim-pop"
            style={{ animationDelay: `${i * 90}ms` }}
          />
        ))}
      {s >= 3 && <Pill x={680} y={88} text="32 layers · attention + MLP" tone="white" />}

      {/* logits — own zone top-right, clear of the cube; wide bars keep labels and values apart */}
      {s >= 4 && (
        <g className="anim-pop">
          <text x={905} y={100} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">LOGITS → PROBS</text>
          <Bar x={820} y={126} w={120} pct={86} label="Retrieval" value="41%" color="var(--ok-2)" />
          <Bar x={820} y={154} w={120} pct={46} label="RAG" value="22%" color="var(--info-2)" />
          <Bar x={820} y={182} w={120} pct={23} label="It" value="11%" color="var(--brand-3)" />
        </g>
      )}

      {/* flow into model */}
      <Flow
        d="M 448 212 C 490 204, 530 202, 588 208"
        color="var(--danger)"
        marker="rust"
        visible={s >= 2}
      />
      {/* sampled token — pill right of the cube's label pill, arrow tip on the pill edge */}
      {s >= 5 && (
        <>
          <Pill x={760} y={378} text="→ sampled: Retrieval" tone="green" icon="spark" pop />
          <Flow d="M 700 362 C 690 368, 680 372, 668 376" color="var(--ok)" marker="green" dot={false} />
        </>
      )}
      {/* autoregressive loop — arrow ends beside the bar track, never on the labels */}
      {s >= 6 && (
        <>
          <Flow d="M 766 200 C 790 180, 800 158, 812 138" color="var(--ok)" marker="green" dash />
          <text x={460} y={368} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">
            OUTPUT STREAM
          </text>
          <TokenRow
            x={440}
            y={396}
            tokens={[
              { t: "Retrieval", tone: "gen" },
              { t: "-Augmented", tone: "gen" },
              { t: " Generation", tone: "gen" },
              { t: " is…", tone: "gen" },
            ]}
          />
        </>
      )}
      {/* stop */}
      {s >= 7 && (
        <>
          <TokenRow x={440} y={428} tokens={[{ t: "EOS ⏹", tone: "byte" }]} />
          <Pill x={800} y={415} text="545 ms TTFT · 41 tok/s" tone="white" icon="clock" />
        </>
      )}
      {/* recap labels */}
      {s >= 8 && (
        <text x={500} y={454} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">
          text → tokens → vectors → layers → logits → sample → append → stop
        </text>
      )}
    </SceneSvg>
  );
}

// ————————————————————————————————————————————————
// 02 · Tokens & Tokenization
// ————————————————————————————————————————————————
export function SceneTokens({ step, paused }: SceneProps) {
  const s = step;
  return (
    <SceneSvg paused={paused} replayKey={step} viewBox="0 0 1000 470">
      <text x={70} y={58} fontSize={13} fontWeight={700} fill="var(--muted)">THE PROMPT</text>
      <text x={70} y={86} fontSize={15} fontWeight={700} fill="var(--ink)">
        &quot;hello, world!&quot;
      </text>

      {/* naive characters */}
      {s >= 1 && (
        <>
          <text x={70} y={130} fontSize={13} fontWeight={700} fill="var(--muted)">CHARACTERS · 13 TOKENS · 2.6× COST</text>
          <TokenRow
            x={70}
            y={154}
            anchor="start"
            tokens={"hello, world!".split("").map((c) => ({ t: c === " " ? "␣" : c, tone: "byte" as const }))}
            gap={2}
            stagger={35}
          />
        </>
      )}

      {/* BPE */}
      {s >= 2 && (
        <>
          <text x={70} y={210} fontSize={13} fontWeight={700} fill="var(--muted)">BPE SUBWORDS · 4 TOKENS · 1×</text>
          <TokenRow
            x={70}
            y={240}
            anchor="start"
            tokens={[
              { t: "hello", tone: "word" },
              { t: ",", tone: "sub" },
              { t: " world", tone: "word" },
              { t: "!", tone: "sub" },
            ]}
            stagger={90}
          />
          <Flow d="M 190 172 C 212 192, 206 210, 178 228" color="var(--brand-2)" marker="violet" dot={false} dash visible={s >= 2} />
        </>
      )}

      {/* vocab table */}
      {s >= 3 && (
        <g className="anim-pop">
          <text x={750} y={118} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">VOCAB TABLE · FROZEN AT TRAINING</text>
          {["hello", ",", " world", "!"].map((w, ix) => [w, [["23,761"], ["11"], ["1,490"], ["0"]][ix]]).map(([w, id], i) => (
            <g key={i}>
              <rect x={600} y={132 + i * 34} width={300} height={26} rx={7} fill="var(--sheet)" stroke="var(--line-strong)" strokeWidth={1.3} />
              <text x={616} y={150 + i * 34} fontSize={13} fontWeight={600} fill="var(--ink)">{`"${w}"`}</text>
              <text x={886} y={150 + i * 34} textAnchor="end" fontSize={13} fontWeight={700} fill="var(--violet-deep)">id {id}</text>
            </g>
          ))}
          <text x={750} y={288} textAnchor="middle" fontSize={13} fill="var(--muted)">100k–200k entries · one embedding row each</text>
        </g>
      )}

      {/* rule of thumb */}
      {s >= 4 && (
        <g className="anim-pop">
          <text x={80} y={298} fontSize={13} fontWeight={700} fill="var(--muted)">RULE OF THUMB (ENGLISH)</text>
          <Bar x={80} y={318} w={300} pct={100} label="1 token" value="≈ 4 chars" color="var(--info-2)" />
          <Bar x={80} y={350} w={300} pct={75} label="1 token" value="≈ 0.75 words" color="var(--ok-2)" />
          <Bar x={80} y={382} w={300} pct={38} label="1,000 tokens" value="≈ 3 pages" color="var(--brand-3)" />
        </g>
      )}

      {/* language tax */}
      {s >= 5 && (
        <g className="anim-pop">
          <text x={700} y={318} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">SAME MEANING, DIFFERENT BILL</text>
          <TokenRow x={600} y={346} anchor="start" tokens={[{ t: "hello", tone: "word" }, { t: " world", tone: "word" }]} />
          <text x={800} y={350} fontSize={13} fontWeight={700} fill="var(--green-deep)">EN · 4</text>
          <TokenRow
            x={600}
            y={380}
            anchor="start"
            tokens={[
              { t: "नम", tone: "byte" },
              { t: "स्ते", tone: "byte" },
              { t: " दु", tone: "byte" },
              { t: "नि", tone: "byte" },
              { t: "या", tone: "byte" },
            ]}
          />
          <text x={800} y={384} fontSize={13} fontWeight={700} fill="var(--rust)">HI · 9 · 2.3×</text>
        </g>
      )}

      {/* budget */}
      {s >= 7 && (
        <Pill x={500} y={428} text="estimate chars ÷ 4 → verify with tokenizer → cap with max_tokens" tone="green" icon="check" />
      )}
      {/* recap */}
      {s >= 8 && (
        <text x={500} y={36} textAnchor="middle" fontSize={13.5} fontWeight={700} fill="var(--muted)">
          tokens = cost · memory · limits — measure, don't guess
        </text>
      )}
    </SceneSvg>
  );
}

// ————————————————————————————————————————————————
// 03 · Context Windows
// ————————————————————————————————————————————————
export function SceneContextWindow({ step, paused }: SceneProps) {
  const s = step;
  // window fill percentages per step
  const fill = [4, 12, 31, 58, 97, 64, 47, 47, 47][s];
  const W = 380, H = 280, X = 70, Y = 90;
  const seg = (p: number) => (H - 4) * (p / 100);
  const slices: { c: string; label: string; h: number }[] =
    s === 0
      ? []
      : s <= 3
        ? [
            { c: "var(--violet)", label: "system · 1,000", h: seg(12) },
            { c: "var(--blue)", label: "history · 2,500", h: seg(Math.max(0, fill - 12 - (s >= 3 ? 27 : 0))) },
            ...(s >= 3 ? [{ c: "var(--orange)", label: "docs · 3,000", h: seg(27) }] : []),
          ]
        : s === 4
          ? [
              { c: "var(--violet)", label: "system", h: seg(12) },
              { c: "var(--blue)", label: "history", h: seg(31) },
              { c: "var(--orange)", label: "docs", h: seg(27) },
              { c: "var(--rust)", label: "new turn ✗", h: seg(27) },
            ]
          : [
              { c: "var(--violet)", label: "system", h: seg(12) },
              ...(s >= 6 ? [{ c: "var(--green)", label: "summary · 400", h: seg(6) }] : []),
              ...(s === 5 ? [{ c: "var(--blue)", label: "recent history", h: seg(46) }] : []),
              ...(s >= 6 ? [{ c: "var(--blue)", label: "recent history", h: seg(23) }] : []),
              ...(s >= 6 ? [{ c: "var(--orange)", label: "docs", h: seg(6) }] : []),
            ];

  let acc = Y + 2;
  return (
    <SceneSvg paused={paused} replayKey={step} viewBox="0 0 1000 470">
      <text x={X} y={Y - 18} fontSize={13} fontWeight={700} fill="var(--muted)">CONTEXT WINDOW · 8,192 TOKENS</text>
      <rect x={X} y={Y} width={W} height={H} rx={14} fill="var(--sheet)" stroke="var(--ink)" strokeWidth={2} />
      {s === 0 && (
        <text x={X + W / 2} y={Y + H / 2} textAnchor="middle" fontSize={13} fill="var(--muted-2)">empty · every call starts from zero</text>
      )}
      {slices.filter((sl) => sl.h > 1).map((sl, i) => {
        const y0 = acc;
        acc += sl.h + 3;
        return (
          <g key={`${s}-${i}`} className="anim-pop" style={{ animationDelay: `${i * 110}ms` }}>
            <rect x={X + 10} y={y0} width={W - 20} height={Math.max(16, sl.h - 3)} rx={8} fill={sl.c} stroke="var(--ink)" strokeWidth={1.3} />
            {sl.h > 26 && (
              <text x={X + 26} y={y0 + Math.max(16, sl.h - 3) / 2 + 5} fontSize={13} fontWeight={700} fill="var(--ink)">
                {sl.label}
              </text>
            )}
          </g>
        );
      })}
      {/* status line — below the box so it never collides with slices */}
      {s === 4 && (
        <text x={X + W / 2} y={Y + H + 26} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--rust)">
          ceiling hit — silent truncation or API error
        </text>
      )}
      {s === 5 && (
        <text x={X + W / 2} y={Y + H + 26} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--green-deep)">
          dropped 3 oldest turns → 64%
        </text>
      )}
      {s >= 6 && s !== 4 && s !== 5 && (
        <text x={X + W / 2} y={Y + H + 26} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--green-deep)">
          decisions kept in 420 tokens → 47%
        </text>
      )}

      {/* gauge */}
      <Gauge x={770} y={110} pct={fill} label={`${fill}%`} />

      {/* attention curve */}
      {s >= 7 && (
        <g className="anim-pop">
          <text x={770} y={196} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">RECALL BY POSITION</text>
          <path d="M 660 270 C 730 330, 820 330, 890 255" fill="none" stroke="var(--info-2)" strokeWidth={5} strokeLinecap="round" />
          <circle cx={775} cy={316} r={7} fill="var(--rust)" stroke="var(--ink)" strokeWidth={1.6} />
          <text x={775} y={348} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">middle · weakest</text>
          <text x={660} y={250} fontSize={13} fontWeight={700} fill="var(--green-deep)">start · strong</text>
          <text x={890} y={250} fontSize={13} fontWeight={700} fill="var(--green-deep)">end · strong</text>
          <Pill x={770} y={396} text="question at the end, rules at the top" tone="green" pop />
        </g>
      )}

      {/* legend */}
      {s >= 8 && (
        <text x={500} y={455} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">
          plan the window: fixed rules · compressed history · only this turn's evidence
        </text>
      )}
    </SceneSvg>
  );
}

// ————————————————————————————————————————————————
// 04 · Zero-shot vs Few-shot
// ————————————————————————————————————————————————
export function SceneFewShot({ step, paused }: SceneProps) {
  const s = step;
  const acc = [62, 74, 88, 94, 94, 94, 94, 94, 96][s];
  const examples = Math.min(3, Math.max(0, s));
  return (
    <SceneSvg paused={paused} replayKey={step} viewBox="0 0 1000 470">
      {/* prompt doc */}
      <rect x={70} y={70} width={350} height={320} rx={14} fill="var(--sheet)" stroke="var(--ink)" strokeWidth={2} />
      <text x={94} y={98} fontSize={13} fontWeight={700} fill="var(--muted)">THE PROMPT</text>
      <rect x={94} y={112} width={302} height={58} rx={9} fill="var(--violet-tile)" stroke="var(--violet-tile-line)" strokeWidth={1.4} />
      <text x={108} y={136} fontSize={13} fontWeight={700} fill="var(--ink)">INSTRUCTION</text>
      <text x={108} y={158} fontSize={13} fill="var(--ink-2)">strict JSON · fields name, score</text>
      {Array.from({ length: examples }).map((_, i) => (
        <g key={i} className="anim-pop" style={{ animationDelay: `${i * 120}ms` }}>
          <rect x={94} y={182 + i * 66} width={302} height={56} rx={9} fill="var(--orange)" opacity={0.85} stroke="var(--ink)" strokeWidth={1.4} />
          <text x={108} y={203 + i * 66} fontSize={13} fontWeight={700} fill="var(--ink)">EXAMPLE {i + 1} {i === 1 ? "· edge case" : i === 2 ? "· failure + recovery" : "· happy path"}</text>
          <text x={108} y={225 + i * 66} fontSize={13} fill="var(--ink-2)" fontFamily="monospace">
            {i === 0 ? '{"name":"size M","score":0.9}' : i === 1 ? '{"name":"Bob\\u0027s","score":0.4}' : '{"unsure":true}'}
          </text>
        </g>
      ))}

      {/* accuracy gauge */}
      <Gauge x={770} y={110} pct={acc} label={`${acc}%`} />
      <text x={770} y={152} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">FORMAT COMPLIANCE</text>

      {/* token cost */}
      <Bar x={560} y={210} w={300} pct={(examples + 1) * 26} label="input tokens" value={[120, 290, 460, 630][examples]} color="var(--info-2)" />

      {/* style leak */}
      {s >= 5 && (
        <>
          <ellipse cx={245} cy={240} rx={200} ry={130} fill="url(#cool)" />
          <Pill x={770} y={280} text="tone copies the examples" tone="violet" icon="eye" />
        </>
      )}
      {/* schema mode */}
      {s >= 7 && (
        <>
          <Pill x={770} y={330} text="schema mode: format is enforced" tone="green" icon="gear" />
          <Pill x={770} y={368} text="examples still teach judgment" tone="white" icon="book" />
        </>
      )}
      {s >= 8 && (
        <text x={500} y={455} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">
          2–4 diverse examples ≈ the whole win · rules can't show, examples can
        </text>
      )}
    </SceneSvg>
  );
}

// ————————————————————————————————————————————————
// 05 · Chain of Thought
// ————————————————————————————————————————————————
export function SceneCoT({ step, paused }: SceneProps) {
  const s = step;
  const thinking = s >= 2;
  const steps = thinking ? Math.min(4, s - 1) : 0;
  return (
    <SceneSvg paused={paused} replayKey={step} viewBox="0 0 1000 470">
      {/* question card */}
      <rect x={70} y={80} width={320} height={150} rx={12} fill="var(--sheet)" stroke="var(--ink)" strokeWidth={2} />
      <text x={90} y={108} fontSize={13} fontWeight={700} fill="var(--muted)">QUESTION</text>
      <text x={90} y={136} fontSize={13} fontWeight={600} fill="var(--ink-2)">train A 14:40 + 2h25m ·</text>
      <text x={90} y={158} fontSize={13} fontWeight={600} fill="var(--ink-2)">train B 15:15 + 1h50m</text>
      <text x={90} y={194} fontSize={14} fontWeight={700} fill="var(--ink)">which arrives first?</text>

      {/* direct wrong answer */}
      {s <= 1 && (
        <>
          <Flow d="M 390 153 C 430 153, 460 153, 505 153" color="var(--danger)" marker="rust" visible />
          <rect x={510} y={118} width={240} height={70} rx={12} fill="var(--rust-tile)" stroke="var(--rust)" strokeWidth={2} className="anim-pop" />
          <text x={630} y={148} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--rust)">✗ one-shot answer</text>
          <text x={630} y={172} textAnchor="middle" fontSize={13} fill="var(--ink-2)">arithmetic slip locks in · 58%</text>
        </>
      )}
      {s === 1 && (
        <text x={300} y={272} textAnchor="middle" fontSize={13} fill="var(--muted)">left-to-right generation has no brakes — early tokens commit</text>
      )}

      {/* trigger */}
      {s >= 2 && (
        <>
          <Pill x={230} y={272} text="+ let's think step by step" tone="violet" icon="spark" />
          <Flow d="M 390 155 C 440 162, 470 178, 505 192" color="var(--ok)" marker="green" />
          {/* thought ladder */}
          {Array.from({ length: steps }).map((_, i) => (
            <g key={i} className="anim-pop" style={{ animationDelay: `${i * 140}ms` }}>
              <rect x={510} y={100 + i * 56} width={330} height={44} rx={9} fill="var(--blue)" opacity={0.9} stroke="var(--ink)" strokeWidth={1.4} />
              <text x={526} y={127 + i * 56} fontSize={13} fontWeight={600} fill="var(--ink)">
                {["Step 1 · 14:40 + 2:25 = 17:05", "Step 2 · 15:15 + 1:50 = 17:05", "Step 3 · tie → compare distance", "Answer · train A, earlier tie-break"][i]}
              </text>
            </g>
          ))}
        </>
      )}

      {/* accuracy meter — lifted so the label never crowds the recap line */}
      <Gauge x={770} y={390} pct={s <= 1 ? 58 : s <= 2 ? 79 : s === 3 ? 84 : 86} label={`${s <= 1 ? 58 : s <= 2 ? 79 : s === 3 ? 84 : 86}%`} />
      <text x={770} y={434} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">ACCURACY</text>

      {s === 4 && <Pill x={770} y={340} text="worked example fixes step format" tone="white" icon="doc" />}
      {s >= 5 && s < 9 && <Pill x={230} y={316} text="output 45 → 260 tok · 1.2 s → 4.9 s" tone="rust" icon="coins" />}
      {s === 6 && <Pill x={230} y={354} text="easy tasks get worse — route by difficulty" tone="rust" icon="warn" />}
      {s === 7 && <Pill x={230} y={354} text="steps are narration, not the real math" tone="violet" icon="eye" />}
      {s === 8 && <Pill x={230} y={354} text="reasoning models: same idea, internalized" tone="green" icon="brain" />}
      {s >= 9 && (
        <text x={500} y={455} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">
          58% → 86% · paid in tokens and seconds · switch it off where it's easy
        </text>
      )}
    </SceneSvg>
  );
}

// ————————————————————————————————————————————————
// 06 · Structured Output
// ————————————————————————————————————————————————
export function SceneStructured({ step, paused }: SceneProps) {
  const s = step;
  const schemaMode = s >= 4;
  const parse = [71, 71, 93, 93, 99, 100, 100, 100, 100][s];
  return (
    <SceneSvg paused={paused} replayKey={step} viewBox="0 0 1000 470">
      {/* model */}
      <IsoBox x={150} y={280} hw={64} hh={32} h={72} tone="blue" label="LLM" icon="brain" />
      {/* raw output */}
      <rect x={300} y={80} width={240} height={130} rx={12} fill="var(--sheet)" stroke="var(--ink)" strokeWidth={1.8} className="anim-pop" />
      <text x={420} y={104} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">MODEL OUTPUT</text>
      <text x={316} y={136} fontSize={13} fill={s === 0 ? "var(--rust)" : "var(--ink-2)"} fontFamily="monospace">
        {s === 0 ? "Sure! Here's your JSON:" : s <= 3 ? '{"review":"great…",' : '{"score":0.93,'}
      </text>
      <text x={316} y={158} fontSize={13} fill={s === 0 ? "var(--rust)" : "var(--ink-2)"} fontFamily="monospace">
        {s === 0 ? '{"score":0.93,}' : s <= 3 ? '"score":"high"}' : '"items":[…]}'}
      </text>
      <text x={316} y={184} fontSize={13} fill="var(--muted-2)">
        {s === 0 ? "↑ chatter + trailing comma" : s === 2 ? "↑ type error: score" : ""}
      </text>
      <Flow d="M 214 244 C 250 220, 276 196, 296 178" color="var(--info)" marker="blue" visible />

      {/* validator gate */}
      <IsoBox x={700} y={250} hw={56} hh={28} h={56} tone={s === 0 || s === 2 ? "rose" : "green"} label="Validator" icon="shield" pop={s >= 2} />
      <Flow d="M 540 150 C 580 162, 615 175, 642 188" color={s === 0 || s === 2 ? "var(--danger)" : "var(--ok)"} marker={s === 0 || s === 2 ? "rust" : "green"} visible={s >= 2} />

      {/* accepted / rejected */}
      {s >= 2 && (
        <g className="anim-pop">
          <Pill x={880} y={330} text={parse === 100 ? "accepted" : `${parse}% parse`} tone={s === 0 || s === 2 ? "rust" : "green"} icon="check" />
          <Flow d="M 728 268 C 770 292, 800 306, 832 318" color={s === 0 || s === 2 ? "var(--danger)" : "var(--ok)"} marker={s === 0 || s === 2 ? "rust" : "green"} dot={false} />
        </g>
      )}

      {/* schema funnel */}
      {schemaMode && (
        <>
          <g className="anim-pop">
            <path d="M 480 300 L 660 300 L 620 356 L 520 356 Z" fill="var(--green)" opacity={0.5} stroke="var(--ink)" strokeWidth={1.6} />
            <text x={570} y={333} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--ink)">SCHEMA MODE</text>
          </g>
          <text x={570} y={388} textAnchor="middle" fontSize={13} fill="var(--muted)">invalid tokens can't be sampled</text>
        </>
      )}

      {/* retry loop — arrow tip lands on the LLM's right face */}
      {s === 3 && (
        <>
          <Flow d="M 644 262 C 520 336, 360 336, 174 300" color="var(--danger)" marker="rust" dash />
          <Pill x={390} y={352} text="retry: error fed back → repaired" tone="rust" icon="wrench" />
        </>
      )}

      {/* schema design — checklist moved right so it clears the LLM's label pill */}
      {s === 6 && (
        <g className="anim-pop">
          <CheckItem x={200} y={344} text="flat objects, short names" done />
          <CheckItem x={200} y={372} text="enums for categories" done />
          <CheckItem x={200} y={400} text='"unsure" escape hatch' done />
        </g>
      )}
      {s === 7 && <Pill x={210} y={340} text="streaming composes: validate at stream close" tone="violet" icon="bolt" />}
      {s >= 8 && (
        <text x={500} y={455} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">
          prompt for shape · validate for meaning · constrain for syntax
        </text>
      )}
    </SceneSvg>
  );
}
