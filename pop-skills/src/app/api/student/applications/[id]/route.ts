import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { StudentApplicationDetail } from "@/lib/student-application-detail-types";
import type { StudentApplicationStatus } from "@/lib/student-applications-types";
import { topMatchedSoftSkills, type LooseStudentPayload } from "@/lib/matching/offer-student-score";
import { companyInitialsLogoUrl } from "@/lib/company-branding";
import { relativeTimeLabels } from "@/lib/format-relative";

type OfferJoin = {
  id: string;
  title: string | null;
  company_display_name: string | null;
  company_logo_url: string | null;
  location: string | null;
  work_arrangement: string | null;
  salary: string | null;
  description: string | null;
  role_details: string | null;
  company_industry: string | null;
  company_city: string | null;
  company_size: string | null;
};

type ApplicationRow = {
  id: string;
  status: string;
  match_score: number | null;
  created_at: string;
  updated_at: string;
  enterprise_offers: OfferJoin | OfferJoin[] | null;
};

function embeddedOffer(value: OfferJoin | OfferJoin[] | null | undefined): OfferJoin | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

function normalizeStatus(s: string): StudentApplicationStatus {
  if (s === "interview" || s === "in_progress" || s === "pending") return s;
  return "pending";
}

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: sessionRow } = await supabase
    .from("onboarding_sessions")
    .select("payload")
    .eq("user_id", user.id)
    .eq("profile_type", "student")
    .maybeSingle();

  const payload = (sessionRow?.payload ?? {}) as LooseStudentPayload;

  const { data: row, error } = await supabase
    .from("student_applications")
    .select(
      `
      id,
      status,
      match_score,
      created_at,
      updated_at,
      enterprise_offers (
        id,
        title,
        company_display_name,
        company_logo_url,
        location,
        work_arrangement,
        salary,
        description,
        role_details,
        company_industry,
        company_city,
        company_size
      )
    `,
    )
    .eq("id", id)
    .eq("student_id", user.id)
    .maybeSingle();

  if (error || !row) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const r = row as unknown as ApplicationRow;
  const o = embeddedOffer(r.enterprise_offers);
  if (!o) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const companyName = (o.company_display_name ?? "").trim() || "Entreprise";
  const logo = (o.company_logo_url ?? "").trim() || companyInitialsLogoUrl(companyName);
  const status = normalizeStatus(r.status);
  const match = Math.round(Number(r.match_score ?? 0));
  const topSoft = topMatchedSoftSkills(payload, 3);
  const matchedSkills = topSoft.map((s, i) => {
    const kinds = ["communication", "creativity", "adaptability"] as const;
    return {
      labelFr: s.label,
      labelEn: s.label,
      score: Math.min(100, Math.max(0, s.score)),
      kind: kinds[i % 3]!,
    };
  });

  const relCreated = relativeTimeLabels(r.created_at);
  const relUpdated = relativeTimeLabels(r.updated_at);

  const detail: StudentApplicationDetail = {
    id: r.id,
    offerId: o.id,
    jobTitle: (o.title ?? "").trim() || "—",
    companyName,
    companyLogoUrl: logo,
    location: (o.location ?? "").trim() || "—",
    contractLabel: (o.work_arrangement ?? "").trim() || "—",
    salaryRange: (o.salary ?? "").trim() || "—",
    status,
    heroMatchScore: status === "interview" ? Math.min(100, match + 10) : match,
    globalMatchScore: match,
    matchedSkills:
      matchedSkills.length > 0
        ? matchedSkills
        : [
            {
              labelFr: "Adéquation",
              labelEn: "Fit",
              score: match,
              kind: "communication",
            },
          ],
    timeline: [
      {
        titleFr: "Candidature envoyée",
        titleEn: "Application sent",
        subtitleFr: "Votre candidature a été transmise à l’entreprise",
        subtitleEn: "Your application was sent to the company",
        dateFr: relCreated.fr,
        dateEn: relCreated.en,
        current: status === "pending",
      },
      {
        titleFr: "Dernière mise à jour",
        titleEn: "Last update",
        subtitleFr: "Statut : " + status,
        subtitleEn: "Status: " + status,
        dateFr: relUpdated.fr,
        dateEn: relUpdated.en,
        current: status !== "pending",
      },
    ],
    aboutTitleFr: `À propos de ${companyName}`,
    aboutTitleEn: `About ${companyName}`,
    aboutDescriptionFr: (o.description ?? "").trim() || (o.role_details ?? "").trim() || "—",
    aboutDescriptionEn: (o.description ?? "").trim() || (o.role_details ?? "").trim() || "—",
    aboutTags: [o.company_industry, o.company_size, o.company_city].filter(
      (x): x is string => typeof x === "string" && x.trim().length > 0,
    ),
    aiAnalysisFr:
      match >= 70
        ? `Votre profil correspond à environ ${match}% aux compétences demandées pour ce poste.`
        : "Continuez à enrichir votre profil pour améliorer votre visibilité auprès des recruteurs.",
    aiAnalysisEn:
      match >= 70
        ? `Your profile is roughly a ${match}% match with the skills requested for this role.`
        : "Keep enriching your profile to improve visibility with recruiters.",
  };

  return NextResponse.json({ application: detail });
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { error } = await supabase.from("student_applications").delete().eq("id", id).eq("student_id", user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
