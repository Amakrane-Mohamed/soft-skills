import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/api/require-auth";

type ScoreRow = {
  label: string;
  score: number;
  band: string;
};

function mockSummary(
  locale: "fr" | "en",
  personalityType: string,
  scores: ScoreRow[],
): string {
  const topLabels = scores
    .slice()
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((row) => row.label)
    .filter(Boolean);
  const strengths =
    topLabels.length > 0
      ? topLabels.join(locale === "en" ? ", " : ", ")
      : locale === "en"
        ? "collaboration and adaptability"
        : "la collaboration et l'adaptabilite";

  if (locale === "en") {
    return `Your profile aligns with ${personalityType}. Your strongest soft skills include ${strengths}, which can guide your next learning and career choices.`;
  }
  return `Votre profil correspond au type ${personalityType}. Vos principaux atouts comportementaux sont ${strengths}, des leviers utiles pour orienter vos prochaines formations et experiences.`;
}

export async function POST(request: Request) {
  const auth = await requireApiUser();
  if (!auth.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: auth.status });
  }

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
    return NextResponse.json({
      summary: mockSummary(locale, personalityType, scores),
    });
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
