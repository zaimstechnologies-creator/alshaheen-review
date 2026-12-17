"use client";

import { useState } from "react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import { LuCheck, LuCopy, LuSparkles } from "react-icons/lu";
import { GOOGLE_REVIEW_URL } from "@/lib/config";
import { copyText } from "@/lib/clipboard";
import { AppHeader } from "../ui/AppHeader";
import { DetailsStep } from "./DetailsStep";
import { RateStep } from "./RateStep";
import { ResultStep } from "./ResultStep";
import { useReviewFlow, type Step } from "./useReviewFlow";

const SCREENS: Record<Step, { title: string; subtitle: string; progress: number; status: string }> = {
  rate: {
    title: "How was your visit?",
    subtitle: "Two quick taps and we'll write your Google review. No typing needed.",
    progress: 33,
    status: "1 of 2",
  },
  details: {
    title: "Tell us a bit more",
    subtitle: "Pick what applies. This is what your review will mention.",
    progress: 66,
    status: "2 of 2",
  },
  result: {
    title: "Your review is ready",
    subtitle: "Have a read. You can edit it or get a new version.",
    progress: 100,
    status: "Done",
  },
};

const ORDER: Step[] = ["rate", "details", "result"];

export function ReviewFlow() {
  const flow = useReviewFlow();
  const [copied, setCopied] = useState(false);
  const [copying, setCopying] = useState(false);
  const [copyError, setCopyError] = useState("");
  // The garage scene must finish before the review shows. Reduced-motion users skip it.
  const [sceneDone, setSceneDone] = useState(false);
  const reduceMotion = useReducedMotion();
  const revealed = sceneDone || (!!reduceMotion && flow.status === "ready");

  const screen = SCREENS[flow.step];
  const index = ORDER.indexOf(flow.step);
  const writing = flow.step === "result" && flow.status !== "error" && !revealed;

  function write(previous?: string) {
    setSceneDone(false);
    setCopied(false);
    setCopyError("");
    flow.generate(previous);
  }

  async function copyAndOpenGoogle() {
    if (copying) return;

    setCopying(true);
    setCopyError("");
    const didCopy = await copyText(flow.review);
    setCopied(didCopy);
    setCopying(false);

    if (!didCopy) {
      setCopyError("Copy failed. Tap again to retry.");
      return;
    }

    window.setTimeout(() => window.location.assign(GOOGLE_REVIEW_URL), 900);
  }

  const action = {
    rate: { label: "Next", icon: null, disabled: !flow.canContinue, onClick: () => flow.setStep("details") },
    details: { label: "Write my review", icon: LuSparkles, disabled: !flow.canGenerate, onClick: () => write() },
    result: {
      label: copying
        ? "Copying…"
        : copyError
          ? copyError
          : copied
            ? "Copied. Opening Google…"
            : "Copy review & continue to Google",
      icon: copied ? LuCheck : LuCopy,
      disabled: copying || !revealed || flow.status !== "ready" || !flow.review.trim(),
      onClick: copyAndOpenGoogle,
    },
  }[flow.step];
  const ActionIcon = action.icon;

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-dvh flex-col">
        <AppHeader
          progress={screen.progress}
          status={screen.status}
          onBack={index > 0 && !writing ? () => flow.setStep(ORDER[index - 1]) : undefined}
        />

        <main className="mx-auto w-full max-w-xl flex-1 px-5 pt-7 pb-32">
          <AnimatePresence mode="wait" initial={false}>
            <motion.section
              key={flow.step}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}
            >
              <h1 className="text-[2rem] leading-none font-extrabold tracking-[-0.03em] text-neutral uppercase sm:text-[2.5rem]">
                {writing ? "Writing your review" : screen.title}
              </h1>
              <p className="mt-3 mb-8 text-slate-600">{writing ? "Sit back. Our team is on it." : screen.subtitle}</p>

              {flow.step === "rate" && (
                <RateStep
                  rating={flow.answers.rating}
                  team={flow.answers.team}
                  onRate={flow.setRating}
                  onTeam={flow.setTeam}
                />
              )}
              {flow.step === "details" && (
                <DetailsStep answers={flow.answers} showImprovements={flow.isLowRating} onToggle={flow.toggle} />
              )}
              {flow.step === "result" && (
                <ResultStep
                  rating={flow.answers.rating ?? 5}
                  review={flow.review}
                  status={flow.status}
                  error={flow.error}
                  revealed={revealed}
                  onRevealed={() => setSceneDone(true)}
                  onChange={flow.setReview}
                  onRewrite={() => write(flow.review)}
                  onRetry={() => write()}
                />
              )}
            </motion.section>
          </AnimatePresence>
        </main>

        <footer className="fixed inset-x-0 bottom-0 z-30 border-t border-base-300 bg-base-100/95 backdrop-blur">
          <div className="mx-auto max-w-xl px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <motion.button
              type="button"
              onClick={action.onClick}
              disabled={action.disabled}
              whileTap={{ scale: 0.97 }}
              className="btn btn-block btn-primary h-14 rounded-full text-[0.95rem] whitespace-nowrap sm:text-lg shadow-[0_12px_28px_-14px_var(--color-primary)] disabled:shadow-none"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={action.label}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.15 }}
                  className="inline-flex items-center gap-2"
                >
                  {ActionIcon && <ActionIcon className="size-5" />}
                  {action.label}
                </motion.span>
              </AnimatePresence>
            </motion.button>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
