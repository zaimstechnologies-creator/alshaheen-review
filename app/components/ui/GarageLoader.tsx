"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { LuMousePointer2, LuSparkle, LuWrench } from "react-icons/lu";
import { Car } from "./Car";

type Phase = "cursor" | "arrive" | "repair" | "shine" | "boost";

const CAPTIONS: Record<Phase, string> = {
  cursor: "Starting the engine…",
  arrive: "Pulling into Al Shaheen Auto Hub…",
  repair: "Our team is writing your review…",
  shine: "Good as new!",
  boost: "Here it comes!",
};

// Scene timeline in ms. Repair runs at least MIN_REPAIR_AT and keeps going until the review is ready.
const ARRIVE_AT = 700;
const REPAIR_AT = 2100;
const MIN_REPAIR_AT = 3200;

/**
 * Loading story: a tap, a damaged car drives slowly to the Al Shaheen sign, gets repaired,
 * turns glossy red and boosts away. Calls `onDone` once the review is `ready` and the car has left.
 */
export function GarageLoader({ ready, onDone }: { ready: boolean; onDone: () => void }) {
  const [phase, setPhase] = useState<Phase>("cursor");
  const [minRepairDone, setMinRepairDone] = useState(false);

  useEffect(() => {
    const timers = [
      window.setTimeout(() => setPhase("arrive"), ARRIVE_AT),
      window.setTimeout(() => setPhase("repair"), REPAIR_AT),
      window.setTimeout(() => setMinRepairDone(true), MIN_REPAIR_AT),
    ];
    return () => timers.forEach(window.clearTimeout);
  }, []);

  // The repair ends once both the minimum show time and the review are done.
  const stage: Phase = phase === "repair" && minRepairDone && ready ? "shine" : phase;
  const damaged = stage === "cursor" || stage === "arrive" || stage === "repair";

  return (
    <div aria-live="polite">
      <div
        className="relative h-52 overflow-hidden rounded-2xl bg-gradient-to-b from-sky-100 via-sky-50 to-white ring-1 ring-slate-200"
        aria-hidden="true"
      >
        <Scenery />
        <Signboard visible={stage !== "cursor"} />

        <AnimatePresence>{stage === "cursor" && <TapCursor />}</AnimatePresence>

        {stage === "boost" && <SpeedLines />}

        <motion.div
          className="absolute bottom-5 w-[40%]"
          initial={{ left: "-45%" }}
          animate={
            stage === "cursor"
              ? { left: "-45%" }
              : stage === "boost"
                ? { left: "130%" }
                : { left: "6%" }
          }
          transition={
            stage === "boost"
              ? { duration: 0.7, ease: [0.6, 0, 0.9, 0.4] }
              : { duration: 1.4, ease: [0.2, 0.7, 0.3, 1] }
          }
          onAnimationComplete={() => stage === "boost" && onDone()}
        >
          <motion.div
            // On the jack during repair, a little squat when it boosts.
            animate={
              stage === "repair"
                ? { y: -7, rotate: 0 }
                : stage === "boost"
                  ? { y: 0, rotate: -4 }
                  : { y: [0, -1, 0], rotate: 0 }
            }
            transition={stage === "arrive" ? { repeat: Infinity, duration: 0.5 } : { type: "spring", stiffness: 200, damping: 14 }}
            className="relative"
          >
            {damaged && <Smoke />}
            {stage === "boost" && <ExhaustFlame />}
            <Car moving={stage === "arrive" || stage === "boost"} damaged={damaged} className="w-full drop-shadow-md" />
            {stage === "repair" && <RepairCrew />}
            {stage === "shine" && <Shine onDone={() => setPhase("boost")} />}
          </motion.div>
        </motion.div>

        {stage === "repair" && <RepairBar ready={ready && minRepairDone} />}
      </div>

      <AnimatePresence mode="wait">
        <motion.p
          key={stage}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          className="mt-3 text-center text-sm font-semibold text-neutral"
        >
          {CAPTIONS[stage]}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}

/** City skyline, sidewalk with a red-and-white curb, and asphalt with lane markings. */
function Scenery() {
  return (
    <>
      <div className="absolute inset-x-0 bottom-[3.75rem] flex items-end gap-1 px-1">
        {[34, 52, 28, 60, 40, 48, 30, 56, 38].map((h, i) => (
          <span key={i} style={{ height: h }} className="flex-1 rounded-t-sm bg-slate-200/70" />
        ))}
      </div>
      <div className="absolute inset-x-0 bottom-12 h-3 bg-slate-300">
        <div className="absolute inset-x-0 bottom-0 h-1.5 bg-[repeating-linear-gradient(90deg,#dc2626_0_14px,#fff_14px_28px)]" />
      </div>
      <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-b from-slate-700 to-slate-800">
        <div className="absolute inset-x-0 top-1.5 h-px bg-white/50" />
        <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 bg-[repeating-linear-gradient(90deg,#fbbf24_0_20px,transparent_20px_36px)]" />
        <div className="absolute inset-x-0 bottom-1.5 h-px bg-white/50" />
      </div>
    </>
  );
}

function Signboard({ visible }: { visible: boolean }) {
  return (
    <motion.div
      className="absolute right-[5%] bottom-[3.75rem] flex w-[40%] origin-bottom flex-col items-center"
      initial={{ scaleY: 0, opacity: 0 }}
      animate={visible ? { scaleY: 1, opacity: 1 } : { scaleY: 0, opacity: 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 16 }}
    >
      <div className="w-full rounded-xl border-2 border-neutral bg-white px-2.5 py-2 shadow-lg">
        <Image src="/logo.png" alt="" width={360} height={131} className="h-auto w-full" />
      </div>
      <div className="flex w-3/5 justify-between">
        <span className="h-8 w-1.5 bg-gradient-to-r from-slate-500 to-neutral" />
        <span className="h-8 w-1.5 bg-gradient-to-r from-slate-500 to-neutral" />
      </div>
    </motion.div>
  );
}

function TapCursor() {
  return (
    <motion.div
      className="absolute top-[30%] left-[46%]"
      initial={{ opacity: 0, x: 30, y: 24 }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      exit={{ opacity: 0, scale: 0.6 }}
      transition={{ duration: 0.35 }}
    >
      <motion.span
        className="absolute -top-3 -left-3 size-8 rounded-full border-2 border-primary"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: [0, 1.6], opacity: [0.9, 0] }}
        transition={{ delay: 0.35, duration: 0.5 }}
      />
      <motion.span animate={{ scale: [1, 0.8, 1] }} transition={{ delay: 0.3, duration: 0.25 }} className="block">
        <LuMousePointer2 className="size-8 fill-neutral text-white drop-shadow" strokeWidth={1.5} />
      </motion.span>
    </motion.div>
  );
}

function Smoke() {
  return (
    <>
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="absolute top-[18%] right-[12%] size-3 rounded-full bg-slate-400/60"
          animate={{ y: [0, -26], x: [0, 6], scale: [0.5, 2], opacity: [0.7, 0] }}
          transition={{ repeat: Infinity, duration: 1.2, delay: i * 0.4, ease: "easeOut" }}
        />
      ))}
    </>
  );
}

