"use client";

import { AnimatePresence, motion } from "motion/react";
import { LuStar } from "react-icons/lu";
import { RATINGS, TEAM } from "@/lib/review-options";
import { cn } from "@/lib/cn";
import { ChoiceChip } from "../ui/ChoiceChip";
import { Question } from "../ui/Question";
import { Speedometer } from "../ui/Speedometer";

type Props = {
  rating: number | null;
  team: string | null;
  onRate: (value: number) => void;
  onTeam: (id: string) => void;
};

export function RateStep({ rating, team, onRate, onTeam }: Props) {
  return (
    <>
      <Speedometer value={rating} />

      <div role="radiogroup" aria-label="Overall experience" className="mt-5 grid grid-cols-5 gap-2">
        {RATINGS.map((r) => {
          const active = rating === r.value;
          const lit = rating !== null && r.value <= rating;
          return (
            <motion.button
              key={r.value}
              type="button"
              role="radio"
              aria-checked={active}
              aria-label={`${r.value} out of 5, ${r.label}`}
              onClick={() => onRate(r.value)}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + r.value * 0.06, type: "spring", stiffness: 380, damping: 24 }}
              whileTap={{ scale: 0.9 }}
              className={cn(
                "btn h-16 flex-col gap-1 rounded-2xl font-numeric text-2xl",
                active
                  ? "border-primary bg-primary/8 text-primary shadow-[inset_0_0_0_1px_var(--color-primary)]"
                  : "border-base-300 bg-base-100 text-neutral hover:border-slate-400",
              )}
            >
              {r.value}
              <LuStar className={cn("size-4", lit ? "fill-star text-star" : "text-slate-300")} />
            </motion.button>
          );
        })}
      </div>

      <AnimatePresence>
        {rating !== null && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
            className="overflow-hidden"
          >
            <div className="pt-8" role="radiogroup" aria-label="Customer service">
              <Question title="How was our customer service?">
                {TEAM.map((t) => (
                  <ChoiceChip
                    key={t.id}
                    kind="radio"
                    label={t.label}
                    selected={team === t.id}
                    onSelect={() => onTeam(t.id)}
                  />
                ))}
              </Question>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
