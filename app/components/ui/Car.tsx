"use client";

import { useId } from "react";
import { motion } from "motion/react";

type Props = {
  /** Wheels spin. */
  moving?: boolean;
  /** Matte grey with dents and a cracked window. Fades to glossy red when false. */
  damaged?: boolean;
  className?: string;
};

const BODY =
  "M6 30 L5 24 Q5 19 10 18 L22 16 Q28 9 38 7.5 L58 7 Q66 7.5 72 14 L88 17 Q95 18.5 96 23 L96 28 Q96 30 94 30 L86 30 A9 9 0 0 0 68 30 L33 30 A9 9 0 0 0 15 30 Z";
const WHEELS = [24, 77];

/** Side-view sports coupe in Al Shaheen red. */
export function Car({ moving = false, damaged = false, className }: Props) {
  const id = useId().replace(/:/g, "");
  const paint = `paint-${id}`;
  const matte = `matte-${id}`;
  const glass = `glass-${id}`;
  const rim = `rim-${id}`;

  return (
    <svg viewBox="0 0 100 40" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={paint} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f87171" />
          <stop offset="45%" stopColor="#dc2626" />
          <stop offset="100%" stopColor="#7f1d1d" />
        </linearGradient>
        <linearGradient id={matte} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#cbd5e1" />
          <stop offset="100%" stopColor="#64748b" />
        </linearGradient>
        <linearGradient id={glass} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="100%" stopColor="#020617" />
        </linearGradient>
        <radialGradient id={rim}>
          <stop offset="0%" stopColor="#f8fafc" />
          <stop offset="100%" stopColor="#94a3b8" />
        </radialGradient>
      </defs>

      <ellipse cx="51" cy="38.2" rx="45" ry="1.8" fill="#020617" opacity="0.18" />

      <path d={BODY} fill={`url(#${paint})`} />
      <motion.path
        d={BODY}
        fill={`url(#${matte})`}
        initial={false}
        animate={{ opacity: damaged ? 1 : 0 }}
        transition={{ duration: 0.6 }}
      />

      {/* windows with a reflection streak */}
      <path d="M27 16 Q31 11 38 9.6 L47 9.2 L47 16 Z" fill={`url(#${glass})`} />
      <path d="M49.5 16 L49.5 9.2 L57 9.2 Q63 9.6 68 15.5 Z" fill={`url(#${glass})`} />
      <path d="M33 15.5 L39 9.8 L41.5 9.7 L35.5 15.5 Z M53 15.5 L57.5 9.4 L59.5 9.6 L55 15.5 Z" fill="#fff" opacity="0.22" />

      {/* shoulder highlight, door line, handles, mirror, skirt */}
      <path d="M10 19.5 Q50 15.5 92 19.5" stroke="#fff" strokeOpacity="0.4" strokeWidth="0.8" fill="none" />
      <path d="M48.2 16.5 V28.5 M27 17 Q26 23 29 28.5" stroke="#020617" strokeOpacity="0.35" strokeWidth="0.6" fill="none" />
      <rect x="39" y="19.2" width="4" height="1" rx="0.5" fill="#020617" opacity="0.45" />
      <rect x="57" y="19.2" width="4" height="1" rx="0.5" fill="#020617" opacity="0.45" />
      <path d="M66.5 15.5 L70 15 L70.5 17 L67 17.2 Z" fill="#020617" opacity="0.7" />
      <path d="M34 28 H67 V29.6 H34 Z" fill="#020617" opacity="0.3" />

      {/* lights */}
      <path d="M90 19.2 Q94.5 19.8 95.6 22 L91 21.6 Z" fill={damaged ? "#94a3b8" : "#fde68a"} />
      <path d="M5.4 20.5 L9.5 19.4 L9.2 22.2 L5.3 22.6 Z" fill="#991b1b" />

      <motion.g initial={false} animate={{ opacity: damaged ? 1 : 0 }} transition={{ duration: 0.4 }}>
        <path
          d="M52 21.5 l2-1.6 1.8 1.9 2-1.7 1.8 1.8 M80 20 l3.5 4 M82.5 19.4 l3 4.2 M12 22 l5-2"
          stroke="#334155"
          strokeWidth="0.8"
          fill="none"
          strokeLinecap="round"
        />
        <path d="M60 10 l1.8 2.4 -1.2 1.8 1.6 1.8 M61.8 12.4 l1.8 -0.6" stroke="#fff" strokeOpacity="0.85" strokeWidth="0.5" fill="none" />
      </motion.g>

      {WHEELS.map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy={31} r={7.5} fill="#0f172a" />
          <motion.g
            animate={moving ? { rotate: 360 } : { rotate: 0 }}
            transition={moving ? { repeat: Infinity, duration: 0.4, ease: "linear" } : { duration: 0.3 }}
            style={{ transformBox: "fill-box", originX: "50%", originY: "50%" }}
          >
            <circle cx={cx} cy={31} r={5} fill={`url(#${rim})`} />
            {[0, 72, 144, 216, 288].map((a) => (
              <rect key={a} x={cx - 0.6} y={26.6} width={1.2} height={4.4} rx={0.5} fill="#64748b" transform={`rotate(${a} ${cx} 31)`} />
            ))}
            <circle cx={cx} cy={31} r={1.5} fill="#dc2626" />
          </motion.g>
        </g>
      ))}
    </svg>
  );
}
