"use client";

import * as React from "react";
import Image from "next/image";

import { Tags } from "@/components/tags";
import { cn } from "@/lib/utils";

/** Which illustration a card shows. */
export type BentoArt = "paths" | "risk" | "runtime" | "tripwire" | "audit" | "crypto";

export interface BentoFeature {
  art: BentoArt;
  title: string;
  body: string;
  /** The real technical terms, shown as small tags. */
  tags?: string[];
}

interface BentoFeaturesProps {
  id?: string;
  eyebrow: string;
  heading: string;
  body?: string;
  features: BentoFeature[];
  className?: string;
}

/*
 * Colour carries meaning here, and everything else stays neutral:
 * brand green is Vulnfrog itself or "fine", amber is "look at this soon", red is danger.
 */
const ACCENT = "var(--bf-accent)";
const WARN = "#f59e0b";
const DANGER = "#ef4444";
/** The exploit-risk dial, low to high. */
const RISK_SCALE = ["#3d9a3a", "#93b833", "#f2b41f", "#f07a2a", "#e5484d"];

const tint = (color: string, pct: number, other: string) => `color-mix(in srgb, ${color} ${pct}%, ${other})`;

/**
 * Card widths. Phones: one column. Tablets: two.
 * From lg up, two rows on a 12-column grid: one wide card and two narrow ones, then three equal ones.
 * Only the narrow slots (2nd and 3rd) suit the small illustrations (dial, tripwire).
 */
const SPANS = ["lg:col-span-6", "lg:col-span-3", "lg:col-span-3", "lg:col-span-4", "lg:col-span-4", "lg:col-span-4"];

const STYLES = `
@keyframes bf-ping { 0% { transform: scale(1); opacity: .6 } 75%, 100% { transform: scale(2.4); opacity: 0 } }
@keyframes bf-halo { 0%, 100% { transform: scale(1); opacity: 1 } 50% { transform: scale(1.09); opacity: .55 } }
@keyframes bf-float { 0%, 100% { transform: translateY(0) rotate(var(--bf-r, 0deg)) } 50% { transform: translateY(-7px) rotate(calc(var(--bf-r, 0deg) + 5deg)) } }
@keyframes bf-dash { from { stroke-dashoffset: 116 } to { stroke-dashoffset: 0 } }
@keyframes bf-breathe { 0%, 100% { transform: scale(1); opacity: 1 } 50% { transform: scale(1.06); opacity: .8 } }
@keyframes bf-scan { 0% { top: 0; opacity: 0 } 15%, 85% { opacity: 1 } 100% { top: 100%; opacity: 0 } }
@keyframes bf-cursor {
  0% { transform: translate(124px, 86px); opacity: 0 }
  10% { opacity: 1 }
  38%, 42% { transform: translate(50px, 9px) scale(1) }
  46% { transform: translate(50px, 9px) scale(.84) }
  52%, 68% { transform: translate(50px, 9px) scale(1); opacity: 1 }
  100% { transform: translate(130px, 78px); opacity: 0 }
}
@keyframes bf-press { 0%, 43% { transform: scale(1) } 47% { transform: scale(.95) } 57%, 100% { transform: scale(1) } }
@keyframes bf-ripple { 0%, 45% { transform: scale(1); opacity: 0 } 47% { opacity: .7 } 72%, 100% { transform: scale(1.32, 1.85); opacity: 0 } }
/* !important: each inline animation shorthand resets play-state to running, and inline beats this sheet. */
.bf-root:not([data-playing="true"]) [data-bf-anim] { animation-play-state: paused !important; }
.bf-origin { transform-box: fill-box; transform-origin: center; }
@media (prefers-reduced-motion: reduce) {
  .bf-root [data-bf-anim] { animation: none !important; }
  .bf-root [data-bf-enter] { transition: none !important; }
}
`;

function Frog({ className }: { className?: string }) {
  return <Image src="/vulnfrog-mark.png" alt="" width={64} height={64} className={cn("object-contain", className)} />;
}

