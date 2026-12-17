"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { FaWhatsapp } from "react-icons/fa6";
import { LuPencil, LuRefreshCw, LuStar } from "react-icons/lu";
import { WHATSAPP_URL } from "@/lib/config";
import { cn } from "@/lib/cn";
import { GarageLoader } from "../ui/GarageLoader";

type Props = {
  rating: number;
  review: string;
  status: "idle" | "loading" | "error" | "ready";
  error: string;
  /** False while the garage loading scene is still playing. */
  revealed: boolean;
  onRevealed: () => void;
  onChange: (text: string) => void;
  onRewrite: () => void;
  onRetry: () => void;
};

const words = { hidden: {}, show: { transition: { staggerChildren: 0.02 } } };
const word = {
  hidden: { opacity: 0, y: 6, filter: "blur(4px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)" },
};

export function ResultStep(props: Props) {
  const { rating, review, status, error, revealed, onRevealed, onChange, onRewrite, onRetry } = props;
  const [editing, setEditing] = useState(false);

  if (status === "error") {
    return (
      <div role="alert" className="alert alert-error alert-soft flex-col items-start">
        <span className="font-semibold">{error}</span>
        <button type="button" onClick={onRetry} className="btn btn-neutral rounded-full">
          Try again
        </button>
      </div>
    );
  }

  if (!revealed) return <GarageLoader ready={status === "ready"} onDone={onRevealed} />;

  return (
    <>
      <motion.div
        initial={{ opacity: 0, x: -40, scale: 0.96 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 22 }}
        className="card border border-base-300 bg-base-100 shadow-[0_24px_48px_-32px_rgba(2,6,23,0.5)]"
      >
        <div className="card-body gap-4 p-5">
          <div className="flex items-center gap-3">
            <div className="avatar avatar-placeholder">
              <div className="w-10 rounded-full bg-neutral text-sm font-bold text-neutral-content">You</div>
            </div>
            <div>
              <div className="flex gap-0.5" aria-label={`${rating} stars`}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <motion.span
                    key={n}
                    initial={{ scale: 0, rotate: -45 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ delay: 0.15 + n * 0.07, type: "spring", stiffness: 400, damping: 15 }}
                  >
                    <LuStar className={cn("size-[1.1rem]", n <= rating ? "fill-star text-star" : "text-slate-200")} />
                  </motion.span>
                ))}
              </div>
              <p className="text-xs text-slate-500">Review for Al Shaheen Auto Hub</p>
            </div>
          </div>

          {editing ? (
            <textarea
              aria-label="Your review"
              autoFocus
              value={review}
              onChange={(e) => onChange(e.target.value)}
              onBlur={() => setEditing(false)}
              rows={6}
              className="textarea w-full rounded-xl text-[1.05rem] leading-relaxed text-neutral"
            />
          ) : (
            <motion.p
              key={review}
              variants={words}
              initial="hidden"
              animate="show"
              aria-live="polite"
              className="text-[1.05rem] leading-relaxed text-neutral"
            >
              {review.split(" ").map((w, i) => (
                <motion.span key={i} variants={word} className="inline-block whitespace-pre">
                  {w}{" "}
                </motion.span>
              ))}
            </motion.p>
          )}

          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={onRewrite} className="btn btn-sm rounded-full border-base-300 bg-base-100">
              <LuRefreshCw className="size-4" /> New version
            </button>
            <button
              type="button"
              onClick={() => setEditing((e) => !e)}
              className="btn btn-sm rounded-full border-base-300 bg-base-100"
            >
              <LuPencil className="size-4" /> {editing ? "Done editing" : "Edit"}
            </button>
          </div>
        </div>
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="mt-5 text-center text-sm text-slate-500"
      >
        We&apos;ll copy it for you. On Google, tap {rating} star{rating > 1 && "s"}, paste and post.
      </motion.p>

      {rating <= 2 && (
        <a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="alert mt-5 border-base-300 bg-base-100 text-sm text-slate-600"
        >
          <FaWhatsapp className="size-5 shrink-0 text-success" />
          Sorry we let you down. Message our manager on WhatsApp and we&apos;ll put it right.
        </a>
      )}
    </>
  );
}
