import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { buildStudentEnterprisesFromOffers, type EnterpriseOfferRow } from "@/lib/student-marketplace";

export async function GET() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ enterprises: [] }, { status: 401 });
  }

  const { data: rows, error } = await supabase
    .from("enterprise_offers")
    .select(
      "id,user_id,title,location,work_arrangement,hard_skills,soft_skills,published,created_at,company_display_name,company_logo_url,company_industry,company_city,company_size,company_about",
    )
    .eq("published", true)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ enterprises: [], error: error.message }, { status: 500 });
  }

  const enterprises = buildStudentEnterprisesFromOffers((rows as EnterpriseOfferRow[] | null) ?? []);
  return NextResponse.json({ enterprises });
}
