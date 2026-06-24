export function extractResponsesOutputText(json: Record<string, unknown>): string {
  if (typeof json.output_text === "string" && json.output_text.trim().length > 0) {
    return json.output_text.trim();
  }
  const output = json.output;
  if (!Array.isArray(output)) return "";
  for (const item of output) {
    if (typeof item !== "object" || item === null) continue;
    const itemObj = item as Record<string, unknown>;
    if (itemObj.type === "message" && Array.isArray(itemObj.content)) {
      for (const c of itemObj.content) {
        if (typeof c !== "object" || c === null) continue;
        const co = c as Record<string, unknown>;
        if (co.type === "output_text" && typeof co.text === "string" && co.text.trim()) {
          return co.text.trim();
        }
      }
    }
  }
  return "";
}

export function openAiModel(): string {
  return process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini";
}

export async function callOpenAiResponses(
  apiKey: string,
  systemPrompt: string,
  userPrompt: string,
): Promise<{ ok: true; text: string } | { ok: false; status: number; detail: string }> {
  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: openAiModel(),
      input: [
        {
          role: "system",
          content: [{ type: "input_text", text: systemPrompt }],
        },
        {
          role: "user",
          content: [{ type: "input_text", text: userPrompt }],
        },
      ],
    }),
  });

  const raw = await response.text();
  let json: Record<string, unknown> = {};
  if (raw.trim()) {
    try {
      json = JSON.parse(raw) as Record<string, unknown>;
    } catch {
      return { ok: false, status: response.status, detail: "Invalid OpenAI response" };
    }
  }

  if (!response.ok) {
    const err = json.error as { message?: string } | undefined;
    return {
      ok: false,
      status: response.status,
      detail: err?.message || "OpenAI request failed",
    };
  }

  const text = extractResponsesOutputText(json);
  if (!text) {
    return { ok: false, status: 502, detail: "Empty OpenAI response" };
  }

  return { ok: true, text };
}
