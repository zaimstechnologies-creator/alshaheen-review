"use client";

import { useState } from "react";
import { motion, type Transition } from "motion/react";
import { RATINGS } from "@/lib/review-options";
import { cn } from "@/lib/cn";

const C = 130; // dial centre
const R = 100; // arc radius
const SWEEP = 120; // degrees each side of 12 o'clock
const MAX = RATINGS.length;

const angleFor = (value: number) => -SWEEP + (value / MAX) * SWEEP * 2;

const point = (deg: number, r: number) => {
  const a = (deg * Math.PI) / 180;
  return [C + r * Math.sin(a), C - r * Math.cos(a)] as const;
};

const [ax, ay] = point(-SWEEP, R);
const [bx, by] = point(SWEEP, R);
const ARC = `M ${ax} ${ay} A ${R} ${R} 0 1 1 ${bx} ${by}`;

const SPRING: Transition = { type: "spring", stiffness: 110, damping: 10, mass: 0.9 };
const IGNITION: Transition = { duration: 1.5, times: [0, 0.45, 1], ease: "easeInOut", delay: 0.25 };

/** Car speedometer. On first load the needle does an ignition sweep, then springs to the rating. */
export function Speedometer({ value }: { value: number | null }) {
  const [ignited, setIgnited] = useState(false);
  const sweeping = !ignited && value === null;
  const label = RATINGS.find((r) => r.value === value)?.label;

  return (
    <div className="relative mx-auto w-full max-w-[17rem]" aria-hidden="true">
      <svg viewBox="0 0 260 260" className="w-full overflow-visible drop-shadow-[0_18px_30px_rgba(2,6,23,0.12)]">
        <defs>
          <radialGradient id="dial-face" cx="50%" cy="40%" r="65%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#f1f5f9" />
          </radialGradient>
          <linearGradient id="dial-value" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#dc2626" />
          </linearGradient>
          <filter id="needle-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="0" dy="0" stdDeviation="2.5" floodColor="#dc2626" floodOpacity="0.55" />
          </filter>
        </defs>

        <circle cx={C} cy={C} r={124} fill="url(#dial-face)" className="stroke-base-300" strokeWidth={2} />
        <circle cx={C} cy={C} r={116} fill="none" className="stroke-slate-200" strokeWidth={1} />

        <path d={ARC} fill="none" className="stroke-slate-200" strokeWidth={12} strokeLinecap="round" />
        <motion.path
          d={ARC}
          fill="none"
          stroke="url(#dial-value)"
          strokeWidth={12}
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: sweeping ? [0, 1, 0] : (value ?? 0) / MAX }}
          transition={sweeping ? IGNITION : SPRING}
        />

        {Array.from({ length: MAX * 5 + 1 }, (_, i) => {
          const major = i % 5 === 0;
          const a = angleFor(i / 5);
          const [x1, y1] = point(a, 86);
          const [x2, y2] = point(a, major ? 72 : 79);
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              strokeWidth={major ? 2.6 : 1.2}
              strokeLinecap="round"
              className={major ? "stroke-neutral" : "stroke-slate-300"}
            />
          );
        })}

        {RATINGS.map((r) => {
          const [x, y] = point(angleFor(r.value), 58);
          return (
            <text
              key={r.value}
              x={x}
              y={y + 5}
              textAnchor="middle"
              className={cn(
                "font-numeric text-[15px] font-bold transition-[fill] duration-300",
                value === r.value ? "fill-primary" : "fill-slate-500",
              )}
            >
              {r.value}
            </text>
          );
        })}

        <motion.g
          filter="url(#needle-glow)"
          initial={{ rotate: -SWEEP }}
          animate={{ rotate: sweeping ? [-SWEEP, SWEEP, -SWEEP] : angleFor(value ?? 0) }}
          transition={sweeping ? IGNITION : SPRING}
          onAnimationComplete={() => setIgnited(true)}
          style={{ originX: `${C}px`, originY: `${C}px`, transformBox: "view-box" }}
        >
          <path d={`M ${C - 3.5} ${C + 16} L ${C - 1.1} ${C - 90} L ${C + 1.1} ${C - 90} L ${C + 3.5} ${C + 16} Z`} className="fill-primary" />
        </motion.g>
        <circle cx={C} cy={C} r={13} className="fill-neutral" />
        <circle cx={C} cy={C} r={4.5} className="fill-primary" />
      </svg>

      <div className="absolute inset-x-0 top-[66%] flex flex-col items-center">
        <motion.span
          key={value ?? "none"}
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 400, damping: 18 }}
          className="font-numeric text-4xl leading-none font-bold text-neutral tabular-nums"
        >
          {value ?? "–"}
          <span className="text-base text-slate-400">/5</span>
        </motion.span>
        <span className={cn("mt-1 text-sm font-bold", label ? "text-primary" : "text-slate-400")}>
          {label ?? "Tap a rating"}
        </span>
      </div>
    </div>
  );
}
