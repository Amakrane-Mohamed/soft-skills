/**
 * CV extraction — calls OpenAI when OPENAI_API_KEY is set (Supabase Edge secret).
 * Safe key storage: Dashboard → Project Settings → Edge Functions → Secrets
 *   name: OPENAI_API_KEY   value: sk-...
 * Optional: OPENAI_MODEL (default gpt-4o)
 *
 * CLI: npx supabase secrets set OPENAI_API_KEY=sk-... --project-ref YOUR_REF
 */
import "@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

type RequestBody = {
  cvPath?: string;
  cvPublicUrl?: string;
  locale?: "fr" | "en";
};

type CvInsights = {
  technicalSkills: string[];
  languages: Array<{ name: string; level: string; percent: number }>;
  experiences: Array<{
    title: string;
    company: string;
    location: string;
    period: string;
    duration: string;
    summary: string;
    skills: string[];
  }>;
};

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function bytesToBase64(bytes: Uint8Array): string {
  const chunk = 0x8000;
  let binary = "";
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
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

function mockCvInsights(): CvInsights & { source: string } {
  return {
    technicalSkills: [
      "Figma",
      "Photoshop",
      "HTML / CSS",
      "User Testing",
      "Adobe XD",
      "Sketch",
      "Motion Design",
      "Design System",
      "Illustrator",
      "Prototypage",
    ],
    languages: [
      { name: "Francais", level: "Natif", percent: 100 },
      { name: "Anglais", level: "Courant (C1)", percent: 88 },
      { name: "Espagnol", level: "Intermediaire (B1)", percent: 60 },
    ],
    experiences: [
      {
        title: "UX Designer Senior",
        company: "Acme Corp",
        location: "Paris",
        period: "2022 - Present",
        duration: "2 ans",
        summary:
          "Lead design sur plusieurs projets produits B2B. Mise en place du design system et animation de workshops utilisateurs avec les equipes produit.",
        skills: ["Figma", "UX Research", "Design System", "Design Sprint"],
      },
      {
        title: "Product Designer",
        company: "TechFlow",
        location: "Lyon",
        period: "2020 - 2022",
        duration: "2 ans",
        summary:
          "Conception d'interfaces pour produits SaaS en forte croissance. Collaboration etroite avec les equipes dev en mode agile.",
        skills: ["Figma", "Prototypage", "User Testing", "Agile"],
      },
      {
        title: "UI Designer Junior",
        company: "Studio Creatif",
        location: "Paris",
        period: "2018 - 2020",
        duration: "2 ans",
        summary:
          "Creation de maquettes et supports visuels pour un portefeuille de clients varies (retail, finance, sante).",
        skills: ["Adobe XD", "Illustrator", "Branding"],
      },
    ],
    source: "mock-no-openai-key",
  };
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

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Missing authorization header" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")?.trim();
    /** Prefer anon + user JWT (always correct on hosted). Service role in secrets is often mis-copied and breaks auth.getUser. */
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")?.trim();
    if (!supabaseUrl || !anonKey) {
      return new Response(
        JSON.stringify({
          error: "Edge misconfiguration",
          hint: "SUPABASE_URL and SUPABASE_ANON_KEY must be available (auto-injected on hosted Supabase).",
        }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const token = authHeader.replace(/^Bearer\s+/i, "").trim();
    const userClient = createClient(supabaseUrl, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: { headers: { Authorization: `Bearer ${token}` } },
    });

    const {
      data: { user },
      error: userError,
    } = await userClient.auth.getUser(token);

    if (userError || !user) {
      return new Response(
        JSON.stringify({
          error: "Unauthorized",
          reason: userError?.message ?? (!user ? "No user for token" : undefined),
        }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    let body: RequestBody = {};
    try {
      const raw = await req.text();
      if (raw.trim()) {
        body = JSON.parse(raw) as RequestBody;
      }
    } catch {
      return new Response(JSON.stringify({ error: "Invalid JSON body" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (!body.cvPath && !body.cvPublicUrl) {
      return new Response(JSON.stringify({ error: "Missing CV path" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const openaiKey = Deno.env.get("OPENAI_API_KEY")?.trim();
    const locale: "fr" | "en" = body.locale === "en" ? "en" : "fr";

    if (!openaiKey) {
      return new Response(JSON.stringify(mockCvInsights()), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const cvPath = body.cvPath?.trim();
    if (!cvPath) {
      return new Response(JSON.stringify({ error: "cvPath is required for OpenAI extraction" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: fileData, error: dlErr } = await userClient.storage
      .from("onboarding-cvs")
      .download(cvPath);
    if (dlErr || !fileData) {
      return new Response(JSON.stringify({ error: dlErr?.message ?? "Could not download CV from storage" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const buf = new Uint8Array(await fileData.arrayBuffer());
    if (buf.length === 0) {
      return new Response(JSON.stringify({ error: "Empty file" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { mime, filename } = mimeFromPath(cvPath);
    const b64 = bytesToBase64(buf);
    const fileDataUrl = `data:${mime};base64,${b64}`;
    const model = Deno.env.get("OPENAI_MODEL")?.trim() || "gpt-4o";

    const openaiRes = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${openaiKey}`,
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
        console.error(
          "OpenAI non-JSON body:",
          openaiRes.status,
          openaiRaw.slice(0, 500),
        );
        return new Response(
          JSON.stringify({
            error: "OpenAI returned non-JSON response",
            openaiStatus: openaiRes.status,
          }),
          { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
    }

    if (!openaiRes.ok) {
      const errMsg =
        typeof openaiJson.error === "object" && openaiJson.error !== null
          ? JSON.stringify(openaiJson.error)
          : JSON.stringify(openaiJson);
      console.error("OpenAI error:", openaiRes.status, errMsg);
      return new Response(
        JSON.stringify({
          error: "OpenAI extraction failed",
          openaiStatus: openaiRes.status,
        }),
        { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const outText = extractResponsesOutputText(openaiJson);
    const parsed = parseCvJson(outText);

    if (!parsed) {
      console.error("OpenAI parse fallback; output length", outText.length);
      return new Response(
        JSON.stringify({
          error: "OpenAI extraction response format invalid",
          openaiStatus: openaiRes.status,
        }),
        { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    return new Response(
      JSON.stringify({
        ...parsed,
        source: "openai-responses",
        model,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
