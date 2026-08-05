import Link from "next/link";
import { redirect } from "next/navigation";
import { MatchScoreRing } from "@/components/parcours/match-score-ring";
import { StudentActivationJourneyCard } from "@/components/parcours/student-activation-journey-card";
import { mergeStudentPayloadForScoring, scoreOfferForStudent } from "@/lib/matching/offer-student-score";
import {
  isStudentOfferRelevant,
  offerRelevanceFromMatch,
} from "@/lib/matching/student-offer-relevance";
import { loadEnterpriseAuditProfiles } from "@/lib/matching/load-enterprise-audit-profiles";
import { getStudentProfileValidationStatus } from "@/lib/student/student-profile-validation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseServiceRoleClient } from "@/lib/supabase/service-role";

import { parseStudentProfileExtended } from "@/lib/onboarding/student-profile-extended";
import { computeStudentProfileCompletion } from "@/lib/student/student-profile-completion";

/** Admin validation must be fresh; avoid showing the activation card after a stale cached render. */
export const dynamic = "force-dynamic";

type OfferRow = {
  id: string;
  user_id: string;
  title: string | null;
  location: string | null;
  work_arrangement: string | null;
  soft_skills: string[] | null;
  hard_skills: string[] | null;
  sector_id: string | null;
  candidates_count: number | null;
  published: boolean | null;
};

function percent(value: number) {
  return `${Math.max(0, Math.min(100, value))}%`;
}

function safeNumber(value: unknown) {
  return Number.isFinite(Number(value)) ? Number(value) : 0;
}

