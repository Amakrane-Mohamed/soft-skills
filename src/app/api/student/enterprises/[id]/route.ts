import { NextResponse } from "next/server";
import { loadEnterprisePublicProfile } from "@/lib/enterprise/public-company-profile";
import { loadEnterpriseLogoUrlsByUserId } from "@/lib/enterprise/enterprise-company-logos";
import { resolveCompanyLogoUrlForDisplay } from "@/lib/company-branding";
import { loadEnterpriseAuditProfiles } from "@/lib/matching/load-enterprise-audit-profiles";
import { mergeStudentPayloadForScoring } from "@/lib/matching/offer-student-score";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseServiceRoleClient } from "@/lib/supabase/service-role";
import { mapOfferRowToStudentOffer, type EnterpriseOfferRow } from "@/lib/student-marketplace";
import { parseCompanyProfileFromMetadata } from "@/lib/onboarding/company-profile-parser";
import { EMPTY_COMPANY_PROFILE_EXTENDED } from "@/lib/onboarding/company-profile-extended";

const uuidRe = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id: enterpriseUserId } = await params;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!uuidRe.test(enterpriseUserId)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const { data: rows, error } = await supabase
    .from("enterprise_offers")
    .select(
      "id,user_id,title,salary,start_date,education_level,experience_years,location,work_arrangement,description,role_details,interview_process,hard_skills,soft_skills,qa_enabled,qa_items,published,created_at,company_display_name,company_logo_url,company_industry,company_city,company_size,company_about",
    )
    .eq("user_id", enterpriseUserId)
    .eq("published", true)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const list = (rows as EnterpriseOfferRow[] | null) ?? [];
  const publicProfile = await loadEnterprisePublicProfile(enterpriseUserId);
  if (!publicProfile && list.length === 0) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const first = list[0];
  const profile = { ...(publicProfile?.profile ?? parseCompanyProfileFromMetadata(null)) };
  const extended = publicProfile?.extended ?? { ...EMPTY_COMPANY_PROFILE_EXTENDED };

  const admin = getSupabaseServiceRoleClient();
  const uploadedLogoFromAuth =
    admin != null
      ? (await loadEnterpriseLogoUrlsByUserId(admin, [enterpriseUserId])).get(enterpriseUserId)
      : undefined;

  if (first) {
    if (!profile.companyName.trim()) profile.companyName = (first.company_display_name ?? "").trim();
    if (!profile.logoUrl.trim()) {
      profile.logoUrl = resolveCompanyLogoUrlForDisplay(
        profile.companyName,
        first.company_logo_url,
        uploadedLogoFromAuth,
      );
    }
    if (!profile.industry.trim()) profile.industry = (first.company_industry ?? "").trim();
    if (!profile.city.trim()) profile.city = (first.company_city ?? "").trim();
    if (!profile.size.trim()) profile.size = (first.company_size ?? "").trim();
    if (!profile.hiringDescription.trim()) profile.hiringDescription = (first.company_about ?? "").trim();
  }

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

  const enterpriseProfile =
    admin != null
      ? (await loadEnterpriseAuditProfiles(admin, [enterpriseUserId])).get(enterpriseUserId)
      : undefined;
  const uploadedLogo = profile.logoUrl.trim() || uploadedLogoFromAuth;

  const offers = list
    .map((row) =>
      mapOfferRowToStudentOffer(row, payload, "fr", enterpriseProfile, uploadedLogo),
    )
    .sort((a, b) => b.matchScore - a.matchScore);

  return NextResponse.json({ profile, extended, offers });
}
