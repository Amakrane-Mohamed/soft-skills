import "@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

/**
 * compute-match-scores
 *
 * Recomputes match scores between students and published offers and upserts
 * results into the match_scores table.
 *
 * Body (JSON):
 *   { student_id?: string }   – recompute all offers for one student
 *   { offer_id?: string }     – recompute all students for one offer
 *   {}                        – full recompute (use sparingly)
 */

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// ---------------------------------------------------------------------------
// Skill synonym map (mirrors src/lib/matching/offer-student-score.ts)
// ---------------------------------------------------------------------------
const SKILL_SYNONYMS: Record<string, string> = {
  js: "javascript",
  "vanilla js": "javascript",
  es6: "javascript",
  ts: "typescript",
  "react.js": "react",
  reactjs: "react",
  "react js": "react",
  "node.js": "nodejs",
  "node js": "nodejs",
  "next.js": "nextjs",
  "next js": "nextjs",
  "nuxt.js": "nuxtjs",
  "nuxt js": "nuxtjs",
  "vue.js": "vue",
  vuejs: "vue",
  "vue js": "vue",
  "angular.js": "angular",
  angularjs: "angular",
  "express.js": "express",
  expressjs: "express",
  "nest.js": "nestjs",
  postgres: "postgresql",
  psql: "postgresql",
  mongo: "mongodb",
  k8s: "kubernetes",
  "ci/cd": "cicd",
  "ci cd": "cicd",
  "google cloud platform": "google cloud",
  gcp: "google cloud",
  "microsoft azure": "azure",
  "amazon web services": "aws",
  python3: "python",
  py: "python",
  golang: "go",
  "c#": "csharp",
  "c++": "cpp",
  "adobe xd": "xd",
  "ui/ux": "ux design",
  "ui ux": "ux design",
  "communication orale": "communication",
  "communication écrite": "communication",
  "travail en équipe": "teamwork",
  "esprit d'équipe": "teamwork",
  "esprit d'analyse": "analysis",
};

function canonicalize(skill: string): string {
  const lower = skill.trim().toLowerCase();
  return SKILL_SYNONYMS[lower] ?? lower;
}

function normalizeSkills(values: unknown): string[] {
  if (!Array.isArray(values)) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const value of values) {
    if (typeof value !== "string") continue;
    const c = canonicalize(value);
    if (c.length === 0 || seen.has(c)) continue;
    seen.add(c);
    result.push(c);
  }
  return result;
}

type StudentPayload = {
  competences?: unknown;
  softSkillScores?: Array<{ key?: string; label?: string; score?: number }>;
  cvInsights?: {
    technicalSkills?: unknown;
    experiences?: Array<{ skills?: unknown }>;
  } | null;
};

function buildStudentHardSkills(payload: StudentPayload): string[] {
  const declared = Array.isArray(payload.competences) ? (payload.competences as unknown[]) : [];
  const fromCv = Array.isArray(payload.cvInsights?.technicalSkills)
    ? (payload.cvInsights!.technicalSkills as unknown[])
    : [];
  const fromExperiences = (payload.cvInsights?.experiences ?? []).flatMap((e) =>
    Array.isArray(e.skills) ? (e.skills as unknown[]) : [],
  );
  return normalizeSkills([...declared, ...fromCv, ...fromExperiences]);
}

function score(
  offerHard: unknown,
  offerSoft: unknown,
  payload: StudentPayload,
): number {
  const studentHard = buildStudentHardSkills(payload);
  const studentSoft = normalizeSkills(
    (payload.softSkillScores ?? []).map((s) => s.label ?? s.key ?? ""),
  );
  const oh = normalizeSkills(offerHard);
  const os = normalizeSkills(offerSoft);
  const hardOverlap = oh.filter((s) => studentHard.includes(s)).length;
  const softOverlap = os.filter((s) => studentSoft.includes(s)).length;
  const hardRatio = oh.length > 0 ? hardOverlap / oh.length : 0.5;
  const softRatio = os.length > 0 ? softOverlap / os.length : 0.5;
  return Math.round((hardRatio * 0.7 + softRatio * 0.3) * 100);
}

// ---------------------------------------------------------------------------
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const authHeader = req.headers.get("Authorization");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!serviceKey || authHeader !== `Bearer ${serviceKey}`) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const admin = createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false },
    });

    const body = (await req.json().catch(() => ({}))) as {
      student_id?: string;
      offer_id?: string;
    };

    // Fetch published offers
    let offersQuery = admin
      .from("enterprise_offers")
      .select("id,hard_skills,soft_skills")
      .eq("published", true);
    if (body.offer_id) {
      offersQuery = offersQuery.eq("id", body.offer_id);
    }
    const { data: offers, error: offersErr } = await offersQuery;
    if (offersErr) {
      return new Response(JSON.stringify({ error: offersErr.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Fetch student sessions
    let sessionsQuery = admin
      .from("onboarding_sessions")
      .select("user_id,payload")
      .eq("profile_type", "student");
    if (body.student_id) {
      sessionsQuery = sessionsQuery.eq("user_id", body.student_id);
    }
    const { data: sessions, error: sessionsErr } = await sessionsQuery;
    if (sessionsErr) {
      return new Response(JSON.stringify({ error: sessionsErr.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const offerList = (offers ?? []) as Array<{ id: string; hard_skills: unknown; soft_skills: unknown }>;
    const sessionList = (sessions ?? []) as Array<{ user_id: string; payload: StudentPayload }>;

    if (offerList.length === 0 || sessionList.length === 0) {
      return new Response(JSON.stringify({ computed: 0 }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Compute all (student, offer) pairs and upsert in batches of 200
    const BATCH = 200;
    const now = new Date().toISOString();
    let computed = 0;

    for (let si = 0; si < sessionList.length; si += BATCH) {
      const sessionBatch = sessionList.slice(si, si + BATCH);
      const upsertRows: Array<{
        student_id: string;
        offer_id: string;
        score: number;
        top_match: boolean;
        computed_at: string;
      }> = [];

      for (const session of sessionBatch) {
        for (const offer of offerList) {
          const s = score(offer.hard_skills, offer.soft_skills, session.payload);
          upsertRows.push({
            student_id: session.user_id,
            offer_id: offer.id,
            score: s,
            top_match: s >= 82,
            computed_at: now,
          });
        }
      }

      const { error: upsertErr } = await admin
        .from("match_scores")
        .upsert(upsertRows, { onConflict: "student_id,offer_id" });

      if (upsertErr) {
        return new Response(JSON.stringify({ error: upsertErr.message, computed }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      computed += upsertRows.length;
    }

    return new Response(JSON.stringify({ computed }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