function SummaryIcon() {
  return (
    <svg width="30" height="30" viewBox="0 0 30 30" fill="none" aria-hidden>
      <path d="M26.25 3.75H3.75C3.05964 3.75 2.5 4.30964 2.5 5V8.75C2.5 9.44036 3.05964 10 3.75 10H26.25C26.9404 10 27.5 9.44036 27.5 8.75V5C27.5 4.30964 26.9404 3.75 26.25 3.75Z" stroke="#236EA0" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5 10V23.75C5 24.413 5.26339 25.0489 5.73223 25.5178C6.20107 25.9866 6.83696 26.25 7.5 26.25H22.5C23.163 26.25 23.7989 25.9866 24.2678 25.5178C24.7366 25.0489 25 24.413 25 23.75V10" stroke="#236EA0" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12.5 15H17.5" stroke="#236EA0" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function BuildingIcon() {
  return (
    <svg width="30" height="30" viewBox="0 0 30 30" fill="none" aria-hidden>
      <path d="M7.5 27.5V5C7.5 4.33696 7.76339 3.70107 8.23223 3.23223C8.70107 2.76339 9.33696 2.5 10 2.5H20C20.663 2.5 21.2989 2.76339 21.7678 3.23223C22.2366 3.70107 22.5 4.33696 22.5 5V27.5H7.5Z" stroke="#236EA0" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M7.5 15H5C4.33696 15 3.70107 15.2634 3.23223 15.7322C2.76339 16.2011 2.5 16.837 2.5 17.5V25C2.5 25.663 2.76339 26.2989 3.23223 26.7678C3.70107 27.2366 4.33696 27.5 5 27.5H7.5" stroke="#236EA0" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M22.5 11.25H25C25.663 11.25 26.2989 11.5134 26.7678 11.9822C27.2366 12.4511 27.5 13.087 27.5 13.75V25C27.5 25.663 27.2366 26.2989 26.7678 26.7678C26.2989 27.2366 25.663 27.5 25 27.5H22.5" stroke="#236EA0" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12.5 7.5H17.5M12.5 12.5H17.5M12.5 17.5H17.5M12.5 22.5H17.5" stroke="#236EA0" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default async function ParcoursEtudiantPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const isEn = locale === "en";
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/${locale}/auth/login`);
  }

  const adminValidationStatus = await getStudentProfileValidationStatus(supabase, user.id);
  const profileApprovedForVisibility = adminValidationStatus === "validated";

  const { data: sessionRow } = await supabase
    .from("onboarding_sessions")
    .select("payload,status")
    .eq("user_id", user.id)
    .eq("profile_type", "student")
    .maybeSingle();
  const sessionPayload = sessionRow?.payload ?? {};
  const payload = mergeStudentPayloadForScoring(
    user.user_metadata as Record<string, unknown> | undefined,
    sessionPayload,
  );


  const { data: offersRows } = await supabase
    .from("enterprise_offers")
    .select("id,user_id,title,location,work_arrangement,soft_skills,hard_skills,sector_id,candidates_count,published")
    .eq("published", true)
    .order("created_at", { ascending: false })
    .limit(60);

  const offerList = ((offersRows as OfferRow[] | null) ?? []);

  const admin = getSupabaseServiceRoleClient();
  const enterpriseProfiles =
    admin != null
      ? await loadEnterpriseAuditProfiles(
          admin,
          offerList.map((offer) => offer.user_id),
        )
      : new Map();

  const recommendedOffers = offerList
    .map((offer) => {
      const match = scoreOfferForStudent(
        offer.hard_skills,
        offer.soft_skills,
        payload,
        enterpriseProfiles.get(offer.user_id),
        isEn ? "en" : "fr",
        offer.sector_id,
      );
      return { ...offer, match: match.score, matchMeta: match };
    })
    .filter((offer) => {
      const hardCount = (offer.hard_skills ?? []).filter((s) => s.trim()).length;
      return isStudentOfferRelevant(offerRelevanceFromMatch(offer.matchMeta, hardCount));
    })
    .sort((a, b) => b.match - a.match)
    .slice(0, 5);

  const topSoftSkills = [...(sessionPayload.softSkillScores ?? payload.softSkillScores ?? [])]
    .filter((skill) => typeof skill.score === "number")
    .sort((a, b) => safeNumber(b.score) - safeNumber(a.score))
    .slice(0, 3);

  const payloadQuestionnaireDone =
    Object.keys((sessionPayload as { personalityAnswers?: Record<string, number> }).personalityAnswers ?? {}).length >
      0 &&
    (Object.keys((sessionPayload as { popskillsAnswers?: Record<string, string> }).popskillsAnswers ?? {}).length >
      0 ||
      (Array.isArray(payload.softSkillScores) && payload.softSkillScores.length > 0) ||
      Object.keys((sessionPayload as { selfAssessmentScores?: Record<string, number> }).selfAssessmentScores ?? {})
        .length > 0);
  /** Onboarding marked completed in DB, or answers present in payload (covers older / split sync). */
  const questionnaireComplete =
    sessionRow?.status === "completed" || payloadQuestionnaireDone;

  const { completedSections, totalSections, ratio: completionRatio } = computeStudentProfileCompletion(
    { ...payload, ...(typeof sessionPayload === "object" && sessionPayload !== null ? sessionPayload : {}) },
    user.user_metadata as Record<string, unknown> | undefined,
  );
  const updatedAt = new Date().toLocaleDateString(isEn ? "en-GB" : "fr-FR");

  const { count: inProgressApplications } = await supabase
    .from("student_applications")
    .select("*", { count: "exact", head: true })
    .eq("student_id", user.id)
    .eq("status", "in_progress");

  const companiesCount = new Set(recommendedOffers.map((offer) => offer.user_id)).size;
  const savedOffersCount = recommendedOffers.length;
  const averageMatch =
    recommendedOffers.length > 0
      ? Math.round(recommendedOffers.reduce((total, offer) => total + offer.match, 0) / recommendedOffers.length)
      : 0;

  const studentProfile = parseStudentProfileExtended(
    (user.user_metadata as Record<string, unknown> | undefined)?.student_profile,
  );
  const sp = studentProfile.searchPreferences;
  const searchPrefRows = [
    { label: isEn ? "Target role" : "Poste visé", value: sp.targetRole || studentProfile.jobTitle },
    { label: isEn ? "Availability" : "Disponibilité", value: sp.availability },
    { label: isEn ? "Contract" : "Contrat", value: sp.contractType },
    { label: isEn ? "Sector" : "Secteur", value: sp.targetSector },
    { label: isEn ? "Location" : "Localisation", value: sp.desiredLocation || studentProfile.location },
  ].filter((row) => row.value.trim().length > 0);

  const stats = [
    {
      label: isEn ? "Applications in progress" : "Candidature en cours",
      value: safeNumber(inProgressApplications),
      icon: <SummaryIcon />,
    },
    {
      label: isEn ? "Saved companies" : "Entreprises enregistrées",
      value: companiesCount,
      icon: <BuildingIcon />,
    },
    {
      label: isEn ? "Saved offers" : "Offres enregistrée",
      value: savedOffersCount,
      icon: <BuildingIcon />,
    },
    {
      label: isEn ? "Average matching" : "Matching moyen",
      value: averageMatch,
      suffix: "%",
      icon: <BuildingIcon />,
    },
  ];

  return (
    <div
      className={
        profileApprovedForVisibility
          ? "flex min-h-[calc(100vh-8rem)] flex-col gap-4"
          : "flex min-h-0 flex-1 flex-col gap-4"
      }
    >
      {profileApprovedForVisibility ? (
        <>
          <section className="grid grid-cols-1 gap-3 xl:grid-cols-4">
            {stats.map((card) => (
              <article key={card.label} className="flex h-24 items-center gap-3 rounded-3xl bg-white p-4 shadow-[0px_1px_2px_0px_#0000000D]">
                <span className="inline-flex size-[60px] items-center justify-center rounded-[13px] bg-[#236EA01A]">{card.icon}</span>
                <div>
                  <p className="text-sm font-medium leading-[143%] text-[#71717A]">{card.label}</p>
                  <p className="text-[36px] font-extrabold leading-[112%] text-[#18181B]">
                    {card.value}
                    {card.suffix ?? ""}
                  </p>
                </div>
              </article>
            ))}
          </section>

          <section className="grid grid-cols-1 gap-4 xl:grid-cols-[399px_1fr]">
        <article className="rounded-3xl bg-white p-4 shadow-[0px_1px_2px_0px_#0000000D]">
          <header className="flex items-start justify-between">
            <div>
              <h3 className="text-base font-bold leading-6 text-[#0F172A]">{isEn ? "Profile completion" : "Complétion du profil CV"}</h3>
              <p className="text-xs leading-[134%] text-[#64748B]">
                {completedSections} / {totalSections} {isEn ? "sections completed" : "sections complétées"}
              </p>
            </div>
            <Link href={`/${locale}/parcours/etudiant/profil`} className="inline-flex min-h-8 items-center gap-[5px] rounded-full border border-[#DEDEE0] px-3 py-1.5 text-sm font-medium text-[#18181B]">
              {isEn ? "Complete" : "Compléter"}
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
                <path fillRule="evenodd" clipRule="evenodd" d="M5.46967 13.0303C5.17678 12.7374 5.17678 12.2626 5.46967 11.9697L9.43934 8L5.46967 4.03033C5.17678 3.73744 5.17678 3.26256 5.46967 2.96967C5.76256 2.67678 6.23744 2.67678 6.53033 2.96967L11.0303 7.46967C11.3232 7.76256 11.3232 8.23744 11.0303 8.53033L6.53033 13.0303C6.23744 13.3232 5.76256 13.3232 5.46967 13.0303Z" fill="#18181B" />
              </svg>
            </Link>
          </header>
          <div className="mt-4">
            <div className="h-4 rounded-full bg-[#F1F5F9]">
              <div className="h-4 rounded-full bg-[#2399D4]" style={{ width: percent(completionRatio) }} />
            </div>
            <p className="mt-2 text-right text-xs font-semibold leading-[18px] text-[#1E293B]">{completionRatio}%</p>
          </div>
          <footer className="mt-3 flex items-center justify-between">
            <p className="text-xs leading-[134%] text-[#64748B]">
              {isEn ? "Last update:" : "Dernière mise à jour :"} {updatedAt}
            </p>
            <span className="inline-flex h-[26px] items-center gap-[5px] rounded-[888px] border border-[#04785738] bg-[#0478570F] px-[10px] text-[10px] font-semibold leading-[15px] text-[#047857]">
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden>
                <path d="M0.859052 5.14503C0.824326 5.05148 0.824326 4.94858 0.859052 4.85503C1.19726 4.03497 1.77135 3.33379 2.50854 2.8404C3.24573 2.34701 4.11282 2.08362 4.99988 2.08362C5.88695 2.08362 6.75404 2.34701 7.49123 2.8404C8.22842 3.33379 8.80251 4.03497 9.14072 4.85503C9.17544 4.94858 9.17544 5.05148 9.14072 5.14503C8.80251 5.96509 8.22842 6.66626 7.49123 7.15965C6.75404 7.65305 5.88695 7.91644 4.99988 7.91644C4.11282 7.91644 3.24573 7.65305 2.50854 7.15965C1.77135 6.66626 1.19726 5.96509 0.859052 5.14503Z" stroke="#047857" strokeWidth="0.833333" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M5 6.25C5.69036 6.25 6.25 5.69036 6.25 5C6.25 4.30964 5.69036 3.75 5 3.75C4.30964 3.75 3.75 4.30964 3.75 5C3.75 5.69036 4.30964 6.25 5 6.25Z" stroke="#047857" strokeWidth="0.833333" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {isEn ? "Visible" : "Visible"}
            </span>
          </footer>
        </article>

        <article className="rounded-3xl bg-white p-4 shadow-[0px_1px_2px_0px_#0000000D]">
          <header className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-base font-bold leading-6 text-[#0F172A]">{isEn ? "Your strengths" : "Vos points forts"}</h3>
              <p className="text-xs leading-[134%] text-[#64748B]">
                {isEn ? "Top soft skills from your AI test" : "Top soft skills issus de votre test IA"}
              </p>
            </div>
            <Link
              href={`/${locale}/parcours/etudiant/profil`}
              className="inline-flex min-h-8 shrink-0 items-center gap-[5px] rounded-full border border-[#DEDEE0] px-3 py-1.5 text-sm font-medium text-[#18181B]"
            >
              {isEn ? "View" : "Voir"}
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M5.46967 13.0303C5.17678 12.7374 5.17678 12.2626 5.46967 11.9697L9.43934 8L5.46967 4.03033C5.17678 3.73744 5.17678 3.26256 5.46967 2.96967C5.76256 2.67678 6.23744 2.67678 6.53033 2.96967L11.0303 7.46967C11.3232 7.76256 11.3232 8.23744 11.0303 8.53033L6.53033 13.0303C6.23744 13.3232 5.76256 13.3232 5.46967 13.0303Z"
                  fill="#18181B"
                />
              </svg>
            </Link>
          </header>
          {topSoftSkills.length === 0 ? (
            <div className="mt-4 flex min-h-[148px] flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-[#E2E8F0] bg-[#F8FAFC] px-4 py-6 text-center">
              <p className="max-w-[280px] text-sm leading-[143%] text-[#64748B]">
                {isEn
                  ? "No soft-skill scores yet. Complete your profile or revisit your onboarding tests to see your top strengths here."
                  : "Aucun score de soft skills pour l’instant. Complétez votre profil ou repassez les tests d’onboarding pour afficher vos points forts."}
              </p>
              <Link
                href={`/${locale}/parcours/etudiant/profil`}
                className="text-sm font-semibold text-[#157AB4] underline-offset-2 hover:underline"
              >
                {isEn ? "Open profile" : "Ouvrir le profil"}
              </Link>
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-3">
              {topSoftSkills.map((skill, index) => {
                const palettes = [
                  { bg: "#E5F3FF", stroke: "#2399D4", bar: "#2399D4" },
                  { bg: "#F3E8FF", stroke: "#7C3AED", bar: "#7C3AED" },
                  { bg: "#ECFDF5", stroke: "#047857", bar: "#047857" },
                ];
                const palette = palettes[index % palettes.length];
                const skillScore = Math.max(0, Math.min(100, safeNumber(skill.score)));
                return (
                  <article key={`${skill.label}-${index}`} className="rounded-2xl bg-[#F8FAFC] p-3">
                    <div className="mb-2 inline-flex size-8 items-center justify-center rounded-lg" style={{ backgroundColor: palette.bg }}>
                      <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden>
                        <path d="M13.125 9.375C13.125 9.70652 12.9933 10.0245 12.7589 10.2589C12.5245 10.4933 12.2065 10.625 11.875 10.625H4.375L1.875 13.125V3.125C1.875 2.79348 2.0067 2.47554 2.24112 2.24112C2.47554 2.0067 2.79348 1.875 3.125 1.875H11.875C12.2065 1.875 12.5245 2.0067 12.7589 2.24112C12.9933 2.47554 13.125 2.79348 13.125 3.125V9.375Z" stroke={palette.stroke} strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                    <p className="text-xs font-semibold leading-4 text-[#1E293B]">{skill.label ?? skill.key ?? (isEn ? "Skill" : "Compétence")}</p>
                    <div className="mt-2 h-1 rounded-full bg-[#E2E8F0]">
                      <div className="h-1 rounded-full" style={{ width: percent(skillScore), backgroundColor: palette.bar }} />
                    </div>
                    <p className="mt-1 text-right text-[10px] font-semibold text-[#1E293B]">{skillScore}%</p>
                  </article>
                );
              })}
            </div>
          )}
        </article>
      </section>

      {searchPrefRows.length > 0 ? (
        <section className="rounded-3xl bg-white p-4 shadow-[0px_1px_2px_0px_#0000000D]">
          <header className="mb-3 flex items-start justify-between gap-3">
            <div>
              <h3 className="text-base font-bold leading-6 text-[#0F172A]">
                {isEn ? "Your search preferences" : "Vos préférences de recherche"}
              </h3>
              <p className="text-xs leading-[134%] text-[#64748B]">
                {isEn
                  ? "Restored from your onboarding answers"
                  : "Issues de vos réponses d’onboarding"}
              </p>
            </div>
            <Link
              href={`/${locale}/parcours/etudiant/profil`}
              className="inline-flex min-h-8 shrink-0 items-center gap-[5px] rounded-full border border-[#DEDEE0] px-3 py-1.5 text-sm font-medium text-[#18181B]"
            >
              {isEn ? "Edit" : "Modifier"}
            </Link>
          </header>
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {searchPrefRows.map((row) => (
              <li key={row.label} className="rounded-2xl bg-[#F8FAFC] px-3 py-2.5">
                <p className="text-[11px] font-medium uppercase tracking-[0.04em] text-[#64748B]">{row.label}</p>
                <p className="mt-0.5 text-sm font-semibold leading-5 text-[#0F172A]">{row.value}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="rounded-3xl bg-white p-4 shadow-[0px_1px_2px_0px_#0000000D]">
        <header className="mb-4">
          <h3 className="inline-flex items-center gap-2 text-base font-bold leading-6 text-[#0F172A]">
            {isEn ? "Recommended jobs" : "Offres recommandées"}
            <span className="inline-flex size-5 items-center justify-center rounded-full bg-[#F50D93] text-[10px] font-bold text-white">
              {recommendedOffers.length}
            </span>
          </h3>
          <p className="text-xs leading-[134%] text-[#64748B]">
            {isEn
              ? "List of job opportunities recommended for your profile"
              : "Liste des entreprise d’offre d’emploi recommandé pour vous"}
          </p>
        </header>
        {recommendedOffers.length === 0 ? (
          <div className="flex min-h-[200px] flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-[#E2E8F0] bg-[#F8FAFC] px-4 py-10 text-center">
            <p className="max-w-[340px] text-sm leading-[143%] text-[#64748B]">
              {isEn
                ? "No recommended matches yet. Browse all published offers or enrich your profile so we can suggest better fits."
                : "Aucune recommandation pour l’instant. Parcourez toutes les offres publiées ou enrichissez votre profil pour de meilleures suggestions."}
            </p>
            <Link
              href={`/${locale}/parcours/etudiant/offres`}
              className="inline-flex h-10 items-center justify-center rounded-full bg-[#157AB4] px-6 text-sm font-semibold text-white hover:bg-[#126499]"
            >
              {isEn ? "Browse offers" : "Voir les offres"}
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
            {recommendedOffers.map((offer) => (
              <article key={offer.id} className="flex h-[180px] flex-col gap-3 rounded-2xl bg-[#F8FAFC] p-3">
                <div className="flex items-start justify-between">
                  <span className="inline-flex size-14 items-center justify-center rounded-[9px] bg-[#F1F5F9] text-lg">🏢</span>
                  <MatchScoreRing
                    score={offer.match}
                    size={32}
                    progressColor="#157AB4"
                    strokeWidth={2.5}
                    textClassName="text-[10px]"
                  />
                </div>
                <div className="min-h-0 flex-1">
                  <p className="truncate text-base font-semibold leading-6 text-[#0F172A]">{offer.title?.trim() || (isEn ? "Job offer" : "Offre d’emploi")}</p>
                  <p className="mt-1 truncate text-xs leading-[134%] text-[#64748B]">
                    {offer.location?.trim() || "Remote"} - {offer.work_arrangement?.trim() || (isEn ? "CDD" : "CDD")}
                  </p>
                </div>
                <Link href={`/${locale}/parcours/etudiant/offres`} className="inline-flex h-9 items-center justify-center rounded-full border border-[#DEDEE0] px-4 text-sm font-medium text-[#18181B]">
                  {isEn ? "View" : "Voir"}
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>
        </>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center px-4 pb-10 pt-2">
          <div className="w-full max-w-[796px] shrink-0 self-center">
            <StudentActivationJourneyCard
              locale={isEn ? "en" : "fr"}
              questionnaireComplete={questionnaireComplete}
              validationStatus={
                adminValidationStatus === "rejected" ? "rejected" : "pending_validation"
              }
            />
          </div>
        </div>
      )}
    </div>
  );
}

