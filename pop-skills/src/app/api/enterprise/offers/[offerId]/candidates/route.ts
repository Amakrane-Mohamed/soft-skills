import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

type StudentSessionPayload = {
  competences?: string[];
  softSkillScores?: Array<{ key?: string; label?: string; score?: number }>;
  personalityType?: string;
};

function toCandidateName(value: unknown, index: number) {
  if (typeof value === "string" && value.trim().length > 0) return value.trim();
  return `Candidat ${index + 1}`;
}

function normalizeSkills(values: unknown): string[] {
  if (!Array.isArray(values)) return [];
  return values
    .map((v) => (typeof v === "string" ? v.trim().toLowerCase() : ""))
    .filter((v) => v.length > 0);
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ offerId: string }> },
) {
  const { offerId } = await context.params;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ candidates: [] }, { status: 401 });
  }

  const { data: offerRow, error: offerErr } = await supabase
    .from("enterprise_offers")
    .select("id, user_id, hard_skills, soft_skills")
    .eq("id", offerId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (offerErr || !offerRow) {
    return NextResponse.json({ candidates: [], error: offerErr?.message ?? "Offer not found" }, { status: 404 });
  }

  const offerHardSkills = normalizeSkills(offerRow.hard_skills);
  const offerSoftSkills = normalizeSkills(offerRow.soft_skills);

  const { data: studentSessions, error: sessionsErr } = await supabase
    .from("onboarding_sessions")
    .select("user_id, payload")
    .eq("profile_type", "student");

  if (sessionsErr) {
    return NextResponse.json({ candidates: [], error: sessionsErr.message }, { status: 500 });
  }

  const candidates = (studentSessions ?? [])
    .map((row, index) => {
      const payload = (row.payload ?? {}) as StudentSessionPayload & { fullName?: string; firstName?: string; lastName?: string };
      const studentHardSkills = normalizeSkills(payload.competences);
      const studentSoftSkills = normalizeSkills((payload.softSkillScores ?? []).map((s) => s.label ?? s.key ?? ""));

      const hardOverlap = offerHardSkills.filter((skill) => studentHardSkills.includes(skill)).length;
      const softOverlap = offerSoftSkills.filter((skill) => studentSoftSkills.includes(skill)).length;
      const hardRatio = offerHardSkills.length > 0 ? hardOverlap / offerHardSkills.length : 0.5;
      const softRatio = offerSoftSkills.length > 0 ? softOverlap / offerSoftSkills.length : 0.5;
      const score = Math.round((hardRatio * 0.7 + softRatio * 0.3) * 100);

      const fullName = [payload.firstName, payload.lastName].filter(Boolean).join(" ");
      const displayName = toCandidateName(payload.fullName || fullName, index);

      return {
        id: String(row.user_id),
        name: displayName,
        matchScore: score,
        avatarUrl: `https://api.dicebear.com/9.x/personas/svg?seed=${encodeURIComponent(String(row.user_id))}`,
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore);

  return NextResponse.json({ candidates });
}
