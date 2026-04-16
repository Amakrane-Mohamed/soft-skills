import "@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

type CvInsights = {
  technicalSkills?: string[];
  languages?: { name: string }[];
};

type SoftSkillScore = {
  key: string;
  score: number;
};

type RequestBody = {
  sessionId?: string;
  personalityType?: string;
  cvInsights?: CvInsights;
  softSkillScores?: SoftSkillScore[];
};

type FormationRow = {
  id: string;
  title: string;
  description: string;
  image_url: string | null;
  target_skills: string[] | null;
  target_languages: string[] | null;
  target_personality_types: string[] | null;
  target_softskills: Record<string, number> | null;
};

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function normalize(values: string[] | null | undefined) {
  return (values ?? []).map((value) => value.trim().toLowerCase());
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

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

    const body = (await req.json()) as RequestBody;
    const sessionId = body.sessionId ?? user.id;
    const cvSkills = normalize(body.cvInsights?.technicalSkills);
    const cvLanguages = normalize((body.cvInsights?.languages ?? []).map((l) => l.name));
    const personality = (body.personalityType ?? "").toLowerCase();
    const softSkillMap = new Map((body.softSkillScores ?? []).map((item) => [item.key.toLowerCase(), item.score]));

    const { data: formations, error: formationsError } = await admin
      .from("formations")
      .select("id,title,description,image_url,target_skills,target_languages,target_personality_types,target_softskills")
      .eq("is_active", true);

    if (formationsError || !formations) {
      return new Response(JSON.stringify({ error: formationsError?.message ?? "No formations found" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const scored = (formations as FormationRow[]).map((formation) => {
      const targetSkills = normalize(formation.target_skills);
      const targetLanguages = normalize(formation.target_languages);
      const targetPersonalities = normalize(formation.target_personality_types);
      const targetSoftskills = formation.target_softskills ?? {};

      const skillOverlap =
        targetSkills.length === 0
          ? 0
          : targetSkills.filter((skill) => cvSkills.includes(skill)).length / targetSkills.length;
      const languageOverlap =
        targetLanguages.length === 0
          ? 0
          : targetLanguages.filter((language) => cvLanguages.includes(language)).length / targetLanguages.length;
      const personalityBonus =
        targetPersonalities.length > 0 && personality
          ? (targetPersonalities.some((p) => personality.includes(p)) ? 1 : 0)
          : 0;

      const softKeys = Object.keys(targetSoftskills);
      const softMatch =
        softKeys.length === 0
          ? 0
          : softKeys.reduce((acc, key) => acc + ((softSkillMap.get(key.toLowerCase()) ?? 0) / 100), 0) / softKeys.length;

      const totalScore = skillOverlap * 0.45 + languageOverlap * 0.15 + personalityBonus * 0.1 + softMatch * 0.3;
      const scoreRounded = Math.round(totalScore * 1000) / 1000;
      const reasons: string[] = [];
      if (skillOverlap > 0) reasons.push("match competences");
      if (softMatch > 0) reasons.push("match soft skills");
      if (personalityBonus > 0) reasons.push("match personnalite");
      if (reasons.length === 0) reasons.push("formation generale");

      return {
        ...formation,
        score: scoreRounded,
        reason: reasons.join(" + "),
      };
    });

    const recommendations = scored.sort((a, b) => b.score - a.score).slice(0, 4);

    await admin.from("formation_recommendations").upsert(
      recommendations.map((item) => ({
        session_id: sessionId,
        user_id: user.id,
        formation_id: item.id,
        score: item.score,
        reason: item.reason,
      })),
      { onConflict: "session_id,formation_id", ignoreDuplicates: false },
    );

    return new Response(JSON.stringify({ recommendations }), {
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
