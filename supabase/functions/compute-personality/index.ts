import "@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

type RequestBody = {
  sessionId?: string;
  locale?: "fr" | "en";
  answers?: Record<string, number>;
};

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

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

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const admin = createClient(supabaseUrl, serviceRoleKey);

    const body = (await req.json()) as RequestBody;
    const token = authHeader.replace("Bearer ", "");

    const {
      data: { user },
      error: userError,
    } = await admin.auth.getUser(token);

    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const sessionId = body.sessionId;
    if (!sessionId) {
      return new Response(JSON.stringify({ error: "Missing sessionId" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const locale = body.locale === "en" ? "en" : "fr";

    const mockResult = {
      typeCode: "LOGICIEN (INTP-A)",
      scores: {
        analysis: 78,
        creativity: 64,
        teamwork: 57,
      },
      summaryText:
        locale === "en"
          ? "You show a strong analytical profile with curiosity and structured reasoning. You tend to evaluate details before deciding and work best in complex problem-solving contexts."
          : "En tant qu’INTP (Logicien), vous possédez un mélange unique de curiosité intellectuelle, de prouesses analytiques et d’un penchant pour la pensée abstraite. Votre esprit est un terrain de jeu d’idées, explorant constamment des concepts complexes et cherchant à comprendre les principes sous-jacents du monde qui vous entoure. Vous abordez la vie avec un état d’esprit rationnel et logique, préférant vous appuyer sur les faits et la raison plutôt que sur les émotions ou les idées reçues. Votre soif insatiable de connaissances vous pousse à approfondir les sujets qui captent votre intérêt. Vous ne vous contentez pas d’une compréhension superficielle ; au contraire, vous vous efforcez de saisir les subtilités des systèmes et des théories, élaborant souvent des solutions innovantes à des problèmes complexes. Cette profondeur intellectuelle, associée à votre capacité à sortir des sentiers battus, vous distingue dans les sphères personnelles et professionnelles.",
      source: "mock-v1",
    };

    const { error: upsertError } = await admin
      .from("assessment_scores")
      .upsert(
        {
          session_id: sessionId,
          user_id: user.id,
          phase: "personality",
          type_code: mockResult.typeCode,
          scores_json: mockResult.scores,
          summary_text: mockResult.summaryText,
          source: mockResult.source,
        },
        { onConflict: "session_id,phase", ignoreDuplicates: false },
      );

    if (upsertError) {
      return new Response(JSON.stringify({ error: upsertError.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify(mockResult), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
