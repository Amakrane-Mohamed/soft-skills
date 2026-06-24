import { NextResponse } from "next/server";
import { FALLBACK_FORMATIONS_CATALOG } from "@/lib/catalog-fallbacks";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/** Active training programs from `public.formations` (marketplace / onboarding picker). */
export async function GET() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("formations")
    .select("id, title, description, image_url")
    .eq("is_active", true)
    .order("title", { ascending: true });

  if (error || !data?.length) {
    return NextResponse.json({ formations: FALLBACK_FORMATIONS_CATALOG });
  }

  return NextResponse.json({ formations: data });
}