function RepairCrew() {
  return (
    <>
      <motion.span
        className="absolute -top-9 left-[38%] grid size-9 place-items-center rounded-full bg-neutral text-white shadow-lg"
        initial={{ scale: 0 }}
        animate={{ scale: 1, rotate: [-35, 25, -35] }}
        transition={{ scale: { type: "spring", stiffness: 400, damping: 15 }, rotate: { repeat: Infinity, duration: 0.6 } }}
      >
        <LuWrench className="size-5" />
      </motion.span>
      {Array.from({ length: 6 }, (_, i) => {
        const angle = (i / 6) * Math.PI * 2;
        return (
          <motion.span
            key={i}
            className="absolute top-[45%] left-[55%] h-0.5 w-2.5 rounded-full bg-star"
            style={{ rotate: `${(angle * 180) / Math.PI}deg` }}
            animate={{ x: [0, Math.cos(angle) * 22], y: [0, Math.sin(angle) * 22], opacity: [1, 0] }}
            transition={{ repeat: Infinity, duration: 0.5, delay: i * 0.06, ease: "easeOut" }}
          />
        );
      })}
      {/* hydraulic jack under the car */}
      <span className="absolute -bottom-2 left-[42%] h-2 w-[16%] rounded-sm bg-neutral" />
    </>
  );
}

function RepairBar({ ready }: { ready: boolean }) {
  return (
    <div className="absolute top-3 left-3 w-[46%]">
      <div className="h-2 overflow-hidden rounded-full bg-white shadow-inner ring-1 ring-slate-200">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-star to-primary"
          initial={{ width: "0%" }}
          animate={ready ? { width: "100%" } : { width: ["0%", "85%"] }}
          transition={ready ? { duration: 0.2 } : { duration: 1.1, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}

function Shine({ onDone }: { onDone: () => void }) {
  return (
    <>
      {[
        { top: "-18%", left: "12%" },
        { top: "-30%", left: "52%" },
        { top: "10%", left: "88%" },
      ].map((pos, i) => (
        <motion.span
          key={i}
          className="absolute text-star"
          style={pos}
          initial={{ scale: 0, rotate: -90 }}
          animate={{ scale: [0, 1.3, 1], rotate: 0 }}
          transition={{ delay: 0.1 + i * 0.12, duration: 0.45 }}
          onAnimationComplete={i === 2 ? onDone : undefined}
        >
          <LuSparkle className="size-5 fill-star" />
        </motion.span>
      ))}
    </>
  );
}

function ExhaustFlame() {
  return (
    <motion.span
      className="absolute top-[62%] -left-4 h-2.5 w-5 rounded-full bg-gradient-to-l from-star to-primary/0"
      animate={{ scaleX: [0.6, 1.3, 0.8], opacity: [0.8, 1, 0.8] }}
      transition={{ repeat: Infinity, duration: 0.15 }}
    />
  );
}

function SpeedLines() {
  return (
    <>
      {[30, 48, 62, 74].map((top, i) => (
        <motion.span
          key={top}
          className="absolute h-0.5 w-16 rounded-full bg-slate-300"
          style={{ top: `${top}%` }}
          initial={{ left: "100%", opacity: 0 }}
          animate={{ left: "-20%", opacity: [0, 1, 0] }}
          transition={{ duration: 0.45, delay: i * 0.07, repeat: Infinity }}
        />
      ))}
    </>
  );
}
