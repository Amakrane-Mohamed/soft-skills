import { NextResponse } from "next/server";

type ScoreRow = {
  label: string;
  score: number;
  band: string;
};

export async function POST(request: Request) {
  const body = (await request.json()) as {
    locale?: "fr" | "en";
    personalityType?: string;
    scores?: ScoreRow[];
  };

  const locale = body.locale === "en" ? "en" : "fr";
  const scores = Array.isArray(body.scores) ? body.scores : [];
  const personalityType = body.personalityType || "LOGICIEN (INTP-A)";

  const fallbackSummary =
    locale === "en"
      ? `Your profile ${personalityType} shows steady progress. Strongest areas are ${scores
          .slice()
          .sort((a, b) => b.score - a.score)
          .slice(0, 2)
          .map((item) => item.label)
          .join(", ")}.`
      : `Votre profil ${personalityType} montre une progression stable. Vos points forts sont ${scores
          .slice()
          .sort((a, b) => b.score - a.score)
          .slice(0, 2)
          .map((item) => item.label)
          .join(", ")}.`;

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ summary: fallbackSummary });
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
      return NextResponse.json({ summary: fallbackSummary });
    }

    const data = (await response.json()) as {
      output_text?: string;
    };
    return NextResponse.json({ summary: data.output_text || fallbackSummary });
  } catch {
    return NextResponse.json({ summary: fallbackSummary });
  }
}
