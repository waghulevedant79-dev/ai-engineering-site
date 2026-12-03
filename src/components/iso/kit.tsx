"use client";

import React, { useEffect, useRef } from "react";

// ———————————————————————————————
// shared defs (arrowheads + glow), rendered once per scene svg
// ———————————————————————————————
export function SceneDefs() {
  return (
    <defs>
      {(Object.keys(MARKER_COLORS) as (keyof typeof MARKER_COLORS)[]).map((k) => (
        <marker
          key={k}
          id={`ah-${k}`}
          viewBox="0 0 10 10"
          refX="7.5"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path d="M0 1.2 L9 5 L0 8.8 Z" fill={MARKER_COLORS[k]} />
        </marker>
      ))}
      <radialGradient id="hot" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="var(--danger)" stopOpacity="0.30" />
        <stop offset="60%" stopColor="var(--danger)" stopOpacity="0.10" />
        <stop offset="100%" stopColor="var(--danger)" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="cool" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="var(--ok-2)" stopOpacity="0.26" />
        <stop offset="100%" stopColor="var(--ok-2)" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

const MARKER_COLORS = {
  ink: "var(--ink)",
  rust: "var(--danger)",
  green: "var(--ok)",
  violet: "var(--brand-2)",
  blue: "var(--info)",
  muted: "var(--muted)",
};

// ———————————————————————————————
// scene svg wrapper: handles pause + replay remount
// ———————————————————————————————
export function SceneSvg({
  paused,
  replayKey,
  children,
  viewBox = "0 0 780 470",
  className,
}: {
  paused: boolean;
  replayKey: number;
  children: React.ReactNode;
  viewBox?: string;
  className?: string;
}) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    try {
      if (paused) svg.pauseAnimations();
      else svg.unpauseAnimations();
    } catch {}
  }, [paused, replayKey]);
  return (
    <svg
      ref={ref}
      key={replayKey}
      viewBox={viewBox}
      preserveAspectRatio="xMidYMid meet"
      className={className ?? "absolute inset-0 h-full w-full"}
      role="img"
      aria-label="animated lesson diagram"
    >
      <SceneDefs />
      {children}
    </svg>
  );
}

// ———————————————————————————————
// tiny stroke icons (ink), drawn in a 20x20 box centered at 0,0
// ———————————————————————————————
export type IconName =
  | "server"
  | "globe"
  | "db"
  | "doc"
  | "docs"
  | "brain"
  | "chip"
  | "user"
  | "users"
  | "spark"
  | "search"
  | "clock"
  | "coins"
  | "gauge"
  | "shield"
  | "wrench"
  | "book"
  | "bolt"
  | "check"
  | "warn"
  | "gear"
  | "send"
  | "eye"
  | "filter"
  | "code"
  | "mail"
  | "key"
  | "cal"
  | "target";

