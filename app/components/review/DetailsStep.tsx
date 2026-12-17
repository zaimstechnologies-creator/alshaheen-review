"use client";

import { HIGHLIGHTS, IMPROVEMENTS, MAX_HIGHLIGHTS, SERVICES, type Option, type ReviewAnswers } from "@/lib/review-options";
import { OPTION_ICONS } from "../icons";
import { ChoiceChip } from "../ui/ChoiceChip";
import { Question } from "../ui/Question";

type ListKey = "services" | "highlights" | "improvements";

type Props = {
  answers: ReviewAnswers;
  showImprovements: boolean;
  onToggle: (key: ListKey, id: string) => void;
};

export function DetailsStep({ answers, showImprovements, onToggle }: Props) {
  const chips = (key: ListKey, options: Option[], max = Infinity) =>
    options.map((o) => {
      const selected = answers[key].includes(o.id);
      return (
        <ChoiceChip
          key={o.id}
          label={o.label}
          icon={OPTION_ICONS[o.id]}
          selected={selected}
          disabled={!selected && answers[key].length >= max}
          onSelect={() => onToggle(key, o.id)}
        />
      );
    });

  return (
    <>
      <Question title="What did we work on?">{chips("services", SERVICES)}</Question>
      <Question title="What did you like?" hint={`Optional, up to ${MAX_HIGHLIGHTS}`}>
        {chips("highlights", HIGHLIGHTS, MAX_HIGHLIGHTS)}
      </Question>
      {showImprovements && (
        <Question title="What should we improve?" hint="Optional">
          {chips("improvements", IMPROVEMENTS)}
        </Question>
      )}
    </>
  );
}