function LogoTile({ size, radius }: { size: number; radius: number }) {
  return (
    <div
      className="relative flex items-center justify-center bg-white"
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        boxShadow: `inset 0 0 0 1px rgba(0,0,0,.08), 0 10px 24px -8px ${tint(ACCENT, 70, "transparent")}`,
      }}
    >
      <Frog className="h-[66%] w-[66%]" />
    </div>
  );
}

/* ------------------------- Doors left open: signals joining into one finding ------------------------- */

const PATHS: Array<{ chip?: { x: number; y: number; w: number; label: string }; d: string; dot: [number, number] }> = [
  { chip: { x: 26, y: 50, w: 100, label: "Docker :2375" }, d: "M126 62H150Q160 62 160 72V84Q160 94 170 94H196", dot: [126, 62] },
  { chip: { x: 316, y: 26, w: 108, label: "--privileged" }, d: "M316 38H300Q290 38 290 48V78Q290 88 280 88H264", dot: [316, 38] },
  { chip: { x: 352, y: 96, w: 84, label: "Public IP" }, d: "M352 108H264", dot: [352, 108] },
  { chip: { x: 328, y: 160, w: 86, label: "Root SSH" }, d: "M328 172H300Q290 172 290 162V138Q290 128 280 128H264", dot: [328, 172] },
  { chip: { x: 58, y: 150, w: 66, label: "Old TLS" }, d: "M124 162H150Q160 162 160 152V132Q160 122 170 122H196", dot: [124, 162] },
  { d: "M150 20H220Q230 20 230 30V74", dot: [150, 20] },
  { d: "M84 108H196", dot: [84, 108] },
];

function PathsArt() {
  return (
    <div className="absolute inset-0 flex items-center justify-center px-3">
      <svg viewBox="0 0 460 210" className="w-full max-w-[470px] text-foreground">
        {PATHS.map((item, i) => (
          <g key={i}>
            <path d={item.d} fill="none" stroke="currentColor" strokeOpacity=".16" strokeWidth="1.5" strokeLinecap="round" />
            <path
              data-bf-anim
              d={item.d}
              fill="none"
              pathLength={100}
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray="11 100"
              style={{
                stroke: ACCENT,
                animation: `bf-dash ${2.6 + (i % 3) * 0.5}s linear ${-i * 0.55}s infinite`,
              }}
            />
            <circle cx={item.dot[0]} cy={item.dot[1]} r="3" className="fill-card" stroke="currentColor" strokeOpacity=".3" strokeWidth="1.5" />
          </g>
        ))}

        {PATHS.map(({ chip }, i) =>
          chip ? (
            <g key={`chip-${i}`}>
              <rect
                x={chip.x + 0.5}
                y={chip.y + 0.5}
                width={chip.w - 1}
                height="23"
                rx="11.5"
                className="fill-card"
                stroke="currentColor"
                strokeOpacity=".2"
              />
              <text
                x={chip.x + chip.w / 2}
                y={chip.y + 12.5}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="11.5"
                fontWeight="500"
                fill="currentColor"
                fillOpacity=".8"
                className="font-mono"
              >
                {chip.label}
              </text>
            </g>
          ) : null,
        )}

        <rect
          data-bf-anim
          x="184"
          y="62"
          width="92"
          height="92"
          rx="26"
          className="bf-origin"
          style={{ fill: tint(ACCENT, 18, "transparent"), animation: "bf-halo 3.2s ease-in-out infinite" }}
        />
        <rect x="196" y="74" width="68" height="68" rx="19" fill="#fff" />
        <rect x="196.5" y="74.5" width="67" height="67" rx="18.5" fill="none" stroke="#000" strokeOpacity=".08" />
        <foreignObject x="196" y="74" width="68" height="68">
          <div className="flex h-full w-full items-center justify-center">
            <Frog className="h-[66%] w-[66%]" />
          </div>
        </foreignObject>
      </svg>
    </div>
  );
}

/* --------------------------- Known bugs: exploit-risk dial (EPSS) --------------------------- */

const GAUGE = { cx: 130, cy: 132, r: 92, segments: 5 };
const GAUGE_SEQUENCE = [0.74, 0.52, 0.88, 0.63];

