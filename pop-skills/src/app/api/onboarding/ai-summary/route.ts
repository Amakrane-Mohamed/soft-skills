import { NextResponse } from "next/server";

type ScoreRow = {
  label: string;
  score: number;
  band: string;
};

export async function POST(request: Request) {
  let body: { locale?: "fr" | "en"; personalityType?: string; scores?: ScoreRow[] };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const locale = body.locale === "en" ? "en" : "fr";
  const scores = Array.isArray(body.scores) ? body.scores : [];
  const personalityType = body.personalityType || "LOGICIEN (INTP-A)";

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "OPENAI_API_KEY not configured" }, { status: 503 });
  }

  const prompt =
    locale === "en"
      ? "Write a concise onboarding summary in 2 sentences."
      : "Ecris un resume onboarding concis en 2 phrases.";

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4.1-mini",
        input: [
          {
            role: "system",
            content: `${prompt} Keep neutral tone and avoid sensitive attributes.`,
          },
          {
            role: "user",
            content: JSON.stringify({
              locale,
              personalityType,
              scores,
            }),
          },
        ],
      }),
    });

    if (!response.ok) {
      return NextResponse.json({ error: "Summary generation failed" }, { status: 502 });
    }

    const data = (await response.json()) as {
      output_text?: string;
      output?: Array<{ content?: Array<{ type?: string; text?: string }> }>;
    };
    const summaryText =
      data.output_text ||
      data.output?.[0]?.content?.find((c) => c.type === "output_text")?.text ||
      data.output?.[0]?.content?.[0]?.text;
    if (!summaryText || summaryText.trim().length === 0) {
      return NextResponse.json({ error: "Summary generation failed" }, { status: 502 });
    }
    return NextResponse.json({ summary: summaryText });
  } catch {
    return NextResponse.json({ error: "Summary generation failed" }, { status: 500 });
  }
}
