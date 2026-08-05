import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { companySnapshotFromUser } from "@/lib/enterprise/enterprise-offer-snapshot";
import { getEnterpriseContractStatus } from "@/lib/enterprise/contract-validation";
import { triggerMatchCompute } from "@/lib/matching/trigger-match-compute";

export async function GET(
  _request: Request,
  context: { params: Promise<{ offerId: string }> },
) {
  const { offerId } = await context.params;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await supabase
    .from("enterprise_offers")
    .select("*")
    .eq("id", offerId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({ offer: data });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ offerId: string }> },
) {
  const { offerId } = await context.params;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let payload: Record<string, unknown>;
  try {
    payload = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
  const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (typeof payload.title === "string") updates.title = payload.title;
  if (typeof payload.salary === "string") updates.salary = payload.salary;
  if (typeof payload.startDate === "string") updates.start_date = payload.startDate || null;
  if (typeof payload.educationLevel === "string") updates.education_level = payload.educationLevel;
  if (typeof payload.experienceYears === "string") updates.experience_years = payload.experienceYears;
  if (typeof payload.location === "string") updates.location = payload.location;
  if (typeof payload.workArrangement === "string") updates.work_arrangement = payload.workArrangement;
  if (typeof payload.description === "string") updates.description = payload.description;
  if (typeof payload.roleDetails === "string") updates.role_details = payload.roleDetails;
  if (typeof payload.interviewProcess === "string") updates.interview_process = payload.interviewProcess;
  if (Array.isArray(payload.hardSkills)) updates.hard_skills = payload.hardSkills;
  if (Array.isArray(payload.softSkills)) updates.soft_skills = payload.softSkills;
  if (typeof payload.sectorId === "string") updates.sector_id = payload.sectorId.trim() || null;
  if (typeof payload.qaEnabled === "boolean") updates.qa_enabled = payload.qaEnabled;
  if (Array.isArray(payload.qaItems)) updates.qa_items = payload.qaItems;
  if (typeof payload.maxDate === "string") updates.max_date = payload.maxDate || null;
  if (typeof payload.published === "boolean") {
    const contractStatus = await getEnterpriseContractStatus(supabase, user.id);
    if (payload.published && contractStatus !== "validated") {
      return NextResponse.json(
        {
          error: "contract_pending",
          message:
            "Publishing is blocked until the PopSkills contract is validated.",
        },
        { status: 403 },
      );
    }
    updates.published = payload.published;
  }

  const snap = companySnapshotFromUser(user);
  Object.assign(updates, snap);

  const { data, error } = await supabase
    .from("enterprise_offers")
    .update(updates)
    .eq("id", offerId)
    .eq("user_id", user.id)
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Recompute scores when skills or published status changes
  const skillsChanged = Array.isArray(payload.hardSkills) || Array.isArray(payload.softSkills);
  const publishedChanged = typeof payload.published === "boolean";
  if (skillsChanged || publishedChanged) {
    triggerMatchCompute({ offer_id: offerId });
  }

  return NextResponse.json({ offer: data });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ offerId: string }> },
) {
  const { offerId } = await context.params;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { error } = await supabase
    .from("enterprise_offers")
    .delete()
    .eq("id", offerId)
    .eq("user_id", user.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