function gaugePoint(deg: number, r: number) {
  const a = (deg * Math.PI) / 180;
  // Rounded so server and browser print the same path (their trig differs in the last digits).
  const round = (n: number) => Math.round(n * 100) / 100;
  return [round(GAUGE.cx + r * Math.cos(a)), round(GAUGE.cy + r * Math.sin(a))] as const;
}

function useTween(target: number, ms = 1000) {
  const [value, setValue] = React.useState(target);
  const current = React.useRef(target);
  React.useEffect(() => {
    const from = current.current;
    const start = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const t = Math.min((now - start) / ms, 1);
      current.current = from + (target - from) * (1 - Math.pow(1 - t, 3));
      setValue(current.current);
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return value;
}

function RiskArt({ value }: { value: number }) {
  const shown = useTween(value);
  const span = 180 / GAUGE.segments;
  const fade = "linear-gradient(to bottom, #000 62%, transparent 98%)";
  // The dot and the pill take the colour of the segment the needle is heading to.
  const level = RISK_SCALE[Math.min(RISK_SCALE.length - 1, Math.floor(value * RISK_SCALE.length))];
  const fadeColor = "background-color .7s ease, color .7s ease";

  return (
    <div className="absolute inset-0">
      <div className="absolute top-4 left-5 flex items-center gap-2 text-[13px] font-medium text-foreground/80">
        <span className="relative flex size-2.5">
          <span
            data-bf-anim
            className="absolute inset-0 rounded-full"
            style={{ background: level, transition: fadeColor, animation: "bf-ping 1.8s cubic-bezier(0,0,.2,1) infinite" }}
          />
          <span className="relative size-2.5 rounded-full" style={{ background: level, transition: fadeColor }} />
        </span>
        Exploit risk
      </div>
      <div
        className="absolute top-4 right-5 rounded-full px-2 py-0.5 font-mono text-[12px] font-semibold tabular-nums"
        style={{ color: tint(level, 70, "currentColor"), background: tint(level, 16, "transparent"), transition: fadeColor }}
      >
        EPSS {Math.round(shown * 100)}%
      </div>

      <div className="absolute inset-x-0 bottom-0 flex justify-center" style={{ maskImage: fade, WebkitMaskImage: fade }}>
        <svg viewBox="0 0 260 150" className="w-[290px] max-w-[94%] text-foreground">
          {RISK_SCALE.map((color, i) => {
            const [x0, y0] = gaugePoint(180 + i * span + 1.2, GAUGE.r);
            const [x1, y1] = gaugePoint(180 + (i + 1) * span - 1.2, GAUGE.r);
            return (
              <path
                key={color}
                d={`M${x0} ${y0} A${GAUGE.r} ${GAUGE.r} 0 0 1 ${x1} ${y1}`}
                fill="none"
                strokeWidth="30"
                style={{ stroke: color, opacity: value * GAUGE.segments > i + 0.15 ? 1 : 0.26, transition: "opacity .7s ease" }}
              />
            );
          })}
          <path
            d={`M${GAUGE.cx - 70} ${GAUGE.cy} A70 70 0 0 1 ${GAUGE.cx + 70} ${GAUGE.cy} Z`}
            className="fill-muted stroke-border"
            strokeWidth="1"
          />
          {Array.from({ length: 13 }, (_, i) => {
            const [x0, y0] = gaugePoint(180 + i * 15, 62);
            const [x1, y1] = gaugePoint(180 + i * 15, i % 3 === 0 ? 54 : 58);
            return (
              <line
                key={i}
                x1={x0}
                y1={y0}
                x2={x1}
                y2={y1}
                stroke="currentColor"
                strokeOpacity={i % 3 === 0 ? 0.35 : 0.18}
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            );
          })}
          <path
            d={`M${GAUGE.cx - 36} ${GAUGE.cy} A36 36 0 0 1 ${GAUGE.cx + 36} ${GAUGE.cy} Z`}
            className="fill-card stroke-border"
            strokeWidth="1"
          />
          <g transform={`translate(${GAUGE.cx} ${GAUGE.cy})`}>
            <g
              style={{
                transform: `rotate(${-90 + value * 180}deg)`,
                transition: "transform 1.25s cubic-bezier(.3,1.5,.5,1)",
                filter: "drop-shadow(0 2px 3px rgba(0,0,0,.28))",
              }}
            >
              <path d="M-4.5 0 L-1 -84 Q0 -87 1 -84 L4.5 0 Z" fill="currentColor" fillOpacity=".88" />
            </g>
            <circle r="9" className="fill-card" stroke="currentColor" strokeOpacity=".8" strokeWidth="3" />
          </g>
        </svg>
      </div>
    </div>
  );
}

/* ------------------------ Attacks in progress: runtime events passing the frog ------------------------ */

// Drawn in currentColor: the tiles set it to red, since every one of these is a live attack.
const glyph = (children: React.ReactNode) => (
  <svg viewBox="0 0 28 28" className="size-7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);

const EVENT_GLYPHS: React.ReactNode[] = [
  // reverse shell
  glyph(<path d="M6 9l5 5-5 5M14 20h8" />),
  // container escape
  glyph(<><rect x="4" y="11" width="13" height="13" rx="2.5" /><path d="M13 15 23 5M17 5h6v6" /></>),
  // crypto miner
  glyph(<><path d="M14 4 23 9v10l-9 5-9-5V9z" /><circle cx="14" cy="14" r="3" fill="currentColor" /></>),
  // privilege grab
  glyph(<><circle cx="10" cy="14" r="5" /><path d="M15 14h9M21 14v4M24 14v3" /></>),
  // outbound beacon
  glyph(<><circle cx="14" cy="14" r="2.5" fill="currentColor" /><path d="M8.5 8.5a8 8 0 0 0 0 11M19.5 8.5a8 8 0 0 1 0 11" /></>),
  // root
  glyph(<path d="M5 20 7 9l4.5 5L14 6l2.5 8L21 9l2 11z" />),
];

const TILE = 52;
const STEP = 92;

function RuntimeArt() {
  const n = EVENT_GLYPHS.length;
  const keyframes = React.useMemo(() => {
    let kf = "";
    for (let i = 0; i < n; i++) {
      kf += `${((i / n) * 100).toFixed(3)}%, ${(((i + 0.6) / n) * 100).toFixed(3)}% { transform: translateX(${-i * STEP}px); } `;
    }
    return `@keyframes bf-track { ${kf} 100% { transform: translateX(${-n * STEP}px); } }`;
  }, [n]);
  const tiles = [...EVENT_GLYPHS, ...EVENT_GLYPHS, ...EVENT_GLYPHS, ...EVENT_GLYPHS];
  const mask =
    "linear-gradient(90deg, transparent 0%, #000 10%, #000 calc(50% - 68px), transparent calc(50% - 58px), transparent calc(50% + 58px), #000 calc(50% + 68px), #000 90%, transparent 100%)";

  return (
    <div className="absolute inset-0">
      <style>{keyframes}</style>
      <div className="absolute inset-0" style={{ maskImage: mask, WebkitMaskImage: mask }}>
        <div className="absolute top-1/2 left-1/2" style={{ marginLeft: -(n * STEP + TILE / 2), marginTop: -TILE / 2 }}>
          <div
            data-bf-anim
            className="flex"
            style={{ gap: STEP - TILE, animation: `bf-track ${n * 1.9}s cubic-bezier(.7,0,.25,1) infinite` }}
          >
            {tiles.map((g, i) => (
              <div
                key={i}
                className="flex shrink-0 items-center justify-center rounded-[15px] bg-[#1b1b1f] shadow-[0_6px_14px_-6px_rgba(0,0,0,.5),inset_0_1px_0_rgba(255,255,255,.08)] ring-1 ring-foreground/10"
                style={{ width: TILE, height: TILE, color: "#f87171" }}
              >
                {g}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
        <span
          data-bf-anim
          className="absolute top-1/2 left-1/2 -mt-[66px] -ml-[66px] size-[132px] rounded-[36px]"
          style={{ background: tint(ACCENT, 12, "transparent"), animation: "bf-halo 3.2s ease-in-out infinite" }}
        />
        <span
          data-bf-anim
          className="absolute top-1/2 left-1/2 -mt-[54px] -ml-[54px] size-[108px] rounded-[30px]"
          style={{ background: tint(ACCENT, 22, "transparent"), animation: "bf-halo 3.2s ease-in-out .35s infinite" }}
        />
        <LogoTile size={84} radius={24} />
      </div>
    </div>
  );
}

/* ---------------------------- Tripwires: someone touches a decoy file ---------------------------- */

function TripwireArt() {
  const loop = "4.4s";
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <span
        data-bf-anim
        className="absolute h-9 w-44 translate-y-7 rounded-[100%] blur-xl"
        style={{ background: tint(DANGER, 32, "transparent"), animation: `bf-breathe ${loop} ease-in-out infinite` }}
      />
      <div className="relative">
        {/* Red: a touched decoy means someone is already inside. */}
        <span
          data-bf-anim
          className="absolute inset-0 rounded-full"
          style={{ border: `2px solid ${DANGER}`, animation: `bf-ripple ${loop} ease-out infinite` }}
        />
        <div
          data-bf-anim
          className="relative inline-flex items-center gap-2 rounded-full border bg-card px-5 py-2.5 font-mono text-[14px] font-medium select-none"
          style={{
            boxShadow: `0 10px 22px -8px ${tint(DANGER, 50, "transparent")}`,
            animation: `bf-press ${loop} ease-in-out infinite`,
          }}
        >
          <svg viewBox="0 0 20 20" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8">
            <rect x="3.5" y="2.5" width="13" height="15" rx="2.5" />
            <path d="M7 7h6M7 10.5h6M7 14h3.5" strokeLinecap="round" />
          </svg>
          passwords.txt
        </div>
        <svg
          data-bf-anim
          viewBox="0 0 24 24"
          className="absolute top-1/2 left-1/2 size-6"
          style={{
            animation: `bf-cursor ${loop} cubic-bezier(.5,0,.2,1) infinite`,
            filter: "drop-shadow(0 3px 4px rgba(0,0,0,.3))",
            transformOrigin: "2px 2px",
          }}
        >
          <path d="M4 2.5 19.5 11l-6.8 1.9L10 19.8z" className="fill-foreground stroke-background" strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}

/* ----------------------- Audit paperwork: NIST control families out of the evidence box ----------------------- */

// Spread fits a 300px card (the narrowest this card gets, at 1024px wide).
const CONTROLS = [
  { x: -120, y: -86, size: 40, code: "AC", r: -12, d: 4.6 },
  { x: -74, y: -138, size: 36, code: "AU", r: 8, d: 5.4 },
  { x: -23, y: -124, size: 46, code: "CM", r: -4, d: 5 },
  { x: 32, y: -154, size: 38, code: "IA", r: 10, d: 4.2 },
  { x: 78, y: -120, size: 42, code: "SC", r: -8, d: 5.8 },
  { x: 124, y: -96, size: 36, code: "SI", r: 14, d: 4.9 },
];

function AuditArt({ seen }: { seen: boolean }) {
  const shadeId = React.useId();
  const fade = "linear-gradient(to bottom, #000 70%, transparent 100%)";
  return (
    <div className="absolute inset-0" style={{ maskImage: fade, WebkitMaskImage: fade }}>
      <div data-bf-anim className="absolute inset-0" style={{ animation: "bf-breathe 6s ease-in-out infinite", transformOrigin: "50% 100%" }}>
        <span
          className="absolute bottom-0 left-1/2 size-[420px] -translate-x-1/2 translate-y-1/2 rounded-full"
          style={{ background: tint(ACCENT, 12, "transparent") }}
        />
        <span
          className="absolute bottom-0 left-1/2 size-[330px] -translate-x-1/2 translate-y-1/2 rounded-full"
          style={{ background: tint(ACCENT, 18, "transparent") }}
        />
        <span className="absolute bottom-0 left-1/2 size-[236px] -translate-x-1/2 translate-y-1/2 rounded-full bg-card" />
      </div>

      <div className="absolute bottom-0 left-1/2 z-10">
        {CONTROLS.map((c, i) => (
          <div
            key={c.code}
            data-bf-enter
            className="absolute"
            style={{
              left: c.x - c.size / 2,
              top: c.y - c.size / 2,
              width: c.size,
              height: c.size,
              opacity: seen ? 1 : 0,
              transform: seen ? "translate(0, 0) scale(1)" : `translate(${-c.x * 0.8}px, ${-c.y - 10}px) scale(.25)`,
              transition: `transform .95s cubic-bezier(.3,1.45,.5,1) ${0.35 + i * 0.09}s, opacity .4s ease ${0.35 + i * 0.09}s`,
            }}
          >
            <div
              data-bf-anim
              className="flex size-full items-center justify-center rounded-full border bg-card font-mono font-semibold text-foreground/80"
              style={{
                ["--bf-r" as string]: `${c.r}deg`,
                fontSize: c.size * 0.34,
                boxShadow: "inset 0 1px 0 rgba(255,255,255,.1), 0 8px 16px -6px rgba(0,0,0,.3)",
                animation: `bf-float ${c.d}s ease-in-out ${-i * 0.7}s infinite`,
              }}
            >
              {c.code}
            </div>
          </div>
        ))}
      </div>

      <svg
        viewBox="0 0 240 132"
        className="absolute bottom-[-22px] left-1/2 z-20 w-[236px] -translate-x-1/2 text-foreground"
        stroke="currentColor"
        strokeOpacity=".14"
        strokeLinejoin="round"
      >
        <defs>
          <linearGradient id={shadeId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="currentColor" stopOpacity=".015" />
            <stop offset="1" stopColor="currentColor" stopOpacity=".1" />
          </linearGradient>
        </defs>
        <path d="M52 30h136l10 18H42z" className="fill-card" />
        <path d="M52 30h136l10 18H42z" fill="#000" fillOpacity=".14" />
        <path d="M42 48 16 40l12-20 24 10z" className="fill-card" />
        <path d="M42 48 16 40l12-20 24 10z" fill="currentColor" fillOpacity=".04" />
        <path d="M198 48l28-14-14-20-24 16z" className="fill-card" />
        <path d="M198 48l28-14-14-20-24 16z" fill="currentColor" fillOpacity=".03" />
        <rect x="42" y="48" width="156" height="86" className="fill-card" />
        <rect x="42" y="48" width="156" height="86" fill={`url(#${shadeId})`} />
      </svg>
    </div>
  );
}

/* --------------------------- Encryption health: scanning certificates --------------------------- */

const CERTS = [
  { host: "web-01", proto: "TLS 1.3", status: "Quantum-safe", color: ACCENT },
  { host: "web-02", proto: "TLS 1.2", status: "Expires in 9 days", color: WARN },
  { host: "db-02", proto: "TLS 1.0", status: "Weak cipher", color: DANGER },
];

function CryptoArt({ seen }: { seen: boolean }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center px-6">
      <div className="relative w-full max-w-[320px] space-y-2">
        {CERTS.map((c, i) => (
          <div
            key={c.host}
            data-bf-enter
            className="flex items-center gap-2 rounded-xl border bg-background/60 px-3 py-2 text-xs"
            style={{
              opacity: seen ? 1 : 0,
              transform: seen ? "none" : "translateX(-12px)",
              transition: `opacity .5s ease ${0.3 + i * 0.12}s, transform .6s cubic-bezier(.2,.7,.2,1) ${0.3 + i * 0.12}s`,
            }}
          >
            <svg viewBox="0 0 16 16" className="size-3.5 shrink-0 text-muted-foreground" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="3" y="7" width="10" height="7" rx="1.5" />
              <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
            </svg>
            <span className="font-mono">{c.host}</span>
            <span className="text-muted-foreground">{c.proto}</span>
            <span
              className="ml-auto rounded-full px-2 py-0.5 font-medium whitespace-nowrap"
              style={{ background: tint(c.color, 22, "transparent"), color: tint(c.color, 55, "currentColor") }}
            >
              {c.status}
            </span>
          </div>
        ))}
        <span
          data-bf-anim
          className="pointer-events-none absolute inset-x-0 h-0.5 rounded-full"
          style={{
            background: ACCENT,
            boxShadow: `0 0 12px 2px ${tint(ACCENT, 60, "transparent")}`,
            animation: "bf-scan 3.6s ease-in-out infinite",
          }}
        />
      </div>
    </div>
  );
}

/* ---------------------------------------- Section ---------------------------------------- */

export function BentoFeatures({ id, eyebrow, heading, body, features, className }: BentoFeaturesProps) {
  const ref = React.useRef<HTMLElement>(null);
  const [inView, setInView] = React.useState(false);
  const [seen, setSeen] = React.useState(false);
  const [gauge, setGauge] = React.useState(0.12);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setSeen(true);
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  React.useEffect(() => {
    if (!inView) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let i = 0;
    const first = window.setTimeout(() => setGauge((g) => (g < 0.2 ? GAUGE_SEQUENCE[0] : g)), 350);
    if (still) return () => window.clearTimeout(first);
    const timer = window.setInterval(() => {
      i = (i + 1) % GAUGE_SEQUENCE.length;
      setGauge(GAUGE_SEQUENCE[i]);
    }, 2700);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
    };
  }, [inView]);

  const art: Record<BentoArt, React.ReactNode> = {
    paths: <PathsArt />,
    risk: <RiskArt value={gauge} />,
    runtime: <RuntimeArt />,
    tripwire: <TripwireArt />,
    audit: <AuditArt seen={seen} />,
    crypto: <CryptoArt seen={seen} />,
  };

  return (
    <section
      ref={ref}
      id={id}
      data-playing={inView}
      className={cn("bf-root relative mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 xl:max-w-7xl 2xl:max-w-[1440px]", className)}
      style={{ ["--bf-accent" as string]: "var(--brand)" }}
    >
      <style>{STYLES}</style>

      {/* data-reveal: plays in as it scrolls into view (components/reveal-on-scroll.tsx). */}
      <div className="mx-auto max-w-2xl text-center">
        <p data-reveal className="text-sm font-medium text-brand">{eyebrow}</p>
        <h2 data-reveal className="mt-2 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{heading}</h2>
        {body && <p data-reveal className="mt-4 text-lg text-pretty text-muted-foreground">{body}</p>}
      </div>

      <ul className="mt-10 grid grid-cols-1 gap-3.5 sm:mt-12 md:grid-cols-2 md:gap-4 lg:grid-cols-12 2xl:gap-5">
        {features.map((f, i) => (
          <li
            key={f.title}
            data-reveal
            className={cn(
              "relative flex flex-col overflow-hidden rounded-[1.75rem] border bg-card text-card-foreground",
              "shadow-[0_1px_2px_rgba(0,0,0,.04),0_12px_28px_-18px_rgba(0,0,0,.18)] hover:shadow-[0_1px_2px_rgba(0,0,0,.05),0_22px_44px_-20px_rgba(0,0,0,.28)]",
              SPANS[i] ?? "lg:col-span-4",
            )}
          >
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-white/[0.05] ring-inset"
              style={{ background: "linear-gradient(180deg, rgba(255,255,255,.045), transparent 34%)" }}
            />
            <div aria-hidden className="relative h-[210px] w-full overflow-hidden 2xl:h-[236px]">
              {art[f.art]}
            </div>
            <div className="relative flex flex-1 flex-col px-6 pt-1 pb-6">
              <h3 className="text-[17px] leading-snug font-semibold tracking-[-0.01em]">{f.title}</h3>
              <p className="mt-1.5 flex-1 text-sm leading-relaxed text-pretty text-muted-foreground">{f.body}</p>
              <Tags items={f.tags} className="mt-4" />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
