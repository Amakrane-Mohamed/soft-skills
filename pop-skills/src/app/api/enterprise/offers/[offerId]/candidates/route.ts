import { NextResponse } from "next/server";
import {
  mergeStudentPayloadForScoring,
  scoreOfferAgainstStudent,
  studentDisplayName,
} from "@/lib/matching/offer-student-score";
import { buildStudentUserContextMaps, dicebearPersonasAvatarUrl } from "@/lib/student-avatar-url";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseServiceRoleClient } from "@/lib/supabase/service-role";

type ApplicationRow = {
  student_id: string;
  match_score: number | null;
};

type SessionRow = {
  user_id: string;
  payload: Record<string, unknown> | null;
};

type CachedScore = {
  student_id: string;
  score: number;
};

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

  const { data: cachedScores } = await supabase
    .from("match_scores")
    .select("student_id,score")
    .eq("offer_id", offerId);

  const cachedMap = new Map<string, number>();
  if (cachedScores) {
    for (const row of cachedScores as CachedScore[]) {
      cachedMap.set(row.student_id, row.score);
    }
  }

  const admin = getSupabaseServiceRoleClient();
  if (!admin) {
    return NextResponse.json({ candidates: [], error: "Service client unavailable" }, { status: 503 });
  }

  const { data: appRows, error: appsErr } = await admin
    .from("student_applications")
    .select("student_id,match_score")
    .eq("offer_id", offerId)
    .order("updated_at", { ascending: false });

  if (appsErr) {
    return NextResponse.json({ candidates: [], error: appsErr.message }, { status: 500 });
  }

  const applications = (appRows as ApplicationRow[] | null) ?? [];
  if (applications.length === 0) {
    return NextResponse.json({ candidates: [] });
  }

  const studentIds = [...new Set(applications.map((a) => a.student_id))];

  const { data: sessionRows } = await admin
    .from("onboarding_sessions")
    .select("user_id, payload")
    .eq("profile_type", "student")
    .in("user_id", studentIds);

  const sessionByStudentId = new Map<string, Record<string, unknown> | null>();
  for (const row of (sessionRows as SessionRow[] | null) ?? []) {
    sessionByStudentId.set(row.user_id, row.payload);
  }

  const { avatarUrlByUserId, userMetadataByUserId } = await buildStudentUserContextMaps(admin, studentIds);

  const candidates = applications.map((app, index) => {
    const sid = app.student_id;
    const payload = mergeStudentPayloadForScoring(userMetadataByUserId.get(sid), sessionByStudentId.get(sid));
    const cached = cachedMap.get(sid);
    const fresh = scoreOfferAgainstStudent(offerRow.hard_skills, offerRow.soft_skills, payload);
    const score = cached !== undefined ? cached : fresh;
    const name = studentDisplayName(payload, index);

    return {
      id: sid,
      name,
      matchScore: score,
      avatarUrl: avatarUrlByUserId.get(sid) ?? dicebearPersonasAvatarUrl(sid),
    };
  });

  candidates.sort((a, b) => b.matchScore - a.matchScore);

  return NextResponse.json({ candidates });
}
