import type { StudentEnterprise } from "@/lib/student-enterprises-types";
import type { StudentEnterpriseDetail, StudentEnterpriseJob } from "@/lib/student-enterprise-detail-types";
import type { StudentOffer, StudentOfferSkillKind } from "@/lib/student-offers-types";
import { sectorLabel, sizeLabel, type SectorLocale } from "@/lib/enterprise/sectors";
import { resolveCompanyLogoUrlForDisplay } from "@/lib/company-branding";
import {
  formatMatchExplanations,
  scoreOfferForStudent,
  topMatchedSoftSkills,
  type LooseStudentPayload,
} from "@/lib/matching/offer-student-score";
import {
  isStudentOfferRelevant,
  offerRelevanceFromMatch,
} from "@/lib/matching/student-offer-relevance";
import type { EnterpriseAuditProfile } from "@/lib/matching/popskills-match-types";

export type EnterpriseOfferRow = {
  id: string;
  user_id: string;
  title: string;
  salary: string;
  start_date: string | null;
  education_level: string;
  experience_years: string;
  location: string;
  work_arrangement: string;
  description: string;
  role_details: string;
  interview_process: string;
  hard_skills: string[] | null;
  soft_skills: string[] | null;
  qa_enabled: boolean | null;
  qa_items: unknown;
  published: boolean | null;
  created_at: string;
  sector_id?: string | null;
  company_display_name?: string | null;
  company_logo_url?: string | null;
  company_industry?: string | null;
  company_city?: string | null;
  company_size?: string | null;
  company_about?: string | null;
};

function parseQaItems(value: unknown): Array<{ question: string; answer: string }> {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const o = item as Record<string, unknown>;
      const q = typeof o.question === "string" ? o.question.trim() : "";
      const a = typeof o.answer === "string" ? o.answer.trim() : "";
      if (!q && !a) return null;
      return { question: q || "—", answer: a || "—" };
    })
    .filter((x): x is { question: string; answer: string } => x !== null);
}

function formatDateShort(iso: string | null, locale: "fr" | "en"): string {
  if (!iso) return locale === "en" ? "—" : "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return locale === "en" ? "—" : "—";
  return d.toLocaleDateString(locale === "en" ? "en-GB" : "fr-FR");
}

const SKILL_KINDS: StudentOfferSkillKind[] = ["communication", "creativity", "adaptability"];

function buildAiAnalysis(
  score: number,
  locale: SectorLocale,
  payload: LooseStudentPayload,
): string {
  const explanations = payload.matchExplanations ?? [];
  if (explanations.length > 0) {
    const texts = explanations
      .slice(0, 2)
      .map((e) => (locale === "en" ? e.textEn : e.textFr))
      .filter(Boolean);
    if (texts.length > 0) return texts.join(" ");
  }
  if (locale === "en") {
    return `Based on your profile, this role is a ${score}% skills match with the published requirements.`;
  }
  return `D’après votre profil, cette offre correspond à environ ${score}% aux compétences demandées.`;
}

export function mapOfferRowToStudentOffer(
  row: EnterpriseOfferRow,
  payload: LooseStudentPayload,
  locale: SectorLocale,
  enterprise?: EnterpriseAuditProfile | null,
  enterpriseUploadedLogoUrl?: string,
): StudentOffer {
  const match = scoreOfferForStudent(
    row.hard_skills,
    row.soft_skills,
    payload,
    enterprise,
    locale,
    row.sector_id,
  );
  const score = match.score;
  const topSoft = topMatchedSoftSkills(payload, 3);
  const matchedSkills = topSoft.map((s, i) => ({
    label: s.label,
    score: Math.min(100, Math.max(0, s.score)),
    kind: SKILL_KINDS[i % SKILL_KINDS.length]!,
  }));

  const companyName = (row.company_display_name ?? "").trim() || "Entreprise";
  const logo = resolveCompanyLogoUrlForDisplay(
    companyName,
    row.company_logo_url,
    enterpriseUploadedLogoUrl,
  );

  const faq = parseQaItems(row.qa_items);
  const defaultFaq =
    locale === "en"
      ? [
          { question: "What are the next steps?", answer: "The company will review applications and contact shortlisted candidates." },
        ]
      : [
          { question: "Quelles sont les prochaines étapes ?", answer: "L’entreprise étudie les candidatures et contacte les profils présélectionnés." },
        ];

  return {
    id: row.id,
    jobTitle: row.title?.trim() || (locale === "en" ? "Job offer" : "Offre"),
    displayTitle: row.title?.trim() || (locale === "en" ? "Job offer" : "Offre"),
    companyName,
    companyLogoUrl: logo,
    location: row.location?.trim() || (locale === "en" ? "Remote" : "Télétravail"),
    contractLabel: row.work_arrangement?.trim() || (locale === "en" ? "—" : "—"),
    salaryRange: row.salary?.trim() || "—",
    startDateLabel: formatDateShort(row.start_date, locale),
    workStyle: row.work_arrangement?.trim() || "—",
    experienceLabel: row.experience_years?.trim() || "—",
    educationLabel: row.education_level?.trim() || "—",
    postedAtLabel: formatDateShort(row.created_at, locale),
    activelyRecruiting: Boolean(row.published),
    topMatch: score >= 82,
    matchScore: score,
    aiAnalysis: formatMatchExplanations(
      match.explanations,
      locale,
      buildAiAnalysis(score, locale, payload),
    ),
    matchedSkills: matchedSkills.length
      ? matchedSkills
      : [
          { label: locale === "en" ? "Profile match" : "Adéquation profil", score: score, kind: "communication" },
        ],
    hardSkills: Array.isArray(row.hard_skills) ? row.hard_skills : [],
    descriptionPoste: row.description?.trim() || "",
    aboutPoste: row.role_details?.trim() || "",
    interviewProcess: row.interview_process?.trim() || "",
    faq: faq.length ? faq : defaultFaq,
  };
}

