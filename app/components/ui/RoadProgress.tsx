"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Car } from "./Car";

const CAR_WIDTH = 52;
const SPRING = { type: "spring", stiffness: 60, damping: 16 } as const;

/** Progress shown as a car driving along an asphalt road to a chequered finish flag. */
export function RoadProgress({ progress }: { progress: number }) {
  const [moving, setMoving] = useState(false);

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={progress}
      aria-label="Progress"
      className="relative mx-auto h-10 max-w-xl px-4"
    >
      <div className="absolute inset-x-4 bottom-1.5 h-3 overflow-hidden rounded-full bg-gradient-to-b from-slate-600 to-slate-800 shadow-inner">
        <div className="absolute inset-x-0 top-0 h-0.5 bg-[repeating-linear-gradient(90deg,#dc2626_0_8px,#fff_8px_16px)] opacity-80" />
        <motion.div
          className="absolute inset-y-0 left-0 bg-gradient-to-r from-primary/0 to-primary/45"
          initial={false}
          animate={{ width: `${progress}%` }}
          transition={SPRING}
        />
        <div className="absolute inset-x-2 top-1/2 h-px bg-[repeating-linear-gradient(90deg,#fff_0_8px,transparent_8px_15px)] opacity-80" />
      </div>

      <FinishFlag />

      <motion.div
        className="absolute bottom-2.5"
        style={{ width: CAR_WIDTH }}
        initial={false}
        animate={{ left: `calc(1rem + (100% - 2rem - ${CAR_WIDTH + 14}px) * ${progress / 100})` }}
        transition={SPRING}
        onAnimationStart={() => setMoving(true)}
        onAnimationComplete={() => setMoving(false)}
      >
        <motion.div animate={moving ? { y: [0, -1, 0] } : { y: 0 }} transition={{ repeat: moving ? Infinity : 0, duration: 0.3 }}>
          <Car moving={moving} className="w-full" />
        </motion.div>
      </motion.div>
    </div>
  );
}

function FinishFlag() {
  return (
    <svg viewBox="0 0 14 22" className="absolute right-4 bottom-3 h-6 w-4" aria-hidden="true">
      <path d="M1.5 22V1" className="stroke-neutral" strokeWidth={1.6} strokeLinecap="round" />
      <rect x="2" y="1" width="11" height="8" className="fill-white stroke-neutral" strokeWidth={0.8} />
      {[0, 1, 2, 3].map((c) =>
        [0, 1].map((r) =>
          (c + r) % 2 === 0 ? <rect key={`${c}${r}`} x={2 + c * 2.75} y={1 + r * 4} width={2.75} height={4} className="fill-neutral" /> : null,
        ),
      )}
    </svg>
  );
}
