import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { StudentApplication } from "@/lib/student-applications-types";
import { mergeStudentPayloadForScoring, scoreOfferAgainstStudent } from "@/lib/matching/offer-student-score";
import { companyInitialsLogoUrl } from "@/lib/company-branding";
import { relativeTimeLabels } from "@/lib/format-relative";

type OfferJoin = {
  id: string;
  title: string | null;
  company_display_name: string | null;
  company_logo_url: string | null;
  location: string | null;
  work_arrangement: string | null;
  hard_skills: string[] | null;
  soft_skills: string[] | null;
};

type ApplicationRow = {
  id: string;
  status: string;
  match_score: number | null;
  updated_at: string;
  offer_id: string;
  /** Supabase may return object or single-element array for embedded FK. */
  enterprise_offers: OfferJoin | OfferJoin[] | null;
};

function embeddedOffer(value: OfferJoin | OfferJoin[] | null | undefined): OfferJoin | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

export async function GET() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ applications: [] }, { status: 401 });
  }

  const { data: rows, error } = await supabase
    .from("student_applications")
    .select(
      `
      id,
      status,
      match_score,
      updated_at,
      offer_id,
      enterprise_offers (
        id,
        title,
        company_display_name,
        company_logo_url,
        location,
        work_arrangement,
        hard_skills,
        soft_skills
      )
    `,
    )
    .eq("student_id", user.id)
    .order("updated_at", { ascending: false });

  if (error) {
    return NextResponse.json({ applications: [], error: error.message }, { status: 500 });
  }

  const { data: sessionRow } = await supabase
    .from("onboarding_sessions")
    .select("payload")
    .eq("user_id", user.id)
    .eq("profile_type", "student")
    .maybeSingle();

  const payload = mergeStudentPayloadForScoring(
    user.user_metadata as Record<string, unknown> | undefined,
    sessionRow?.payload,
  );

  const rawRows = (rows as unknown as ApplicationRow[] | null) ?? [];
  const syncUpdates: { id: string; score: number }[] = [];

  const applications: StudentApplication[] = rawRows.map((r) => {
    const o = embeddedOffer(r.enterprise_offers);
    const companyName = (o?.company_display_name ?? "").trim() || "Entreprise";
    const logo = (o?.company_logo_url ?? "").trim() || companyInitialsLogoUrl(companyName);
    const rel = relativeTimeLabels(r.updated_at);
    const status = r.status as StudentApplication["status"];
    const fresh = scoreOfferAgainstStudent(o?.hard_skills, o?.soft_skills, payload);
    const stored = r.match_score != null ? Math.round(Number(r.match_score)) : null;
    const matchScore = fresh;
    if (stored !== matchScore) {
      syncUpdates.push({ id: r.id, score: matchScore });
    }
    return {
      id: r.id,
      offerId: r.offer_id,
      jobTitle: (o?.title ?? "").trim() || "—",
      companyName,
      companyLogoUrl: logo,
      location: (o?.location ?? "").trim() || "—",
      contractLabel: (o?.work_arrangement ?? "").trim() || "—",
      matchScore,
      status: status === "interview" || status === "in_progress" || status === "pending" ? status : "pending",
      updatedAtLabelFr: rel.fr,
      updatedAtLabelEn: rel.en,
    };
  });

  for (const { id, score } of syncUpdates) {
    await supabase.from("student_applications").update({ match_score: score }).eq("id", id);
  }

  return NextResponse.json({ applications });
}

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as { offerId?: string };
  const offerId = typeof body.offerId === "string" ? body.offerId.trim() : "";
  if (!offerId) {
    return NextResponse.json({ error: "offerId is required" }, { status: 400 });
  }

  const { data: offer, error: offerErr } = await supabase
    .from("enterprise_offers")
    .select("id,hard_skills,soft_skills")
    .eq("id", offerId)
    .eq("published", true)
    .maybeSingle();

  if (offerErr || !offer) {
    return NextResponse.json({ error: "Offer not found" }, { status: 404 });
  }

  const { data: sessionRow } = await supabase
    .from("onboarding_sessions")
    .select("payload")
    .eq("user_id", user.id)
    .eq("profile_type", "student")
    .maybeSingle();

  const payload = mergeStudentPayloadForScoring(
    user.user_metadata as Record<string, unknown> | undefined,
    sessionRow?.payload,
  );
  const matchScore = scoreOfferAgainstStudent(offer.hard_skills, offer.soft_skills, payload);

  const insertRow = {
    student_id: user.id,
    offer_id: offerId,
    status: "pending" as const,
    match_score: matchScore,
    updated_at: new Date().toISOString(),
  };

  const { data: inserted, error: insErr } = await supabase
    .from("student_applications")
    .insert(insertRow)
    .select("id")
    .maybeSingle();

  if (!insErr && inserted?.id) {
    return NextResponse.json({ id: inserted.id, alreadyApplied: false });
  }

  if (insErr?.code === "23505") {
    const { data: existing } = await supabase
      .from("student_applications")
      .select("id")
      .eq("student_id", user.id)
      .eq("offer_id", offerId)
      .maybeSingle();
    return NextResponse.json({ id: existing?.id ?? null, alreadyApplied: true });
  }

  return NextResponse.json({ error: insErr?.message ?? "Insert failed" }, { status: 500 });
}
