import type { SupabaseClient } from "@supabase/supabase-js";
import { buildStudentAvatarUrlMap, dicebearPersonasAvatarUrl } from "@/lib/student-avatar-url";

/** Up to three recent applicants per offer (for company profile / offer cards). */
export async function applicantPreviewAvatarUrlsByOfferId(
  admin: SupabaseClient,
  offerIds: string[],
): Promise<Map<string, string[]>> {
  const out = new Map<string, string[]>();
  if (offerIds.length === 0) return out;

  const { data: apps, error } = await admin
    .from("student_applications")
    .select("offer_id, student_id, updated_at")
    .in("offer_id", offerIds)
    .order("updated_at", { ascending: false });

  if (error || !apps?.length) return out;

  const idsByOffer = new Map<string, string[]>();
  for (const row of apps as { offer_id: string; student_id: string }[]) {
    const oid = String(row.offer_id);
    const sid = String(row.student_id);
    const arr = idsByOffer.get(oid) ?? [];
    if (arr.length >= 3) continue;
    if (arr.includes(sid)) continue;
    arr.push(sid);
    idsByOffer.set(oid, arr);
  }

  const allStudentIds = [...new Set([...idsByOffer.values()].flat())];
  if (allStudentIds.length === 0) return out;

  const avatarUrlByUserId = await buildStudentAvatarUrlMap(admin, allStudentIds);
  for (const [oid, sids] of idsByOffer) {
    out.set(
      oid,
      sids.map((id) => avatarUrlByUserId.get(id) ?? dicebearPersonasAvatarUrl(id)),
    );
  }
  return out;
}