const ICON_PATHS: Record<IconName, React.ReactNode> = {
  server: (
    <>
      <rect x="-7" y="-8" width="14" height="7" rx="1.6" />
      <rect x="-7" y="1" width="14" height="7" rx="1.6" />
      <circle cx="-3.6" cy="-4.5" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="-3.6" cy="4.5" r="0.9" fill="currentColor" stroke="none" />
    </>
  ),
  globe: (
    <>
      <circle cx="0" cy="0" r="8" />
      <ellipse cx="0" cy="0" rx="3.6" ry="8" />
      <path d="M-8 0 H8 M-6.8 -4 H6.8 M-6.8 4 H6.8" />
    </>
  ),
  db: (
    <>
      <ellipse cx="0" cy="-5.4" rx="7" ry="2.8" />
      <path d="M-7 -5.4 V5.4 A7 2.8 0 0 0 7 5.4 V-5.4" />
      <path d="M-7 0 A7 2.8 0 0 0 7 0" />
    </>
  ),
  doc: (
    <>
      <path d="M-6.5 -8.5 H3.5 L6.5 -5.5 V8.5 H-6.5 Z" />
      <path d="M3.5 -8.5 V-5.5 H6.5" />
      <path d="M-3.8 -2.4 H3.8 M-3.8 0.8 H3.8 M-3.8 4 H1.6" />
    </>
  ),
  docs: (
    <>
      <rect x="-8" y="-7" width="10" height="13" rx="1.4" />
      <path d="M2 -4 H6.5 V8.5 H-2 V6" />
    </>
  ),
  brain: (
    <>
      <path d="M-1.4 -7 C-6 -7 -8 -4 -7 -1 C-9 1 -7 5.5 -3 5.8 C-1.5 7.6 2 7.4 3 5.6 C7.4 5 8.6 1 6.4 -1.4 C7.6 -4.6 4.8 -7.4 1.6 -6.6 C0.9 -7.4 -0.4 -7.4 -1.4 -7 Z" />
      <path d="M-0.2 -6.6 V6" />
    </>
  ),
  chip: (
    <>
      <rect x="-5.5" y="-5.5" width="11" height="11" rx="2" />
      <rect x="-1.8" y="-1.8" width="3.6" height="3.6" fill="currentColor" stroke="none" />
      <path d="M-3 -5.5 V-8.6 M3 -5.5 V-8.6 M-3 5.5 V8.6 M3 5.5 V8.6 M-5.5 -3 H-8.6 M-5.5 3 H-8.6 M5.5 -3 H8.6 M5.5 3 H8.6" />
    </>
  ),
  user: (
    <>
      <circle cx="0" cy="-3.6" r="3.1" />
      <path d="M-5.8 7 C-5.8 2.9 5.8 2.9 5.8 7 Z" />
    </>
  ),
  users: (
    <>
      <circle cx="-3.4" cy="-3.4" r="2.7" />
      <path d="M-8.6 6.4 C-8.6 2.8 -0.4 2.8 -0.4 6.4 Z" />
      <circle cx="4.2" cy="-2.6" r="2.4" />
      <path d="M0.6 6.6 C0.6 3.4 8.4 3.4 8.4 6.6 Z" />
    </>
  ),
  spark: (
    <path d="M0 -8.5 L1.9 -2.4 L8.2 -1.6 L3.4 2.4 L5 8.4 L0 4.9 L-5 8.4 L-3.4 2.4 L-8.2 -1.6 L-1.9 -2.4 Z" />
  ),
  search: (
    <>
      <circle cx="-1.6" cy="-1.6" r="5.4" />
      <path d="M2.4 2.4 L7.4 7.4" />
    </>
  ),
  clock: (
    <>
      <circle cx="0" cy="0" r="7.6" />
      <path d="M0 -4 V0 L3 2.4" />
    </>
  ),
  coins: (
    <>
      <ellipse cx="0" cy="-4.2" rx="7" ry="2.7" />
      <path d="M-7 -4.2 V4.2 A7 2.7 0 0 0 7 4.2 V-4.2" />
    </>
  ),
  gauge: (
    <>
      <circle cx="0" cy="0.8" r="7.2" />
      <path d="M0 0.8 L4 -3.6" />
      <circle cx="0" cy="0.8" r="1" fill="currentColor" stroke="none" />
    </>
  ),
  shield: (
    <path d="M0 -8 L6.6 -5.4 V0.6 C6.6 4.8 3.6 7.4 0 8.6 C-3.6 7.4 -6.6 4.8 -6.6 0.6 V-5.4 Z" />
  ),
  wrench: (
    <path d="M-6.8 6.8 L2 -2 M4.8 -4.8 A5.6 5.6 0 1 1 -1.4 -6.9 L-2.6 -5.6 A4 4 0 0 0 3.4 0.9 L4.8 -0.4 Z" />
  ),
  book: (
    <>
      <path d="M0 -6 C-2.6 -7.8 -7 -7.4 -7 -7.4 V5.8 C-7 5.8 -2.6 5.4 0 7.2 C2.6 5.4 7 5.8 7 5.8 V-7.4 C7 -7.4 2.6 -7.8 0 -6 Z" />
      <path d="M0 -6 V7.2" />
    </>
  ),
  bolt: <path d="M2.4 -8.4 L-4.6 0.6 H-0.4 L-2.2 8.4 L4.8 -1 H0.6 Z" />,
  check: <path d="M-6 0.6 L-1.8 4.8 L6 -4" />,
  warn: (
    <>
      <path d="M0 -7.8 L7.6 6.4 H-7.6 Z" />
      <path d="M0 -3.4 V1.4" />
      <circle cx="0" cy="3.9" r="0.95" fill="currentColor" stroke="none" />
    </>
  ),
  gear: (
    <>
      <circle cx="0" cy="0" r="3" />
      <path d="M0 -7.6 V-4.8 M0 4.8 V7.6 M-7.6 0 H-4.8 M4.8 0 H7.6 M-5.4 -5.4 L-3.4 -3.4 M3.4 3.4 L5.4 5.4 M5.4 -5.4 L3.4 -3.4 M-3.4 3.4 L-5.4 5.4" />
    </>
  ),
  send: <path d="M-7.4 1.6 L7.6 -6.4 L2.6 7.4 L-0.4 1.8 Z M7.6 -6.4 L-2.6 3.4" />,
  eye: (
    <>
      <path d="M-7.8 0 C-4.4 -5.4 4.4 -5.4 7.8 0 C4.4 5.4 -4.4 5.4 -7.8 0 Z" />
      <circle cx="0" cy="0" r="2.4" />
    </>
  ),
  filter: <path d="M-7.4 -6.4 H7.4 L2.6 -0.6 V6.8 L-2.6 4.2 V-0.6 Z" />,
  code: <path d="M-6.4 -4.4 L-10 0 L-6.4 4.4 M6.4 -4.4 L10 0 L6.4 4.4 M-1.8 -6 L1.8 6" />,
  mail: (
    <>
      <rect x="-7.6" y="-5.4" width="15.2" height="10.8" rx="1.6" />
      <path d="M-7.6 -4.4 L0 1.4 L7.6 -4.4" />
    </>
  ),
  key: (
    <>
      <circle cx="-3.6" cy="0" r="4.2" />
      <path d="M0.6 0 H7.6 M5.2 0 V2.6 M7.6 0 V2" />
    </>
  ),
  cal: (
    <>
      <rect x="-7.4" y="-6" width="14.8" height="12.8" rx="1.6" />
      <path d="M-7.4 -1.6 H7.4 M-3.4 -8 V-4 M3.4 -8 V-4" />
    </>
  ),
  target: (
    <>
      <circle cx="0" cy="0" r="7.4" />
      <circle cx="0" cy="0" r="3.4" />
      <circle cx="0" cy="0" r="0.9" fill="currentColor" stroke="none" />
    </>
  ),
};

