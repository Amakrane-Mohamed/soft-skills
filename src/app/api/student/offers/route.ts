import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseServiceRoleClient } from "@/lib/supabase/service-role";
import { loadEnterpriseLogoUrlsByUserId } from "@/lib/enterprise/enterprise-company-logos";
import { loadEnterpriseAuditProfiles } from "@/lib/matching/load-enterprise-audit-profiles";
import { mergeStudentPayloadForScoring } from "@/lib/matching/offer-student-score";
import { mapOfferRowToStudentOffer, isOfferRowRelevantForStudent, type EnterpriseOfferRow } from "@/lib/student-marketplace";

export async function GET() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ offers: [] }, { status: 401 });
  }

  // Student onboarding payload (contains competences + softSkillScores + cvInsights)
  const { data: sessionRow } = await supabase
    .from("onboarding_sessions")
    .select("payload")
    .eq("user_id", user.id)
    .eq("profile_type", "student")
    .maybeSingle();

  const payload = mergeStudentPayloadForScoring(
    user.user_metadata as Record<string, unknown> | undefined,
    sessionRow?.payload,
  );

  // All published offers
  const { data: rows, error } = await supabase
    .from("enterprise_offers")
    .select(
      "id,user_id,title,salary,start_date,education_level,experience_years,location,work_arrangement,description,role_details,interview_process,hard_skills,soft_skills,qa_enabled,qa_items,published,created_at,sector_id,company_display_name,company_logo_url,company_industry,company_city,company_size,company_about",
    )
    .eq("published", true)
    .order("created_at", { ascending: false })
    .limit(120);

  if (error) {
    return NextResponse.json({ offers: [], error: error.message }, { status: 500 });
  }

  const list = (rows as EnterpriseOfferRow[] | null) ?? [];

  const admin = getSupabaseServiceRoleClient();
  const uniqueEnterpriseIds = [...new Set(list.map((row) => row.user_id))];
  const enterpriseProfiles =
    admin != null
      ? await loadEnterpriseAuditProfiles(admin, uniqueEnterpriseIds)
      : new Map();
  const enterpriseLogos =
    admin != null ? await loadEnterpriseLogoUrlsByUserId(admin, uniqueEnterpriseIds) : new Map();

  // Compute fresh scores from current payload (always correct, reflects latest profile)
  const scored = list
    .filter((row) =>
      isOfferRowRelevantForStudent(row, payload, enterpriseProfiles.get(row.user_id), "fr"),
    )
    .map((row) =>
      mapOfferRowToStudentOffer(
        row,
        payload,
        "fr",
        enterpriseProfiles.get(row.user_id),
        enterpriseLogos.get(row.user_id),
      ),
    )
    .sort((a, b) => b.matchScore - a.matchScore);

  // Persist computed scores asynchronously so the enterprise matching view can use them.
  // Reuse scores already computed inside mapOfferRowToStudentOffer — no double computation.
  if (scored.length > 0) {
    const now = new Date().toISOString();
    const upsertRows = scored.map((offer) => ({
      student_id: user.id,
      offer_id: offer.id,
      score: offer.matchScore,
      top_match: offer.topMatch,
      computed_at: now,
    }));

    void supabase
      .from("match_scores")
      .upsert(upsertRows, { onConflict: "student_id,offer_id" })
      .then(() => {});
  }

  return NextResponse.json({ offers: scored });
}