export function isOfferRowRelevantForStudent(
  row: EnterpriseOfferRow,
  payload: LooseStudentPayload,
  enterprise?: EnterpriseAuditProfile | null,
  locale: SectorLocale = "fr",
): boolean {
  const match = scoreOfferForStudent(
    row.hard_skills,
    row.soft_skills,
    payload,
    enterprise,
    locale,
    row.sector_id,
  );
  const hardCount = Array.isArray(row.hard_skills) ? row.hard_skills.filter((s) => s.trim()).length : 0;
  return isStudentOfferRelevant(offerRelevanceFromMatch(match, hardCount));
}

export function buildStudentEnterprisesFromOffers(
  rows: EnterpriseOfferRow[],
  logoByUserId?: Map<string, string>,
): StudentEnterprise[] {
  const byUser = new Map<string, EnterpriseOfferRow[]>();
  for (const r of rows) {
    const list = byUser.get(r.user_id) ?? [];
    list.push(r);
    byUser.set(r.user_id, list);
  }
  const out: StudentEnterprise[] = [];
  for (const [userId, list] of byUser) {
    const first = list[0]!;
    const name = (first.company_display_name ?? "").trim() || "Entreprise";
    const logo = resolveCompanyLogoUrlForDisplay(
      name,
      first.company_logo_url,
      logoByUserId?.get(userId),
    );
    const industryKey = (first.company_industry ?? "").trim();
    const loc =
      (first.company_city ?? "").trim() ||
      (first.location ?? "").trim() ||
      "—";
    const n = list.length;
    out.push({
      id: userId,
      name,
      logoUrl: logo,
      categoryLabelFr: industryKey ? sectorLabel("fr", industryKey) : "—",
      categoryLabelEn: industryKey ? sectorLabel("en", industryKey) : "—",
      location: loc,
      openRolesLabelFr: `${n} poste${n > 1 ? "s" : ""} ouvert${n > 1 ? "s" : ""}`,
      openRolesLabelEn: `${n} open role${n === 1 ? "" : "s"}`,
    });
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));
}

function jobMeta(company: string, location: string, arrangement: string, locale: SectorLocale): { fr: string; en: string } {
  const place = location?.trim() || (locale === "en" ? "Remote" : "Distance");
  const arr = arrangement?.trim() || "—";
  return {
    fr: `${company} · ${place} · ${arr}`,
    en: `${company} · ${place} · ${arr}`,
  };
}

export function buildStudentEnterpriseDetail(
  enterpriseUserId: string,
  rows: EnterpriseOfferRow[],
  studentPayload?: LooseStudentPayload,
  enterprise?: EnterpriseAuditProfile | null,
  enterpriseUploadedLogoUrl?: string,
): StudentEnterpriseDetail | null {
  if (!rows.length) return null;
  const first = rows[0]!;
  const name = (first.company_display_name ?? "").trim() || "Entreprise";
  const logo = resolveCompanyLogoUrlForDisplay(
    name,
    first.company_logo_url,
    enterpriseUploadedLogoUrl,
  );
  const industryKey = (first.company_industry ?? "").trim();
  const city = (first.company_city ?? "").trim() || (first.location ?? "").trim() || "—";
  const sizeKey = (first.company_size ?? "").trim();
  const about = (first.company_about ?? "").trim();

  const jobs: StudentEnterpriseJob[] = rows.map((row) => {
    const meta = jobMeta(name, row.location ?? "", row.work_arrangement ?? "", "fr");
    const score = studentPayload
      ? scoreOfferForStudent(
          row.hard_skills,
          row.soft_skills,
          studentPayload,
          enterprise,
          "fr",
          row.sector_id,
        ).score
      : 70;
    return {
      id: row.id,
      titleFr: row.title?.trim() || "Offre",
      titleEn: row.title?.trim() || "Role",
      metaFr: meta.fr,
      metaEn: meta.en,
      matchScore: score,
      ctaFr: "Postuler",
      ctaEn: "Apply",
      ctaVariant: "primary",
    };
  });

  return {
    id: enterpriseUserId,
    name,
    logoUrl: logo,
    industryFr: industryKey ? sectorLabel("fr", industryKey) : "—",
    industryEn: industryKey ? sectorLabel("en", industryKey) : "—",
    location: city,
    employeeRangeFr: sizeKey ? sizeLabel("fr", sizeKey) : "—",
    employeeRangeEn: sizeKey ? sizeLabel("en", sizeKey) : "—",
    aboutTitleFr: `À propos de ${name}`,
    aboutTitleEn: `About ${name}`,
    aboutBodyFr: about || "Cette entreprise recrute via PopSkills.",
    aboutBodyEn: about || "This company hires through PopSkills.",
    galleryThumbs: [],
    galleryMainUrl: "",
    team: [],
    culture: [],
    benefitsFr: [],
    benefitsEn: [],
    jobs,
  };
}