export function Icon({
  name,
  x,
  y,
  s = 1,
  color,
}: {
  name: IconName;
  x: number;
  y: number;
  s?: number;
  color?: string;
}) {
  return (
    <g
      transform={`translate(${x} ${y}) scale(${s})`}
      fill="none"
      stroke={color ?? "var(--ink)"}
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ color: color ?? "var(--ink)" }}
    >
      {ICON_PATHS[name]}
    </g>
  );
}

// ———————————————————————————————
// pill: bordered rounded label chip
// ———————————————————————————————
export type PillTone = "white" | "green" | "violet" | "rust" | "orange" | "blue" | "teal";

const PILL_BG: Record<PillTone, string> = {
  white: "var(--sheet)",
  green: "var(--green)",
  violet: "var(--violet)",
  rust: "var(--rust-tile)",
  orange: "var(--orange)",
  blue: "var(--blue)",
  teal: "var(--teal)",
};

export function Pill({
  x,
  y,
  text,
  icon,
  tone = "white",
  fs = 13,
  bold = false,
  pop = true,
  delay = 0,
  maxW,
}: {
  x: number;
  y: number;
  text: string;
  icon?: IconName;
  tone?: PillTone;
  fs?: number;
  bold?: boolean;
  pop?: boolean;
  delay?: number;
  maxW?: number;
}) {
  const iconW = icon ? 19 : 0;
  let w = 20 + iconW + text.length * (fs * 0.62);
  const twoLine = maxW && w > maxW;
  void twoLine;
  const h = fs + 12;
  return (
    <g
      transform={`translate(${x - w / 2} ${y - h / 2})`}
      className={pop ? "anim-pop" : undefined}
      style={pop ? { animationDelay: `${delay}ms` } : undefined}
    >
      <rect
        width={w}
        height={h}
        rx={h / 2}
        fill={PILL_BG[tone]}
        stroke="var(--ink)"
        strokeWidth="1.7"
      />
      {icon && <Icon name={icon} x={11 + iconW / 2 - 3} y={h / 2} s={0.66} />}
      <text
        x={13 + iconW}
        y={h / 2 + fs * 0.36}
        fontSize={fs}
        fontWeight={bold ? 700 : 500}
        fill="var(--ink)"
        letterSpacing="-0.2"
      >
        {text}
      </text>
    </g>
  );
}

