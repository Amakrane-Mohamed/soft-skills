import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  mergeStudentProfileExtended,
  parseStudentProfileExtended,
  type StudentProfileExtended,
} from "@/lib/onboarding/student-profile-extended";
import { mergeStudentSettings, parseStudentSettings, type StudentSettings } from "@/lib/student/student-settings";
import { triggerMatchCompute } from "@/lib/matching/trigger-match-compute";

export async function PATCH(request: Request) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: {
    student_profile?: Partial<StudentProfileExtended>;
    student_settings?: Partial<{
      notifications: Partial<StudentSettings["notifications"]>;
      privacy: Partial<StudentSettings["privacy"]>;
      preferences: Partial<StudentSettings["preferences"]>;
      security: Partial<StudentSettings["security"]>;
      account: Partial<StudentSettings["account"]>;
      internship: Partial<StudentSettings["internship"]>;
    }>;
    full_name?: string;
    email?: string;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const current = parseStudentProfileExtended(user.user_metadata?.student_profile);
  const nextProfile =
    body.student_profile && typeof body.student_profile === "object"
      ? mergeStudentProfileExtended(current, body.student_profile)
      : current;

  const currentSettings = parseStudentSettings(user.user_metadata?.student_settings);
  const nextSettings =
    body.student_settings && typeof body.student_settings === "object"
      ? mergeStudentSettings(currentSettings, body.student_settings)
      : currentSettings;

  const dataPayload: Record<string, unknown> = {
    student_profile: nextProfile,
    student_settings: nextSettings,
  };

  if (typeof body.full_name === "string") {
    const trimmed = body.full_name.trim();
    if (trimmed.length > 0) {
      dataPayload.full_name = trimmed;
    }
  }

  const emailTrimmed = typeof body.email === "string" ? body.email.trim() : "";
  const emailChanged = emailTrimmed.length > 0 && emailTrimmed !== (user.email ?? "");

  const { error } = await supabase.auth.updateUser({
    ...(emailChanged ? { email: emailTrimmed } : {}),
    data: dataPayload,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  // Recompute match scores in the background — profile changes make cached scores stale
  triggerMatchCompute({ student_id: user.id });

  return NextResponse.json({ ok: true, student_profile: nextProfile, student_settings: nextSettings });
}
