import { NextResponse } from "next/server";
import {
  normalizeApplicationStatus,
  type ApplicationStatus,
} from "@/lib/enterprise/application-status";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseServiceRoleClient } from "@/lib/supabase/service-role";

const ACTION_STATUS: Record<string, ApplicationStatus> = {
  accept: "accepted",
  interview: "interview",
  shortlist: "in_progress",
  reject: "rejected",
};

const VALID_STATUSES = new Set<ApplicationStatus>([
  "pending",
  "in_progress",
  "interview",
  "accepted",
  "rejected",
]);

export async function PATCH(
  request: Request,
  context: { params: Promise<{ offerId: string; studentId: string }> },
) {
  const { offerId, studentId } = await context.params;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as { action?: string; status?: string };
  let nextStatus: ApplicationStatus | undefined;

  if (typeof body.status === "string") {
    const normalized = normalizeApplicationStatus(body.status);
    if (VALID_STATUSES.has(normalized)) nextStatus = normalized;
  } else if (typeof body.action === "string") {
    nextStatus = ACTION_STATUS[body.action.trim()];
  }

  if (!nextStatus) {
    return NextResponse.json({ error: "Invalid status or action" }, { status: 400 });
  }

  const { data: offerRow, error: offerErr } = await supabase
    .from("enterprise_offers")
    .select("id")
    .eq("id", offerId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (offerErr || !offerRow) {
    return NextResponse.json({ error: "Offer not found" }, { status: 404 });
  }

  const admin = getSupabaseServiceRoleClient();
  if (!admin) {
    return NextResponse.json({ error: "Service client unavailable" }, { status: 503 });
  }

  const { data: updated, error: updateErr } = await admin
    .from("student_applications")
    .update({ status: nextStatus, updated_at: new Date().toISOString() })
    .eq("offer_id", offerId)
    .eq("student_id", studentId)
    .select("id,status")
    .maybeSingle();

  if (updateErr) {
    return NextResponse.json({ error: updateErr.message }, { status: 500 });
  }

  if (!updated) {
    return NextResponse.json({ error: "Application not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true, status: updated.status });
}
