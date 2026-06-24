import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/api/require-auth";

export async function POST(request: Request) {
  const auth = await requireApiUser();
  if (!auth.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: auth.status });
  }

  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json({ error: "OpenAI API key not configured" }, { status: 503 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid form data" }, { status: 400 });
  }

  const audio = formData.get("audio");
  const locale = formData.get("locale") === "en" ? "en" : "fr";
  const filenameField = formData.get("filename");
  const filename =
    typeof filenameField === "string" && filenameField.trim() ? filenameField.trim() : "recording.webm";

  if (!(audio instanceof Blob) || audio.size === 0) {
    return NextResponse.json({ error: "No audio provided" }, { status: 400 });
  }

  const openAiForm = new FormData();
  openAiForm.append("file", audio, filename);
  openAiForm.append("model", "whisper-1");
  openAiForm.append("language", locale);

  try {
    const response = await fetch("https://api.openai.com/v1/audio/transcriptions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}` },
      body: openAiForm,
    });

    const data = (await response.json()) as { text?: string; error?: { message?: string } };
    if (!response.ok) {
      return NextResponse.json(
        { error: data.error?.message || "Transcription failed" },
        { status: 502 },
      );
    }

    const text = data.text?.trim() ?? "";
    if (!text) {
      return NextResponse.json({ error: "No speech detected" }, { status: 400 });
    }

    return NextResponse.json({ text });
  } catch {
    return NextResponse.json({ error: "Transcription failed" }, { status: 500 });
  }
}