// ———————————————————————————————
// iso box: top/left/right faces + icon + label
// ———————————————————————————————
export function IsoBox({
  x,
  y,
  hw,
  hh,
  h,
  tone,
  label,
  labelPos = "bottom",
  icon,
  iconS = 1,
  pop = true,
  delay = 0,
  glow,
}: {
  x: number;
  y: number; // bottom-center of the box
  hw: number;
  hh: number; // half width / half height of the top diamond
  h: number; // extrusion height
  tone: "blue" | "violet" | "orange" | "green" | "teal" | "rose" | "olive" | "yellow" | "stone";
  label?: string;
  /** where the label pill sits — never printed on the cube faces */
  labelPos?: "bottom" | "top";
  icon?: IconName;
  iconS?: number;
  pop?: boolean;
  delay?: number;
  glow?: "hot" | "cool" | null;
}) {
  const t = `var(--iso-${tone}-t)`;
  const l = `var(--iso-${tone}-l)`;
  const r = `var(--iso-${tone}-r)`;
  const by = y;
  const ty = y - h;
  // faces
  const top = `${x},${ty - hh} ${x + hw},${ty} ${x},${ty + hh} ${x - hw},${ty}`;
  const right = `${x + hw},${ty} ${x + hw},${by} ${x},${by + hh} ${x},${ty + hh}`;
  const left = `${x - hw},${ty} ${x - hw},${by} ${x},${by + hh} ${x},${ty + hh}`;
  return (
    <g
      className={pop ? "anim-pop" : undefined}
      style={pop ? { animationDelay: `${delay}ms` } : undefined}
    >
      {glow && <ellipse cx={x} cy={by - h / 2} rx={hw * 2.1} ry={hh * 2.6} fill={`url(#${glow})`} />}
      <polygon points={top} fill={t} stroke="var(--ink)" strokeWidth="1.5" strokeLinejoin="round" />
      <polygon points={left} fill={l} stroke="var(--ink)" strokeWidth="1.5" strokeLinejoin="round" />
      <polygon points={right} fill={r} stroke="var(--ink)" strokeWidth="1.5" strokeLinejoin="round" />
      {icon && <Icon name={icon} x={x} y={ty - 2} s={iconS * 0.9} />}
      {/* label as a small pill floating clear of the shape — never printed on the faces */}
      {label && labelPos === "bottom" && (
        <Pill x={x} y={by + hh + 15} text={label} fs={13} bold pop={false} />
      )}
      {label && labelPos === "top" && (
        <Pill x={x} y={ty - hh - 17} text={label} fs={13} bold pop={false} />
      )}
    </g>
 );
}

// ———————————————————————————————
// rounded iso slab (platform / pad)
// ———————————————————————————————
/** rounded diamond path through N E S W with corner cutting factor k */
function roundedDiamond(x: number, y: number, hw: number, hh: number, k = 0.22) {
  const N = [x, y - hh], E = [x + hw, y], S = [x, y + hh], W = [x - hw, y];
  const lerp = (a: number[], b: number[], t: number) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const p1 = lerp(N, E, k), p2 = lerp(E, S, k), p3 = lerp(S, W, k), p4 = lerp(W, N, k);
  return `M ${p1[0]} ${p1[1]} Q ${E[0]} ${E[1]} ${p2[0]} ${p2[1]} Q ${S[0]} ${S[1]} ${p3[0]} ${p3[1]} Q ${W[0]} ${W[1]} ${p4[0]} ${p4[1]} Q ${N[0]} ${N[1]} ${p1[0]} ${p1[1]} Z`;
}

