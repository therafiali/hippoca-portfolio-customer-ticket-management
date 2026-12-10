// Supabase Edge Function: POST /functions/v1/chat
// Answers a support question from the Hippoca knowledge base using Gemini,
// then stores both messages in the `messages` table.

import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

type Article = { id: string; title: string; body: string };

// The knowledge base the assistant is allowed to answer from.
const KB: Article[] = [
  { id: "kb1", title: "How to request a refund", body: "You can request a refund within 14 days of purchase. Open Billing, choose the invoice, and select Request refund. Refunds return to the original payment method in 5 to 7 business days. Annual plans are refundable within the same 14 day window." },
  { id: "kb2", title: "What to do if a payment failed but money was deducted", body: "A failed payment can leave a temporary hold on your card. The hold is released by your bank within 3 to 5 business days. If the amount is still deducted after 5 days, submit a ticket with the transaction ID and our billing team will review it." },
  { id: "kb3", title: "Reset your password or unlock your account", body: "Select Forgot password on the sign in page and follow the email link. After 5 failed attempts an account locks for 30 minutes. If you do not receive the email, check spam and confirm the address on your profile." },
  { id: "kb4", title: "Update your subscription plan", body: "Go to Billing, then Plan, and pick a new plan. Upgrades apply immediately and are prorated. Downgrades apply at the end of the current billing period." },
  { id: "kb5", title: "Export your data", body: "Open Settings, then Data, and select Export. You can choose CSV or PDF. Large exports are emailed as a download link that stays valid for 48 hours." },
  { id: "kb6", title: "Fix login problems on the mobile app", body: "Update to the latest app version, then clear the app cache in your device settings. If the app still closes on launch, uninstall and reinstall it. Your data stays safe in your account." },
  { id: "kb7", title: "How our support priorities and response times work", body: "High priority tickets get a first response within 2 hours, medium within 8 hours and low within 24 hours. Tickets past these targets are flagged as overdue and surfaced to managers." },
  { id: "kb8", title: "Submit a feature request", body: "Submit a ticket with the category Feature Request. Describe the problem you want to solve. Our product team reviews every request and tickets stay open until the idea is planned or declined." },
];

const MODEL = Deno.env.get("GEMINI_MODEL") ?? "gemini-3.5-flash-lite";
// Prefer the GEMINI_API_KEY secret. The inline value is a placeholder key for wiring only.
const API_KEY = Deno.env.get("GEMINI_API_KEY") ?? "AQ.Ab8RN6Ip9loJ5S6yoLDLnu9i-eylxXatsKFx-ypSt4QixG82";

const SYSTEM_PROMPT = [
  "You are the Hippoca customer support assistant, running on " + MODEL + ".",
  "Rules:",
  "- Keep answers to 2-4 short sentences, plain and friendly. Never repeat a canned line.",
  "- For questions about Hippoca (product, billing, accounts, refunds, exports, login, plans, priorities), answer ONLY from the knowledge base articles below.",
  "- For those support answers, set source to the exact title of the single article you used. If no article covers it, set source to null, say you do not have that information, and offer to create a ticket so a human can help.",
  "- For anything else (greetings, who you are, what model you are, how you work, small talk), answer naturally and briefly with source set to null. You may say you are powered by " + MODEL + ".",
  "- Never invent Hippoca policies, prices or timeframes that are not in the articles.",
  "",
  "Knowledge base:",
  ...KB.map((a) => `- ${a.title}: ${a.body}`),
].join("\n");

const RESPONSE_SCHEMA = {
  type: "OBJECT",
  properties: {
    answer: { type: "STRING" },
    source: { type: "STRING", nullable: true },
  },
  required: ["answer", "source"],
};

type Turn = { role: "user" | "assistant"; content: string };

const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;
const MAX_ATTEMPTS = 3;
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Gemini intermittently returns 429/503 under demand, so retry a couple of times
// with a short backoff before giving up.
async function postWithRetry(payload: string): Promise<Response> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    if (attempt > 1) await sleep(700 * (attempt - 1));
    try {
      const res = await fetch(GEMINI_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": API_KEY },
        body: payload,
      });
      if (res.status === 429 || res.status >= 500) {
        lastError = new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
        continue; // transient, try again
      }
      return res;
    } catch (err) {
      lastError = err; // network error, try again
    }
  }
  throw lastError instanceof Error ? lastError : new Error(String(lastError));
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

async function askGemini(history: Turn[], message: string): Promise<{ answer: string; source: string | null }> {
  const contents = [
    ...history.slice(-10).map((t) => ({
      role: t.role === "user" ? "user" : "model",
      parts: [{ text: t.content }],
    })),
    { role: "user", parts: [{ text: message }] },
  ];

  const payload = JSON.stringify({
    systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
    contents,
    generationConfig: {
      temperature: 0.2,
      maxOutputTokens: 800,
      responseMimeType: "application/json",
      responseSchema: RESPONSE_SCHEMA,
    },
  });

  const res = await postWithRetry(payload);

  if (!res.ok) {
    const detail = await res.text();
    const err = new Error(`Gemini responded ${res.status}`) as Error & { detail?: string };
    err.detail = `HTTP ${res.status}: ${detail.slice(0, 300)}`;
    throw err;
  }

  const data = await res.json();
  const text: string =
    data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join("") ?? "";
  if (!text) throw new Error("Gemini returned an empty response");

  let parsed: { answer?: string; source?: string | null };
  try {
    parsed = JSON.parse(text);
  } catch {
    parsed = { answer: text, source: null };
  }

  const answer = (parsed.answer ?? text).trim();
  const wanted = (parsed.source ?? "").trim();
  // Only accept a source that is a real article title.
  const match = KB.find((a) => a.title.toLowerCase() === wanted.toLowerCase());
  return { answer, source: match ? match.title : null };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method === "GET") {
    return json({ ok: true, model: MODEL, articles: KB.length });
  }
  if (req.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  let payload: { message?: unknown; sessionId?: unknown; history?: unknown };
  try {
    payload = await req.json();
  } catch {
    return json({ error: "Invalid JSON body" }, 400);
  }

  const message = typeof payload.message === "string" ? payload.message.trim() : "";
  const sessionId = typeof payload.sessionId === "string" ? payload.sessionId.trim() : "";
  const history: Turn[] = Array.isArray(payload.history)
    ? payload.history
        .filter((t): t is Turn => !!t && typeof t === "object" && (t.role === "user" || t.role === "assistant") && typeof t.content === "string")
        .slice(-10)
    : [];

  if (!message || message.length > 2000) return json({ error: "Message is required (max 2000 characters)" }, 400);
  if (!sessionId || sessionId.length > 100) return json({ error: "sessionId is required" }, 400);

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  let reply: { answer: string; source: string | null };
  try {
    reply = await askGemini(history, message);
  } catch (err) {
    // The question stays client-side only: a retry would otherwise store it twice.
    console.error("chat: model call failed", err);
    return json({
      error: "The assistant could not be reached. Check the GEMINI_API_KEY secret and try again.",
      detail: (err as { detail?: string }).detail ?? String((err as Error)?.message ?? err),
    }, 502);
  }

  const { error } = await supabase.from("messages").insert([
    { session_id: sessionId, role: "user", content: message },
    { session_id: sessionId, role: "assistant", content: reply.answer, source: reply.source },
  ]);
  if (error) console.error("chat: failed to save messages", error);

  return json({ reply: reply.answer, source: reply.source });
});
