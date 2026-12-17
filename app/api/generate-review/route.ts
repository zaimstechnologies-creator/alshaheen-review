import { resolveSelections } from "@/lib/review-options";
import {
  SYSTEM_PROMPT,
  buildUserPrompt,
  cleanReview,
  fallbackReview,
} from "@/lib/review-writer";

// Simple per-instance rate limit: generous for a real customer, stops scripted abuse
// of the Gemini key. Use a shared store (e.g. Upstash Redis) if you need a hard global limit.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 20;
const hits = new Map<string, number[]>();

function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

// Tested Dec 2026: the "lite" models write accurate, natural reviews in about 1 s.
// Bigger Flash models took 15–45 s with no better writing; Pro models need a paid plan.
const MODELS = [
  process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
].filter((m, i, all) => all.indexOf(m) === i);

async function callGemini(model: string, key: string, prompt: string) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      signal: AbortSignal.timeout(12_000),
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { temperature: 1.05, topP: 0.95, maxOutputTokens: 2048 },
      }),
    },
  );
  if (!res.ok) {
    throw new Error(`Gemini ${model} responded ${res.status}: ${(await res.text()).slice(0, 300)}`);
  }
  const data = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[];
  };
  const text = (data.candidates?.[0]?.content?.parts ?? [])
    .filter((p) => !p.thought && p.text)
    .map((p) => p.text)
    .join("");
  const review = cleanReview(text);
  if (review.split(" ").length < 12) throw new Error(`Gemini ${model} returned an unusable review`);
  return review;
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (limited(ip)) {
    return Response.json(
      { error: "Too many reviews from this device. Please wait a few minutes and try again." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  const selections = resolveSelections(body);
  if (!selections) {
    return Response.json(
      { error: "Pick a rating, at least one service and a customer service option." },
      { status: 400 },
    );
  }

  const key = process.env.GEMINI_API_KEY;
  if (key) {
    const prompt = buildUserPrompt(selections);
    for (const model of MODELS) {
      try {
        return Response.json({ review: await callGemini(model, key, prompt), source: "ai" });
      } catch (err) {
        console.error(err instanceof Error ? err.message : err);
      }
    }
  } else {
    console.warn("GEMINI_API_KEY is not set; using the offline review writer.");
  }

  return Response.json({ review: fallbackReview(selections), source: "fallback" });
}