export function IsoSlab({
  x,
  y,
  hw,
  hh,
  h,
  tone = "stone",
  r = 14,
  pop = false,
  delay = 0,
}: {
  x: number;
  y: number;
  hw: number;
  hh: number;
  h: number;
  tone?: "blue" | "violet" | "orange" | "green" | "teal" | "rose" | "olive" | "yellow" | "stone";
  r?: number;
  pop?: boolean;
  delay?: number;
}) {
  const t = `var(--iso-${tone}-t)`;
  const l = `var(--iso-${tone}-l)`;
  const rFill = `var(--iso-${tone}-r)`;
  const by = y;
  const ty = y - h;
  const cls = pop ? "anim-pop" : undefined;
  return (
    <g className={cls} style={pop ? { animationDelay: `${delay}ms` } : undefined}>
      {/* side faces: sharp prism below the rounded top */}
      <polygon
        points={`${x + hw},${ty} ${x + hw},${by} ${x},${by + hh} ${x},${ty + hh}`}
        fill={rFill}
        stroke="var(--ink)"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <polygon
        points={`${x - hw},${ty} ${x - hw},${by} ${x},${by + hh} ${x},${ty + hh}`}
        fill={l}
        stroke="var(--ink)"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* rounded top */}
      <path d={roundedDiamond(x, ty, hw, hh)} fill={t} stroke="var(--ink)" strokeWidth="1.5" strokeLinejoin="round" />
      {/* subtle bottom rim to sell the thickness */}
      <path d={roundedDiamond(x, by, hw, hh)} fill="none" stroke="var(--ink)" strokeWidth="1.2" opacity={0.35} />
    </g>
  );
}

// ———————————————————————————————
// laptop (isometric, facing right)
// ———————————————————————————————
export function Laptop({
  x,
  y,
  s = 1,
  pop = false,
  delay = 0,
}: {
  x: number;
  y: number;
  s?: number;
  pop?: boolean;
  delay?: number;
}) {
  return (
    <g
      transform={`translate(${x} ${y}) scale(${s})`}
      className={pop ? "anim-pop" : undefined}
      style={pop ? { animationDelay: `${delay}ms` } : undefined}
    >
      {/* base pad */}
      <path
        d="M -62 8 L 30 -34 L 74 -12 L -18 30 Z"
        fill="var(--iso-stone-r)"
        stroke="var(--ink)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M -18 30 L -18 34 L 74 -8 L 74 -12 Z"
        fill="var(--iso-stone-l)"
        stroke="var(--ink)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M -62 8 L -18 30 L -18 34 L -62 12 Z"
        fill="var(--iso-stone-l)"
        stroke="var(--ink)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M -62 8 L 30 -34 L 74 -12 L -18 30 Z"
        fill="var(--iso-stone-t)"
        stroke="var(--ink)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* keyboard hint */}
      <path
        d="M -14 6 L 34 -16 M -2 14 L 46 -8 M 10 20 L 54 0"
        stroke="var(--muted-2)"
        strokeWidth="1.5"
        fill="none"
      />
      {/* screen: standing, leaning back-left */}
      <path d="M -44 -6 L -50 -74 L 26 -106 L 34 -40 Z" fill="var(--ink)" stroke="var(--ink)" strokeWidth="2" strokeLinejoin="round" />
      <path d="M -39 -10 L -44 -68 L 21 -96 L 28 -42 Z" fill="var(--screen)" stroke="var(--ink)" strokeWidth="1.4" strokeLinejoin="round" />
      {/* browser bar */}
      <path d="M -42 -62 L -46 -66 L 19 -93 L 24 -90 Z" fill="var(--line-strong)" />
      {/* content rows */}
      <path d="M -38 -52 L 14 -74" stroke="var(--violet-deep)" strokeWidth="6" strokeLinecap="round" opacity={0.85} />
      <path d="M -36 -44 L -8 -55" stroke="var(--line-strong)" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M -32 -37 L 18 -58" stroke="var(--line-strong)" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M -28 -30 L 0 -41" stroke="var(--green-3)" strokeWidth="3.4" strokeLinecap="round" />
    </g>
  );
}

