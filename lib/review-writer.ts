import type { Selections } from "./review-options";

const BUSINESS = "Al Shaheen Auto Hub";

const pickOne = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];

const listJoin = (items: string[]) =>
  items.length <= 1 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;

// Randomised per request so no two reviews read alike.
const VOICES = ["relaxed and conversational", "calm and matter-of-fact", "warm but understated", "direct and practical"];
const OPENINGS = [
  "Open with the reason for the visit.",
  "Open with how the visit felt overall.",
  "Open with something about the team.",
  "Open the way someone casually starts a review on their phone.",
];
const LENGTHS = ["2 short sentences.", "3 sentences of varied length.", "3 to 4 sentences, one very short.", "One paragraph of 45 to 60 words."];

export const SYSTEM_PROMPT = `You write Google reviews on behalf of real customers of ${BUSINESS}, a car workshop, vehicle sales, spare parts and car rental business in DHA Phase 6, Lahore.

The customer tapped a few options describing their own visit. Turn exactly those selections into the review they would write themselves.

Rules:
- First person, natural and grammatically correct English.
- Use only what the customer selected. Never invent services, prices, staff names, car models, timings, problems or outcomes.
- Match the tone honestly to the star rating. 1–2 stars: disappointed and specific, never abusive. 3 stars: balanced. 4–5 stars: positive without exaggerating.
- Sound like a real person: plain words, varied sentence length, no marketing language.
- Avoid clichés such as "I highly recommend", "top-notch", "hassle-free", "seamless", "exceeded my expectations", "look no further", "hidden gem", "game changer", "testament".
- No hashtags, emojis, headings, quotation marks, star counts, sign-offs or names.
- Mention ${BUSINESS} by name at most once.
- 25 to 85 words.

Reply with the review text only.`;

export function buildUserPrompt(s: Selections) {
  return [
    `Star rating: ${s.rating.value} out of 5 (${s.rating.review}).`,
    `Service(s) used: ${s.services.join(", ")}.`,
    `Customer service: ${s.team.review}.`,
    s.highlights.length
      ? `What they liked most: ${s.highlights.join(", ")}.`
      : "No specific highlights picked; keep any praise general and modest.",
    s.improvements.length && `What should improve: ${s.improvements.join(", ")}.`,
    `Style: ${pickOne(VOICES)}. ${pickOne(OPENINGS)} Length: ${pickOne(LENGTHS)}`,
    s.previous && `Write a clearly different version from this earlier draft:\n"""${s.previous}"""`,
  ]
    .filter(Boolean)
    .join("\n");
}

/** Offline writer used when Gemini is unavailable, so a customer is never stuck. */
export function fallbackReview(s: Selections) {
  const services = listJoin(s.services.map((x) => x.toLowerCase()));
  const likes = listJoin(s.highlights.map((x) => x.toLowerCase()));
  const fixes = listJoin(s.improvements.map((x) => x.toLowerCase()));
  const team = {
    outstanding: "The team was genuinely helpful from start to finish.",
    good: "The staff were polite and helpful.",
    improve: "Customer service could have been better.",
  }[s.team.id];

  const r = s.rating.value;
  const lines =
    r >= 4
      ? [
          `Came in for ${services} and it was ${r === 5 ? "a great" : "a very good"} experience.`,
          team,
          likes && `I especially appreciated the ${likes}.`,
          pickOne(["I'll be coming back.", "Will visit again for my next service."]),
        ]
      : r === 3
        ? [`Visited for ${services}. Overall it was okay.`, likes && `The ${likes} stood out.`, team, fixes && `There is room to improve on ${fixes}.`]
        : [
            `I came in for ${services} and the experience was ${r === 1 ? "poor" : "below what I expected"}.`,
            team,
            fixes && `They need to work on ${fixes}.`,
            likes && `On the positive side, I liked the ${likes}.`,
          ];
  return lines.filter(Boolean).join(" ");
}

/** Strips wrapping quotes, markdown and star counts a model might add. */
export function cleanReview(text: string) {
  return text
    .replace(/^\s*["“”']+|["“”']+\s*$/g, "")
    .replace(/[*_#`]/g, "")
    .replace(/\b\d\s*\/\s*5\b|★+/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
