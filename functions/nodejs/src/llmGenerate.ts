import { onCall, HttpsError } from "firebase-functions/v2/https";
import { defineSecret } from "firebase-functions/params";
import { z } from "zod";

const REGION = "europe-west4";
const GEMINI_API_KEY = defineSecret("GEMINI_API_KEY");

const inputSchema = z.object({
  prompt:       z.string().min(1).max(8000),
  systemPrompt: z.string().max(2000).optional(),
  model:        z.string().default("gemini-2.5-flash"),
  temperature:  z.number().min(0).max(2).default(0.7),
});

/**
 * LLM call via Cloud Function — keeps the API key off the client. Requires
 * editor role (Firestore-rules-equivalent role check).
 */
export const llmGenerate = onCall(
  {
    region: REGION,
    secrets: [GEMINI_API_KEY],
    maxInstances: 20,
    timeoutSeconds: 60,
  },
  async (request) => {
    const role = request.auth?.token.role;
    if (role !== "admin" && role !== "editor") {
      throw new HttpsError("permission-denied", "Editor role required.");
    }

    const parsed = inputSchema.safeParse(request.data);
    if (!parsed.success) throw new HttpsError("invalid-argument", parsed.error.message);

    const { prompt, systemPrompt, model, temperature } = parsed.data;

    const body: Record<string, unknown> = {
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { temperature, maxOutputTokens: 2048 },
    };
    if (systemPrompt) body.systemInstruction = { parts: [{ text: systemPrompt }] };

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY.value()}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      throw new HttpsError("internal", `Gemini ${res.status}: ${await res.text()}`);
    }
    const data = (await res.json()) as { candidates?: { content: { parts: { text: string }[] } }[] };
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
    return { text };
  },
);
