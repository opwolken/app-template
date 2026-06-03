import "server-only";

/**
 * Minimal Gemini wrapper. Server-side only — never expose the API key to the
 * browser. Use from a Cloud Function (preferred, secret-managed) or a Next.js
 * route handler (env-managed).
 */

export type GeminiMessage =
  | { role: "user"; text: string }
  | { role: "model"; text: string };

export type GeminiOptions = {
  model?: string;          // default: gemini-2.5-flash
  systemPrompt?: string;
  temperature?: number;
  maxOutputTokens?: number;
  jsonSchema?: object;     // when set, response is forced to JSON matching the schema
};

const DEFAULT_MODEL = "gemini-2.5-flash";
const ENDPOINT = (model: string) =>
  `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

export async function generate(messages: GeminiMessage[], opts: GeminiOptions = {}): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is not set");

  const model = opts.model ?? DEFAULT_MODEL;

  const body: Record<string, unknown> = {
    contents: messages.map((m) => ({
      role: m.role,
      parts: [{ text: m.text }],
    })),
    generationConfig: {
      temperature:     opts.temperature ?? 0.7,
      maxOutputTokens: opts.maxOutputTokens ?? 2048,
      ...(opts.jsonSchema
        ? { responseMimeType: "application/json", responseSchema: opts.jsonSchema }
        : {}),
    },
  };

  if (opts.systemPrompt) {
    body.systemInstruction = { parts: [{ text: opts.systemPrompt }] };
  }

  const res = await fetch(`${ENDPOINT(model)}?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Gemini ${res.status}: ${err}`);
  }

  const json = (await res.json()) as {
    candidates?: { content: { parts: { text: string }[] } }[];
  };
  const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("Gemini returned no text");
  return text;
}

export async function generateJson<T>(
  messages: GeminiMessage[],
  schema: object,
  opts: Omit<GeminiOptions, "jsonSchema"> = {},
): Promise<T> {
  const text = await generate(messages, { ...opts, jsonSchema: schema });
  return JSON.parse(text) as T;
}