// ———————————————————————————————
// flow: arrow path with optional moving dot / dashes
// ———————————————————————————————
export function Flow({
  d,
  color,
  marker = "ink",
  dot = true,
  dash = false,
  dur = 1.8,
  delay = 0,
  width = 2.4,
  pop = true,
  visible = true,
}: {
  d: string;
  color?: string;
  marker?: keyof typeof MARKER_COLORS;
  dot?: boolean;
  dash?: boolean;
  dur?: number;
  delay?: number;
  width?: number;
  pop?: boolean;
  visible?: boolean;
}) {
  if (!visible) return null;
  const c = color ?? "var(--ink)";
  return (
    <g className={pop ? "anim-fade" : undefined}>
      <path
        d={d}
        fill="none"
        stroke={c}
        strokeWidth={width}
        strokeLinecap="round"
        markerEnd={`url(#ah-${marker})`}
        strokeDasharray={dash ? "7 7" : undefined}
        className={dash ? "dash-flow" : undefined}
        opacity={0.92}
      />
      {dot && !dash && (
        <circle r="4.6" fill={c}>
          <animateMotion dur={`${dur}s`} begin={`${delay}s`} repeatCount="indefinite" path={d} />
        </circle>
      )}
      {dot && dash && (
        <circle r="3.8" fill={c}>
          <animateMotion dur={`${dur * 1.4}s`} begin={`${delay}s`} repeatCount="indefinite" path={d} />
        </circle>
      )}
    </g>
  );
}

// ———————————————————————————————
// gauge pill: spinner + mini bar + %
// ———————————————————————————————
export function Gauge({
  x,
  y,
  pct,
  label,
  pop = true,
  delay = 0,
}: {
  x: number;
  y: number;
  pct: number; // 0-100
  label: string;
  pop?: boolean;
  delay?: number;
}) {
  const w = 122;
  const h = 30;
  const good = pct < 45;
  const mid = pct >= 45 && pct < 78;
  const fill = good ? "var(--ok-2)" : mid ? "var(--warn)" : "var(--danger)";
  return (
    <g
      transform={`translate(${x - w / 2} ${y - h / 2})`}
      className={pop ? "anim-pop" : undefined}
      style={pop ? { animationDelay: `${delay}ms` } : undefined}
    >
      <rect width={w} height={h} rx={h / 2} fill="var(--sheet)" stroke="var(--ink)" strokeWidth="1.7" />
      <Icon name="gauge" x={16} y={h / 2} s={0.62} />
      <rect x={30} y={h / 2 - 3.8} width={44} height={7.6} rx={3.8} fill="var(--line-soft)" />
      <rect x={30} y={h / 2 - 3.8} width={Math.max(5, (44 * pct) / 100)} height={7.6} rx={3.8} fill={fill} />
      <text x={w - 10} y={h / 2 + 4.5} textAnchor="end" fontSize="13" fontWeight={700} fill="var(--ink)">
        {label}
      </text>
    </g>
  );
}

// ———————————————————————————————
// token chips row
// ———————————————————————————————
export type TokenTone = "word" | "sub" | "byte" | "gen" | "sys" | "doc" | "q" | "muted";
const TOKEN_BG: Record<TokenTone, string> = {
  word: "var(--green)",
  sub: "var(--blue)",
  byte: "var(--rust-tile)",
  gen: "var(--violet)",
  sys: "var(--violet-tile)",
  doc: "var(--orange)",
  q: "var(--green-tile)",
  muted: "var(--card-2)",
};

export function TokenRow({
  x,
  y,
  tokens,
  fs = 13,
  gap = 3,
  pop = true,
  delay = 0,
  stagger = 60,
  anchor = "middle",
}: {
  x: number;
  y: number;
  tokens: { t: string; tone?: TokenTone }[];
  fs?: number;
  gap?: number;
  pop?: boolean;
  delay?: number;
  stagger?: number;
  anchor?: "middle" | "start";
}) {
  const h = fs + 10;
  const widths = tokens.map((tk) => Math.max(h, tk.t.length * fs * 0.62 + 12));
  const total = widths.reduce((a, b) => a + b, 0) + gap * (tokens.length - 1);
  const startX = anchor === "middle" ? x - total / 2 : x;
  const positions = widths.map((_, i) =>
    widths.slice(0, i).reduce((acc, w) => acc + w + gap, startX)
  );
  return (
    <g>
      {tokens.map((tk, i) => {
        const w = widths[i];
        const cx = positions[i];
        const el = (
          <g
            key={i}
            transform={`translate(${cx} ${y - h / 2})`}
            className={pop ? "anim-pop" : undefined}
            style={pop ? { animationDelay: `${delay + i * stagger}ms` } : undefined}
          >
            <rect
              width={w}
              height={h}
              rx={5}
              fill={TOKEN_BG[tk.tone ?? "word"]}
              stroke="var(--ink)"
              strokeWidth="1.3"
            />
            <text
              x={w / 2}
              y={h / 2 + fs * 0.36}
              textAnchor="middle"
              fontSize={fs}
              fontWeight={600}
              fill="var(--ink)"
            >
              {tk.t}
            </text>
          </g>
        );
        return el;
      })}
    </g>
  );
}

