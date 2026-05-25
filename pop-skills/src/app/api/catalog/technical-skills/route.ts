import { NextResponse } from "next/server";
import { FALLBACK_TECHNICAL_SKILLS } from "@/lib/catalog-fallbacks";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const q = new URL(request.url).searchParams.get("q")?.trim().toLowerCase() ?? "";

  let query = supabase
    .from("technical_skills_catalog")
    .select("id, label")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .limit(40);

  if (q.length >= 1) {
    query = query.ilike("label", `%${q}%`);
  }

  const { data, error } = await query;

  if (error || !data?.length) {
    const skills = q
      ? FALLBACK_TECHNICAL_SKILLS.filter((s) => s.toLowerCase().includes(q))
      : [...FALLBACK_TECHNICAL_SKILLS];
    return NextResponse.json({ skills: skills.slice(0, 40) });
  }

  return NextResponse.json({ skills: data.map((row) => row.label) });
}
