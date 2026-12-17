"use client";

import { useState } from "react";
import { MAX_HIGHLIGHTS, type ReviewAnswers } from "@/lib/review-options";

export type Step = "rate" | "details" | "result";
type Status = "idle" | "loading" | "error" | "ready";
type ListKey = "services" | "highlights" | "improvements";

const EMPTY: ReviewAnswers = { rating: null, team: null, services: [], highlights: [], improvements: [] };

export function useReviewFlow() {
  const [step, setStep] = useState<Step>("rate");
  const [answers, setAnswers] = useState<ReviewAnswers>(EMPTY);
  const [review, setReview] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  const update = (patch: Partial<ReviewAnswers>) => setAnswers((a) => ({ ...a, ...patch }));

  const toggle = (key: ListKey, id: string) =>
    setAnswers((a) => {
      const list = a[key];
      if (list.includes(id)) return { ...a, [key]: list.filter((x) => x !== id) };
      if (key === "highlights" && list.length >= MAX_HIGHLIGHTS) return a;
      return { ...a, [key]: [...list, id] };
    });

  async function generate(previous?: string) {
    setStep("result");
    setStatus("loading");
    setError("");
    try {
      const res = await fetch("/api/generate-review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...answers, previous }),
      });
      const data = (await res.json()) as { review?: string; error?: string };
      if (!res.ok || !data.review) throw new Error(data.error ?? "We couldn't write the review. Tap Try again.");
      setReview(data.review);
      setStatus("ready");
    } catch (e) {
      setError(e instanceof TypeError ? "No internet connection. Check it and tap Try again." : (e as Error).message);
      setStatus("error");
    }
  }

  return {
    step,
    setStep,
    answers,
    setRating: (rating: number) => update({ rating }),
    setTeam: (team: string) => update({ team }),
    toggle,
    review,
    setReview,
    status,
    error,
    generate,
    canContinue: answers.rating !== null && answers.team !== null,
    canGenerate: answers.services.length > 0,
    isLowRating: answers.rating !== null && answers.rating <= 3,
  };
}