// ———————————————————————————————
// horizontal bar (comparisons)
// ———————————————————————————————
export function Bar({
  x,
  y,
  w,
  pct,
  label,
  value,
  color = "var(--ok-2)",
  fs = 13,
  pop = true,
  delay = 0,
}: {
  x: number;
  y: number;
  w: number;
  pct: number;
  label: string;
  value?: string | number;
  color?: string;
  fs?: number;
  pop?: boolean;
  delay?: number;
}) {
  const labelW = label.length * fs * 0.62;
  const valStr = value === undefined ? "" : String(value);
  const valW = valStr.length * fs * 0.58;
  // keep the label and the value in their own space above the bar — if they
  // would collide, the value moves inside the track's right end instead
  const collide = labelW + valW + 16 > w;
  return (
    <g
      className={pop ? "anim-pop" : undefined}
      style={pop ? { animationDelay: `${delay}ms` } : undefined}
    >
      <text x={x} y={y - 6} fontSize={fs} fontWeight={600} fill="var(--ink-2)">
        {label}
      </text>
      {value && !collide && (
        <text x={x + w} y={y - 6} textAnchor="end" fontSize={fs} fontWeight={700} fill="var(--ink)">
          {value}
        </text>
      )}
      {value && collide && (
        <text x={x + w - 5} y={y + 13.5} textAnchor="end" fontSize={fs - 1} fontWeight={700} fill="var(--ink)">
          {value}
        </text>
      )}
      <rect x={x} y={y + 2} width={w} height={14} rx={7} fill="var(--card-2)" stroke="var(--line-strong)" strokeWidth="1.3" />
      <rect x={x + 1.5} y={y + 3.5} width={Math.max(5, ((w - 3) * pct) / 100)} height={11} rx={5.5} fill={color} />
    </g>
  );
}

// ———————————————————————————————
// person avatar
// ———————————————————————————————
export function Person({
  x,
  y,
  color = "var(--brand-3)",
  s = 1,
  pop = true,
  delay = 0,
}: {
  x: number;
  y: number;
  color?: string;
  s?: number;
  pop?: boolean;
  delay?: number;
}) {
  return (
    <g
      transform={`translate(${x} ${y}) scale(${s})`}
      className={pop ? "anim-pop" : undefined}
      style={pop ? { animationDelay: `${delay}ms` } : undefined}
    >
      <circle cx="0" cy="-7" r="6.4" fill={color} stroke="var(--ink)" strokeWidth="1.6" />
      <path
        d="M -9 12 C -9 -1 9 -1 9 12 Z"
        fill={color}
        stroke="var(--ink)"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </g>
  );
}

// ———————————————————————————————
// checklist row (small square with check)
// ———————————————————————————————
export function CheckItem({
  x,
  y,
  text,
  done,
  fs = 13,
  pop = true,
  delay = 0,
}: {
  x: number;
  y: number;
  text: string;
  done: boolean;
  fs?: number;
  pop?: boolean;
  delay?: number;
}) {
  return (
    <g
      className={pop ? "anim-pop" : undefined}
      style={pop ? { animationDelay: `${delay}ms` } : undefined}
    >
      <rect x={x} y={y - fs} width={fs + 4} height={fs + 4} rx={4}
        fill={done ? "var(--green)" : "var(--sheet)"}
        stroke="var(--ink)" strokeWidth="1.4" />
      {done && <Icon name="check" x={x + (fs + 4) / 2} y={y - fs / 2 + 1.2} s={0.55} />}
      <text x={x + fs + 13} y={y + 1} fontSize={fs} fontWeight={500} fill="var(--ink-2)">
        {text}
      </text>
    </g>
  );
}
