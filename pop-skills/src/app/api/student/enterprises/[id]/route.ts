import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { mergeStudentPayloadForScoring } from "@/lib/matching/offer-student-score";
import { buildStudentEnterpriseDetail, type EnterpriseOfferRow } from "@/lib/student-marketplace";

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
  const detail = buildStudentEnterpriseDetail(enterpriseUserId, list, payload);
  if (!detail) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ enterprise: detail });
}
