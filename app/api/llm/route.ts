import { NextResponse } from "next/server";
import { verifyRequest } from "@/lib/auth/verify";
import { generate } from "@/lib/llm/gemini";
import { z } from "zod";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const bodySchema = z.object({
  prompt:       z.string().min(1).max(8000),
  systemPrompt: z.string().max(2000).optional(),
  temperature:  z.number().min(0).max(2).optional(),
});

export async function POST(req: Request) {
  try {
    await verifyRequest(req, "editor");
  } catch (res) {
    if (res instanceof Response) return res;
    throw res;
  }

  const json = await req.json();
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.format() }, { status: 400 });

  const text = await generate(
    [{ role: "user", text: parsed.data.prompt }],
    {
      systemPrompt: parsed.data.systemPrompt,
      temperature:  parsed.data.temperature,
    },
  );
  return NextResponse.json({ text });
}
