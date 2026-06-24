import type { CvInsights } from "@/lib/onboarding/types";

type ExtractResult =
  | { ok: true; insights: CvInsights & { source: "openai-responses"; model: string } }
  | { ok: false; source: "mock-openai-error"; openaiStatus: number }
  | { ok: false; source: "mock-openai-parse-fallback" };

function bytesToBase64(bytes: Uint8Array): string {
  return Buffer.from(bytes).toString("base64");
}

function mimeFromPath(path: string): { mime: string; filename: string } {
  const base = path.split("/").pop() ?? "cv.pdf";
  const lower = base.toLowerCase();
  if (lower.endsWith(".pdf")) {
    return { mime: "application/pdf", filename: base };
  }
  if (lower.endsWith(".docx")) {
    return {
      mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      filename: base,
    };
  }
  if (lower.endsWith(".doc")) {
    return { mime: "application/msword", filename: base };
  }
  return { mime: "application/pdf", filename: base };
}

function extractResponsesOutputText(json: Record<string, unknown>): string {
  if (typeof json.output_text === "string" && json.output_text.length > 0) {
    return json.output_text;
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
        if (co.type === "output_text" && typeof co.text === "string") {
          return co.text;
        }
      }
    }
  }
  return "";
}

function parseCvJson(raw: string): CvInsights | null {
  const trimmed = raw.trim();
  const jsonStart = trimmed.indexOf("{");
  const jsonEnd = trimmed.lastIndexOf("}");
  if (jsonStart === -1 || jsonEnd === -1 || jsonEnd <= jsonStart) return null;
  try {
    const parsed = JSON.parse(trimmed.slice(jsonStart, jsonEnd + 1)) as Record<string, unknown>;
    if (!Array.isArray(parsed.technicalSkills)) return null;
    if (!Array.isArray(parsed.languages)) return null;
    if (!Array.isArray(parsed.experiences)) return null;
    return parsed as unknown as CvInsights;
  } catch {
    return null;
  }
}

function systemPrompt(locale: "fr" | "en"): string {
  if (locale === "en") {
    return `You are a CV parser. Read the attached document and return ONLY valid JSON (no markdown fences) with exactly this shape:
{
  "technicalSkills": ["skill1", "..."],
  "languages": [{"name":"Language","level":"e.g. B2","percent":85}],
  "experiences": [{"title":"...","company":"...","location":"...","period":"...","duration":"...","summary":"...","skills":["..."]}]
}
Rules: Use empty string for missing text fields. "percent" for languages must be 0-100 integers. "skills" must be string arrays (use [] if none).`;
  }
  return `Tu extrais un CV. À partir du document joint, réponds UNIQUEMENT avec un JSON valide (sans markdown) de forme exacte :
{
  "technicalSkills": ["compétence1", "..."],
  "languages": [{"name":"Langue","level":"ex: Courant C1","percent":85}],
  "experiences": [{"title":"...","company":"...","location":"...","period":"...","duration":"...","summary":"...","skills":["..."]}]
}
Règles : chaîne vide si une info manque. "percent" entier 0-100. "skills" toujours un tableau de chaînes ([] si rien).`;
}

export async function extractCvWithOpenAi(
  fileBytes: Uint8Array,
  cvPath: string,
  locale: "fr" | "en",
  apiKey: string,
): Promise<ExtractResult> {
  const model = process.env.OPENAI_MODEL?.trim() || "gpt-4o";
  const { mime, filename } = mimeFromPath(cvPath);
  const fileDataUrl = `data:${mime};base64,${bytesToBase64(fileBytes)}`;

  const openaiRes = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      input: [
        {
          role: "user",
          content: [
            { type: "input_text", text: systemPrompt(locale) },
            {
              type: "input_file",
              filename,
              file_data: fileDataUrl,
            },
          ],
        },
      ],
    }),
  });

  const openaiRaw = await openaiRes.text();
  let openaiJson: Record<string, unknown> = {};
  if (openaiRaw.trim()) {
    try {
      openaiJson = JSON.parse(openaiRaw) as Record<string, unknown>;
    } catch {
      return { ok: false, source: "mock-openai-parse-fallback" };
    }
  }

  if (!openaiRes.ok) {
    return { ok: false, source: "mock-openai-error", openaiStatus: openaiRes.status };
  }

  const outText = extractResponsesOutputText(openaiJson);
  const parsed = parseCvJson(outText);
  if (!parsed) {
    return { ok: false, source: "mock-openai-parse-fallback" };
  }

  return {
    ok: true,
    insights: { ...parsed, source: "openai-responses", model },
  };
}
