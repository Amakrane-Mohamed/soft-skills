import { NextResponse } from "next/server";
import { listCompatibleEnterprisesForStudent } from "@/lib/matching/list-compatible-enterprises";
import { DEFAULT_STUDENT_STATE } from "@/lib/onboarding/data";
import type { StudentOnboardingState } from "@/lib/onboarding/types";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const url = new URL(request.url);
  const locale = url.searchParams.get("locale") === "en" ? "en" : "fr";

  const { data: sessionRow } = await supabase
    .from("onboarding_sessions")
    .select("payload")
    .eq("user_id", user.id)
    .eq("profile_type", "student")
    .maybeSingle();

  const state = {
    ...DEFAULT_STUDENT_STATE,
    ...((sessionRow?.payload ?? {}) as StudentOnboardingState),
  };

  const enterprises = await listCompatibleEnterprisesForStudent(state, locale);
  return NextResponse.json({ enterprises });
}
