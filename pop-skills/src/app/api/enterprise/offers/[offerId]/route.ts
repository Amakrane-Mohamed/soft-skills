import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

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

  const payload = (await request.json()) as Record<string, unknown>;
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
  if (typeof payload.qaEnabled === "boolean") updates.qa_enabled = payload.qaEnabled;
  if (Array.isArray(payload.qaItems)) updates.qa_items = payload.qaItems;
  if (typeof payload.maxDate === "string") updates.max_date = payload.maxDate || null;
  if (typeof payload.published === "boolean") updates.published = payload.published;

  const { data, error } = await supabase
    .from("enterprise_offers")
    .update(updates)
    .eq("id", offerId)
    .eq("user_id", user.id)
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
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
