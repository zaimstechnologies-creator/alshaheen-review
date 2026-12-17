"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";

const list = { hidden: {}, show: { transition: { staggerChildren: 0.035, delayChildren: 0.08 } } };

/** A labelled group of answers. Its chips pop in one after another. */
export function Question({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <fieldset className="mt-8 first:mt-0">
      <legend className="text-lg font-bold text-neutral">
        {title}
        {hint && <span className="ml-2 text-sm font-medium text-slate-500">{hint}</span>}
      </legend>
      <motion.div variants={list} initial="hidden" animate="show" className="mt-3 flex flex-wrap gap-2">
        {children}
      </motion.div>
    </fieldset>
  );
}
