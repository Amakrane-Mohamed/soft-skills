import { NextResponse } from "next/server";
import { FALLBACK_EDUCATION_PROGRAMS } from "@/lib/catalog-fallbacks";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("education_programs")
    .select("id, label_fr, label_en")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error || !data?.length) {
    return NextResponse.json({ programs: [...FALLBACK_EDUCATION_PROGRAMS] });
  }

  return NextResponse.json({ programs: data });
}
