"use client";

import { AnimatePresence, motion } from "motion/react";
import type { IconType } from "react-icons";
import { LuCheck } from "react-icons/lu";
import { cn } from "@/lib/cn";

type Props = {
  label: string;
  icon?: IconType;
  selected: boolean;
  onSelect: () => void;
  disabled?: boolean;
  /** "radio" for single choice, "checkbox" for multiple. */
  kind?: "radio" | "checkbox";
};

// Used by the parent <Question> to stagger chips in.
const entrance = {
  hidden: { opacity: 0, y: 12, scale: 0.92 },
  show: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 420, damping: 26 } },
} as const;

/** Pill-shaped answer button. A check slides in when it's selected. */
export function ChoiceChip({ label, icon: Icon, selected, onSelect, disabled, kind = "checkbox" }: Props) {
  return (
    <motion.button
      type="button"
      role={kind}
      aria-checked={selected}
      disabled={disabled}
      onClick={onSelect}
      variants={entrance}
      whileTap={{ scale: 0.94 }}
      className={cn(
        "inline-flex min-h-12 items-center rounded-full border px-4 text-[0.95rem] font-semibold text-neutral transition-colors duration-200",
        selected
          ? "border-primary bg-primary/8 shadow-[inset_0_0_0_1px_var(--color-primary)]"
          : "border-base-300 bg-base-100 hover:border-slate-400",
        disabled && "opacity-40",
      )}
    >
      {Icon && (
        <Icon className={cn("mr-2 size-[1.15rem] shrink-0 transition-colors", selected ? "text-primary" : "text-slate-500")} />
      )}
      {label}
      <AnimatePresence initial={false}>
        {selected && (
          // The wrapper grows from nothing so the chip widens smoothly; the badge
          // inside keeps its fixed 20px circle and only scales, so it never squashes.
          <motion.span
            aria-hidden
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 28, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 500, damping: 34 }}
            className="flex shrink-0 justify-end overflow-hidden"
          >
            <motion.span
              initial={{ scale: 0.4 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.4 }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
              className="grid size-5 shrink-0 place-items-center rounded-full bg-primary text-primary-content"
            >
              <LuCheck className="size-3.5" strokeWidth={3} />
            </motion.span>
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
