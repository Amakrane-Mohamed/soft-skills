import type { SupabaseClient } from "@supabase/supabase-js";

/** Persisted in `public.student_profile_validation.status` */
export const STUDENT_PROFILE_VALIDATION_STATUSES = [
  "pending_validation",
  "validated",
  "rejected",
] as const;

export type StudentProfileValidationStatus = (typeof STUDENT_PROFILE_VALIDATION_STATUSES)[number];

export function isStudentProfileValidationStatus(
  value: unknown,
): value is StudentProfileValidationStatus {
  return (
    typeof value === "string" &&
    (STUDENT_PROFILE_VALIDATION_STATUSES as readonly string[]).includes(value)
  );
}

/**
 * Only `validated` means the student passed admin review.
 * No row, read errors, `pending_validation`, or `rejected` all mean "not validated" for UI gating.
 */
export async function getStudentProfileValidationStatus(
  supabase: SupabaseClient,
  userId: string,
): Promise<StudentProfileValidationStatus> {
  const { data, error } = await supabase
    .from("student_profile_validation")
    .select("status")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    console.warn("student_profile_validation read:", error.message);
    return "pending_validation";
  }

  const rawStatus = typeof data?.status === "string" ? data.status.trim() : "";
  if (rawStatus && isStudentProfileValidationStatus(rawStatus)) {
    return rawStatus;
  }

  return "pending_validation";
}

/**
 * Call when student onboarding is completed (`completedAt` set).
 * Does not downgrade rows already marked validated by admin.
 */
export async function recordStudentProfileSubmittedForReview(
  supabase: SupabaseClient,
  userId: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  const { data: existing, error: readErr } = await supabase
    .from("student_profile_validation")
    .select("status")
    .eq("user_id", userId)
    .maybeSingle();

  if (readErr) return { ok: false, message: readErr.message };

  if (existing?.status === "validated") return { ok: true };

  const now = new Date().toISOString();

  if (!existing) {
    const { error: insErr } = await supabase.from("student_profile_validation").insert({
      user_id: userId,
      status: "pending_validation",
      submitted_at: now,
      updated_at: now,
    });
    if (insErr) return { ok: false, message: insErr.message };
    return { ok: true };
  }

  const { error: upErr } = await supabase
    .from("student_profile_validation")
    .update({
      status: "pending_validation",
      submitted_at: now,
      updated_at: now,
    })
    .eq("user_id", userId);

  if (upErr) return { ok: false, message: upErr.message };
  return { ok: true };
}

export function studentProfileNeedsAdminReview(
  status: StudentProfileValidationStatus,
): boolean {
  return status === "pending_validation" || status === "rejected";
}
