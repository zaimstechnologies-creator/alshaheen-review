// Shared by the client and the API route: the server only accepts these ids
// and turns them into the wording below.

export type Option = { id: string; label: string };

export const RATINGS = [
  { value: 1, label: "Poor", review: "a poor experience" },
  { value: 2, label: "Below par", review: "a below-average experience" },
  { value: 3, label: "Okay", review: "an okay, average experience" },
  { value: 4, label: "Very good", review: "a very good experience" },
  { value: 5, label: "Excellent", review: "an excellent experience" },
] as const;

export const TEAM = [
  { id: "outstanding", label: "Outstanding", review: "the customer service was outstanding" },
  { id: "good", label: "Good", review: "the customer service was good" },
  { id: "improve", label: "Could be better", review: "the customer service could have been better" },
] as const;

export const SERVICES: Option[] = [
  { id: "maintenance", label: "General maintenance" },
  { id: "diagnostics", label: "Computerized diagnostics" },
  { id: "brakes", label: "Brakes & suspension" },
  { id: "ac", label: "AC & electrical" },
  { id: "alignment", label: "Wheel alignment" },
  { id: "wash", label: "Car wash & detailing" },
  { id: "packages", label: "Car care package" },
  { id: "sales", label: "Buying a vehicle" },
  { id: "rental", label: "Car rental" },
  { id: "parts", label: "Spare parts" },
];

export const HIGHLIGHTS: Option[] = [
  { id: "staff", label: "Friendly staff" },
  { id: "quick", label: "Quick turnaround" },
  { id: "pricing", label: "Fair pricing" },
  { id: "quality", label: "Quality work" },
  { id: "honest", label: "Honest advice" },
  { id: "explained", label: "Clear explanations" },
  { id: "facility", label: "Clean facility" },
  { id: "lounge", label: "Comfortable lounge" },
];

export const IMPROVEMENTS: Option[] = [
  { id: "wait", label: "Waiting time" },
  { id: "price", label: "Pricing" },
  { id: "updates", label: "Updates on my car" },
  { id: "result", label: "The final result" },
];

export const MAX_HIGHLIGHTS = 4;

export type ReviewAnswers = {
  rating: number | null;
  team: string | null;
  services: string[];
  highlights: string[];
  improvements: string[];
};

const labelsFor = (list: Option[], ids: unknown) =>
  Array.isArray(ids) ? list.filter((o) => ids.includes(o.id)).map((o) => o.label) : [];

/** Validates untrusted JSON and maps ids to wording. Returns null when required answers are missing. */
export function resolveSelections(body: unknown) {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;
  const rating = RATINGS.find((r) => r.value === b.rating);
  const team = TEAM.find((t) => t.id === b.team);
  const services = labelsFor(SERVICES, b.services);
  if (!rating || !team || services.length === 0) return null;

  return {
    rating,
    team,
    services,
    highlights: labelsFor(HIGHLIGHTS, b.highlights).slice(0, MAX_HIGHLIGHTS),
    improvements: rating.value <= 3 ? labelsFor(IMPROVEMENTS, b.improvements) : [],
    previous: typeof b.previous === "string" ? b.previous.slice(0, 1200) : "",
  };
}

export type Selections = NonNullable<ReturnType<typeof resolveSelections>>;
