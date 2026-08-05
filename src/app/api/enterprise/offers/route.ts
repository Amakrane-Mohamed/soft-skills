import { NextResponse } from "next/server";
import { applicantPreviewAvatarUrlsByOfferId, applicationCountsByOfferId } from "@/lib/enterprise/applicant-preview-avatars";
import { companySnapshotFromUser } from "@/lib/enterprise/enterprise-offer-snapshot";
import { getEnterpriseContractStatus } from "@/lib/enterprise/contract-validation";
import { triggerMatchCompute } from "@/lib/matching/trigger-match-compute";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseServiceRoleClient } from "@/lib/supabase/service-role";

type OfferPayload = {
  sectorId?: string;
  title: string;
  salary: string;
  startDate: string;
  educationLevel: string;
  experienceYears: string;
  location: string;
  workArrangement: string;
  description: string;
  roleDetails: string;
  interviewProcess: string;
  hardSkills: string[];
  softSkills: string[];
  qaEnabled: boolean;
  qaItems: Array<{ question: string; answer: string }>;
  maxDate?: string;
  published: boolean;
  createdAt: string;
};

function mapOffer(row: Record<string, unknown>, applicantPreviewAvatarUrls: string[] = []) {
  const toText = (value: unknown) => (typeof value === "string" ? value : "");
  return {
    id: String(row.id ?? ""),
    title: toText(row.title),
    salary: toText(row.salary),
    startDate: toText(row.start_date),
    educationLevel: toText(row.education_level),
    experienceYears: toText(row.experience_years),
    location: toText(row.location),
    workArrangement: toText(row.work_arrangement),
    description: toText(row.description),
    roleDetails: toText(row.role_details),
    interviewProcess: toText(row.interview_process),
    hardSkills: Array.isArray(row.hard_skills) ? (row.hard_skills as string[]) : [],
    softSkills: Array.isArray(row.soft_skills) ? (row.soft_skills as string[]) : [],
    sectorId: toText(row.sector_id) || undefined,
    qaEnabled: Boolean(row.qa_enabled),
    qaItems: Array.isArray(row.qa_items) ? (row.qa_items as Array<{ question: string; answer: string }>) : [],
    maxDate: toText(row.max_date),
    candidatesCount: Number(row.candidates_count ?? 0),
    published: Boolean(row.published),
    createdAt: toText(row.created_at),
    applicantPreviewAvatarUrls,
  };
}

export async function GET() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ offers: [] }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("enterprise_offers")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ offers: [], error: error.message }, { status: 500 });
  }

  const rows = (data ?? []) as Record<string, unknown>[];
  const offerIds = rows.map((r) => String(r.id ?? "")).filter((id) => id.length > 0);
  const admin = getSupabaseServiceRoleClient();
  let previews = new Map<string, string[]>();
  let applicationCounts = new Map<string, number>();
  if (admin && offerIds.length > 0) {
    [previews, applicationCounts] = await Promise.all([
      applicantPreviewAvatarUrlsByOfferId(admin, offerIds),
      applicationCountsByOfferId(admin, offerIds),
    ]);
  }

  return NextResponse.json({
    offers: rows.map((row) => {
      const id = String(row.id ?? "");
      const mapped = mapOffer(row, previews.get(id) ?? []);
      const liveCount = applicationCounts.get(id);
      return {
        ...mapped,
        candidatesCount: liveCount !== undefined ? liveCount : mapped.candidatesCount,
      };
    }),
  });
}

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let payload: OfferPayload;
  try {
    payload = (await request.json()) as OfferPayload;
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  if (!payload?.title || payload.title.trim().length === 0) {
    return NextResponse.json({ error: "Title is required" }, { status: 400 });
  }

  const contractStatus = await getEnterpriseContractStatus(supabase, user.id);
  const canPublish = contractStatus === "validated";
  if (payload.published && !canPublish) {
    return NextResponse.json(
      {
        error: "contract_pending",
        message:
          "Publishing is blocked until the PopSkills contract is validated. Save as draft instead.",
      },
      { status: 403 },
    );
  }

  const snap = companySnapshotFromUser(user);

  const insertPayload = {
    user_id: user.id,
    title: payload.title.trim(),
    salary: payload.salary ?? "",
    start_date: payload.startDate || null,
    education_level: payload.educationLevel ?? "",
    experience_years: payload.experienceYears ?? "",
    location: payload.location ?? "",
    work_arrangement: payload.workArrangement ?? "",
    description: payload.description ?? "",
    role_details: payload.roleDetails ?? "",
    interview_process: payload.interviewProcess ?? "",
    hard_skills: payload.hardSkills ?? [],
    soft_skills: payload.softSkills ?? [],
    sector_id: payload.sectorId?.trim() || null,
    qa_enabled: Boolean(payload.qaEnabled),
    qa_items: payload.qaItems ?? [],
    max_date: payload.maxDate || null,
    published: canPublish ? Boolean(payload.published) : false,
    created_at: payload.createdAt || new Date().toISOString(),
    updated_at: new Date().toISOString(),
    ...snap,
  };

  const { data, error } = await supabase
    .from("enterprise_offers")
    .insert(insertPayload)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const newOffer = mapOffer(data as Record<string, unknown>, []);

  // Recompute scores in the background — new/updated offer needs fresh student scores
  if (newOffer.published) {
    triggerMatchCompute({ offer_id: newOffer.id });
  }

  return NextResponse.json({ offer: newOffer });
}
