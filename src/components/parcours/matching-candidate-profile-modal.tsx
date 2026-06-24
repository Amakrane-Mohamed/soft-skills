"use client";

import { useEffect } from "react";
import { Urbanist } from "next/font/google";

const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
});

export type MatchingCandidate = {
  id: string;
  fullName: string;
  role: string;
  certified: boolean;
  availability: string;
  topMatch: boolean;
  matchScore: number;
  avatarUrl: string;
  aiAnalysis: string;
  matchExplanations?: Array<{ key: string; textFr: string; textEn: string }>;
  matchedSkills: Array<{ label: string; score: number }>;
  offerTitle: string;
  experience: string;
  city?: string;
  country?: string;
  email?: string;
  phone?: string;
  about?: string;
  technicalSkills?: string[];
  languages?: Array<{ name: string; level: string; score: number }>;
  interests?: string[];
  experiences?: Array<{ title: string; company: string; city?: string; period: string; duration?: string; summary: string; tags?: string[] }>;
  education?: Array<{ title: string; school: string; city?: string; period: string; summary: string }>;
};

const interestPillClass = [
  "bg-[#E5F3FF] text-[#2399D4]",
  "bg-[#F3E8FF] text-[#7C3AED]",
  "bg-[#FCE7F3] text-[#EC4899]",
] as const;

function safeImageSrc(value: string | null | undefined, fallback?: string): string | undefined {
  const v = typeof value === "string" ? value.trim() : "";
  if (v.length > 0) return v;
  if (fallback) return fallback;
  return undefined;
}

function TinyDot() {
  return <span className="inline-block size-[3px] rounded-full bg-[#94A3B8]" aria-hidden />;
}

function BriefcaseIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
      <path d="M4 3.5V3C4 2.17157 4.67157 1.5 5.5 1.5H6.5C7.32843 1.5 8 2.17157 8 3V3.5M2.5 3.5H9.5C10.0523 3.5 10.5 3.94772 10.5 4.5V9.5C10.5 10.0523 10.0523 10.5 9.5 10.5H2.5C1.94772 10.5 1.5 10.0523 1.5 9.5V4.5C1.5 3.94772 1.94772 3.5 2.5 3.5Z" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function LocationIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
      <path d="M6 6.25C6.69036 6.25 7.25 5.69036 7.25 5C7.25 4.30964 6.69036 3.75 6 3.75C5.30964 3.75 4.75 4.30964 4.75 5C4.75 5.69036 5.30964 6.25 6 6.25Z" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6 10.5C7.66667 8.83333 9.5 7.04738 9.5 5C9.5 3.067 7.933 1.5 6 1.5C4.067 1.5 2.5 3.067 2.5 5C2.5 7.04738 4.33333 8.83333 6 10.5Z" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function EmailIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
      <path d="M1.5 3.5H10.5C10.7761 3.5 11 3.72386 11 4V8C11 8.27614 10.7761 8.5 10.5 8.5H1.5C1.22386 8.5 1 8.27614 1 8V4C1 3.72386 1.22386 3.5 1.5 3.5Z" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M1.5 4L6 6.75L10.5 4" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
      <path d="M3.75 1.5H5.25L6 4.5L4.875 5.25C5.36426 6.43457 6.31543 7.38574 7.5 7.875L8.25 6.75L11.25 7.5V9C11.25 9.19891 11.171 9.38968 11.0303 9.53033C10.8897 9.67098 10.6989 9.75 10.5 9.75C5.66751 9.75 1.75 5.83249 1.75 1C1.75 0.801087 1.82902 0.610322 1.96967 0.46967C2.11032 0.329018 2.30109 0.25 2.5 0.25H3.75V1.5Z" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      <path d="M11.6667 3.5L5.25 9.91667L2.33333 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function BookmarkIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      <path d="M3.5 1.75H10.5C10.8452 1.75 11.125 2.02982 11.125 2.375V12.25L7 10.0625L2.875 12.25V2.375C2.875 2.02982 3.15482 1.75 3.5 1.75Z" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function RejectIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      <path d="M10.5 3.5L3.5 10.5M3.5 3.5L10.5 10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function AboutIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden>
      <path d="M2.5 2.5H12.5V12.5H2.5V2.5Z" stroke="#F99207" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5 5H10M5 7.5H10M5 10H8" stroke="#F99207" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ExperienceIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden>
      <path d="M4.375 4.375V3.75C4.375 2.92157 5.04657 2.25 5.875 2.25H9.125C9.95343 2.25 10.625 2.92157 10.625 3.75V4.375M2.5 4.375H12.5C13.0523 4.375 13.5 4.82272 13.5 5.375V11.125C13.5 11.6773 13.0523 12.125 12.5 12.125H2.5C1.94772 12.125 1.5 11.6773 1.5 11.125V5.375C1.5 4.82272 1.94772 4.375 2.5 4.375Z" stroke="#2399D4" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

type Props = {
  candidate: MatchingCandidate;
  onClose: () => void;
  isEn?: boolean;
  zIndexClass?: string;
  onAccept?: () => void;
  onInterview?: () => void;
  onShortlist?: () => void;
  onReject?: () => void;
  applicationActionLoading?: "accept" | "interview" | "shortlist" | "reject" | null;
};

export function MatchingCandidateProfileModal({
  candidate,
  onClose,
  isEn = false,
  zIndexClass = "z-50",
  onAccept,
  onInterview,
  onShortlist,
  onReject,
  applicationActionLoading = null,
}: Props) {
  const locationLabel = [candidate.city, candidate.country].filter(Boolean).join(", ");
  const showApplicationActions = Boolean(onShortlist && onReject);
  const actionsDisabled = applicationActionLoading !== null;

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  return (
    <div className={`fixed inset-0 ${zIndexClass} flex items-center justify-center p-4 sm:p-6`} role="dialog" aria-modal="true">
      <button type="button" className="absolute inset-0 bg-black/35 backdrop-blur-md" aria-label="Close profile" onClick={onClose} />
      <div className="relative z-10 flex max-h-[calc(100dvh-2rem)] w-full max-w-[1040px] flex-col overflow-hidden rounded-[24px] bg-white shadow-[0_24px_48px_rgba(15,23,42,0.18)]">
        <button
          type="button"
          onClick={onClose}
          className="absolute -left-1 top-5 z-30 hidden h-[52px] w-[52px] -translate-x-full items-center justify-center rounded-full border-2 border-[#E2E8F0] bg-white sm:inline-flex"
          aria-label="Back"
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
            <path d="M13.5 4.5L4.5 13.5" stroke="#334155" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M4.5 4.5L13.5 13.5" stroke="#334155" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 z-30 inline-flex size-9 items-center justify-center rounded-full border border-[#E2E8F0] bg-white text-[#334155] sm:hidden"
          aria-label="Close"
        >
          <svg width="16" height="16" viewBox="0 0 18 18" fill="none" aria-hidden>
            <path d="M13.5 4.5L4.5 13.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M4.5 4.5L13.5 13.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        <div className="shrink-0 border-b border-[#F1F5F9] p-4 sm:p-6 sm:pb-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-start">
            <div className="min-w-0 flex-1 rounded-[24px] bg-[linear-gradient(135deg,#14415E_0%,#135279_50%,#1A6FA3_100%)] p-5 text-white sm:p-6 lg:min-h-[128px]">
              <div className="flex items-center gap-4">
                <img
                  src={safeImageSrc(
                    candidate.avatarUrl,
                    `https://api.dicebear.com/9.x/personas/svg?seed=${encodeURIComponent(candidate.id)}`,
                  )}
                  alt={candidate.fullName}
                  className="size-16 shrink-0 rounded-full object-cover sm:size-20"
                />
                <div className="min-w-0 pr-8 sm:pr-0">
                  <h2 className={`${urbanist.className} text-xl font-bold leading-[134%] sm:text-2xl`}>{candidate.fullName}</h2>
                  <div className={`${urbanist.className} mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] font-medium leading-[134%] text-white/95 sm:gap-x-4 sm:text-xs`}>
                    {candidate.role ? (
                      <span className="inline-flex items-center gap-1.5">
                        <BriefcaseIcon />
                        {candidate.role}
                      </span>
                    ) : null}
                    {locationLabel ? (
                      <span className="inline-flex items-center gap-1.5">
                        <LocationIcon />
                        {locationLabel}
                      </span>
                    ) : null}
                    {candidate.email ? (
                      <span className="inline-flex max-w-full items-center gap-1.5">
                        <EmailIcon />
                        <span className="truncate">{candidate.email}</span>
                      </span>
                    ) : null}
                    {candidate.phone ? (
                      <span className="inline-flex items-center gap-1.5">
                        <PhoneIcon />
                        {candidate.phone}
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
            {showApplicationActions ? (
              <div className="flex shrink-0 flex-row flex-wrap gap-2 lg:w-[176px] lg:flex-col">
                <button
                  type="button"
                  onClick={onShortlist}
                  disabled={actionsDisabled}
                  className={`${urbanist.className} inline-flex h-9 min-h-9 flex-1 items-center justify-center gap-2 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-[14px] py-2 text-sm font-medium text-[#14415F] transition hover:bg-[#F1F5F9] disabled:cursor-not-allowed disabled:opacity-60 lg:flex-none`}
                >
                  <BookmarkIcon />
                  {applicationActionLoading === "shortlist" ? (isEn ? "Saving..." : "En cours...") : isEn ? "Shortlist" : "Shortlister"}
                </button>
                {onInterview ? (
                  <button
                    type="button"
                    onClick={onInterview}
                    disabled={actionsDisabled}
                    className={`${urbanist.className} inline-flex h-9 min-h-9 flex-1 items-center justify-center gap-2 rounded-full border border-[#FDBA74] bg-[#FFF7ED] px-[14px] py-2 text-sm font-medium text-[#B45309] transition hover:bg-[#FFEDD5] disabled:cursor-not-allowed disabled:opacity-60 lg:flex-none`}
                  >
                    <BriefcaseIcon />
                    {applicationActionLoading === "interview" ? (isEn ? "Saving..." : "En cours...") : isEn ? "Interview" : "Entretien"}
                  </button>
                ) : null}
                {onAccept ? (
                  <button
                    type="button"
                    onClick={onAccept}
                    disabled={actionsDisabled}
                    className={`${urbanist.className} inline-flex h-9 min-h-9 flex-1 items-center justify-center gap-2 rounded-full bg-[#17C964] px-[14px] py-2 text-sm font-medium text-white transition hover:bg-[#12A150] disabled:cursor-not-allowed disabled:opacity-60 lg:flex-none`}
                  >
                    <CheckIcon />
                    {applicationActionLoading === "accept" ? (isEn ? "Saving..." : "En cours...") : isEn ? "Accept" : "Accepter"}
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={onReject}
                  disabled={actionsDisabled}
                  className={`${urbanist.className} inline-flex h-9 min-h-9 flex-1 items-center justify-center gap-2 rounded-full bg-[#FEE7EF] px-[14px] py-2 text-sm font-medium text-[#F31260] transition hover:bg-[#FDD5E5] disabled:cursor-not-allowed disabled:opacity-60 lg:flex-none`}
                >
                  <RejectIcon />
                  {applicationActionLoading === "reject" ? (isEn ? "Saving..." : "En cours...") : isEn ? "Reject" : "Refuser"}
                </button>
              </div>
            ) : null}
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:pb-6">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[275px_1fr] lg:items-start">
            <div className="space-y-4">
              <section className="rounded-2xl border border-[#F1F5F9] p-4">
                <h3 className={`${urbanist.className} mb-3 text-sm font-bold leading-[21px] text-[#1E293B]`}>Soft Skills IA</h3>
                <div className="space-y-2.5">
                  {candidate.matchedSkills.map((s) => {
                    const tone = s.label.includes("Créativité")
                      ? "#7C3AED"
                      : s.label.includes("Travail")
                        ? "#F99207"
                        : s.label.includes("émotionnelle")
                          ? "#EC4899"
                          : s.label.includes("problèmes")
                            ? "#0891B2"
                            : s.label.includes("Adaptabilité")
                              ? "#047857"
                              : "#2399D4";
                    return (
                      <div key={s.label}>
                        <div className="mb-1 flex items-center justify-between">
                          <span className={`${urbanist.className} text-[10px] font-medium leading-[15px] text-[#0F172A]`}>{s.label}</span>
                          <span className={`${urbanist.className} text-[10px] font-bold leading-[15px]`} style={{ color: tone }}>{s.score}%</span>
                        </div>
                        <div className="h-1 rounded-[16777200px] bg-[#E2E8F0]">
                          <div className="h-1 rounded-[16777200px]" style={{ width: `${s.score}%`, background: tone }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
              <section className="rounded-2xl border border-[#F1F5F9] p-4">
                <h3 className={`${urbanist.className} mb-3 text-sm font-bold leading-[21px] text-[#1E293B]`}>Compétences techniques</h3>
                <div className="max-h-[220px] overflow-y-auto pr-1">
                  <div className="flex flex-wrap gap-2">
                    {(candidate.technicalSkills ?? []).map((skill) => (
                      <span key={skill} className={`${urbanist.className} rounded-[888px] border border-[#CBD5E1] bg-[#F1F5F9] px-2 py-1 text-[10px] font-medium leading-[15px] text-[#18181B]`}>{skill}</span>
                    ))}
                  </div>
                </div>
              </section>
              <section className="rounded-2xl border border-[#F1F5F9] p-4">
                <h3 className={`${urbanist.className} mb-3 text-sm font-bold leading-[21px] text-[#1E293B]`}>Langues</h3>
                <div className="space-y-3">
                  {(candidate.languages ?? []).map((lang) => {
                    const tone = lang.name === "Anglais" ? "#7C3AED" : lang.name === "Espagnol" ? "#047857" : "#2399D4";
                    return (
                      <div key={lang.name}>
                        <div className={`${urbanist.className} mb-1 flex items-center justify-between text-[10px] leading-[15px]`}>
                          <span className="font-medium text-[#0F172A]">{lang.name}</span>
                          <span className="font-normal text-[#64748B]">{lang.level}</span>
                        </div>
                        <div className="h-1 rounded-[16777200px] bg-[#E2E8F0]">
                          <div className="h-1 rounded-[16777200px]" style={{ width: `${lang.score}%`, background: tone }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
              {(candidate.interests ?? []).length > 0 ? (
              <section className="rounded-2xl border border-[#F1F5F9] p-4">
                <h3 className={`${urbanist.className} mb-3 text-sm font-bold leading-[21px] text-[#1E293B]`}>
                  {isEn ? "Interests" : "Centres d'intérêt"}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {(candidate.interests ?? []).map((interest, i) => (
                    <span
                      key={interest}
                      className={`${urbanist.className} rounded-full px-2.5 py-1 text-xs font-medium ${interestPillClass[i % interestPillClass.length]}`}
                    >
                      {interest}
                    </span>
                  ))}
                </div>
              </section>
              ) : null}
            </div>
            <div className="space-y-4">
              <section className="rounded-2xl border border-[#F1F5F9] px-5 py-5">
                <div className="flex items-center gap-3">
                  <span className="inline-flex size-8 items-center justify-center rounded-lg bg-[#FFF7ED]">
                    <AboutIcon />
                  </span>
                  <h3 className={`${urbanist.className} text-sm font-bold leading-[21px] text-[#1E293B]`}>À propos</h3>
                </div>
                {candidate.about?.trim() ? (
                  <p className={`${urbanist.className} mt-2 text-sm font-normal leading-[23.8px] text-[#71717A]`}>
                    {candidate.about}
                  </p>
                ) : (
                  <p className={`${urbanist.className} mt-2 text-sm font-normal leading-[23.8px] text-[#94A3B8]`}>
                    {isEn ? "No bio provided yet." : "Aucune présentation renseignée."}
                  </p>
                )}
              </section>
              <section className="rounded-2xl border border-[#F1F5F9] p-6">
                <div className="flex items-center gap-3">
                  <span className="inline-flex size-8 items-center justify-center rounded-lg bg-[#E0F2FE]">
                    <ExperienceIcon />
                  </span>
                  <h3 className={`${urbanist.className} text-sm font-bold leading-[21px] text-[#1E293B]`}>Expérience professionnelle</h3>
                </div>
                <div className="mt-4 space-y-3">
                  {(candidate.experiences ?? []).map((exp) => (
                    <div key={`${exp.title}-${exp.period}`} className="rounded-2xl bg-[#F8FAFC] p-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className={`${urbanist.className} text-sm font-bold leading-5 text-[#1E293B]`}>{exp.title}</p>
                          <p className={`${urbanist.className} mt-0.5 flex items-center gap-1 text-xs leading-[18px]`}>
                            <span className="font-semibold text-[#14415F]">{exp.company}</span>
                            {exp.city ? <><TinyDot /><span className="font-normal text-[#64748B]">{exp.city}</span></> : null}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className={`${urbanist.className} inline-flex rounded-[888px] bg-[#E5F3FF] px-2 py-0.5 text-[10px] font-semibold leading-[15px] text-[#14415F]`}>{exp.period}</span>
                          <p className={`${urbanist.className} mt-1 text-[10px] font-normal leading-[15px] text-[#64748B]`}>{exp.duration ?? ""}</p>
                        </div>
                      </div>
                      <p className={`${urbanist.className} mt-2 text-xs font-medium leading-[134%] text-[#71717A]`}>{exp.summary}</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {(exp.tags ?? []).map((tag) => (
                          <span key={tag} className={`${urbanist.className} rounded-[888px] border border-[#CBD5E1] bg-[#F1F5F9] px-[9px] py-[3px] text-[10px] font-medium leading-[15px] text-[#18181B]`}>{tag}</span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
              {(candidate.education ?? []).length > 0 ? (
              <section className="w-full rounded-2xl border border-[#F1F5F9] p-5">
                <div className="flex items-center gap-3">
                  <span className="inline-flex size-8 items-center justify-center rounded-lg bg-[#F3E8FF]">
                    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden>
                      <path d="M13.3875 6.82623C13.4994 6.77687 13.5943 6.69577 13.6606 6.59298C13.7268 6.49019 13.7615 6.37022 13.7602 6.24794C13.7589 6.12566 13.7218 6.00643 13.6535 5.90503C13.5851 5.80363 13.4885 5.72451 13.3756 5.67748L8.01875 3.23748C7.85589 3.1632 7.67899 3.12476 7.5 3.12476C7.321 3.12476 7.1441 3.1632 6.98125 3.23748L1.625 5.67498C1.51373 5.72371 1.41907 5.80381 1.3526 5.90549C1.28613 6.00716 1.25073 6.12601 1.25073 6.24748C1.25073 6.36895 1.28613 6.48779 1.3526 6.58947C1.41907 6.69114 1.51373 6.77125 1.625 6.81998L6.98125 9.26248C7.1441 9.33676 7.321 9.3752 7.5 9.3752C7.67899 9.3752 7.85589 9.33676 8.01875 9.26248L13.3875 6.82623Z" stroke="#7C3AED" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M13.75 6.25V10" stroke="#7C3AED" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M3.75 7.8125V10C3.75 10.4973 4.14509 10.9742 4.84835 11.3258C5.55161 11.6775 6.50544 11.875 7.5 11.875C8.49456 11.875 9.44839 11.6775 10.1517 11.3258C10.8549 10.9742 11.25 10.4973 11.25 10V7.8125" stroke="#7C3AED" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  <h3 className={`${urbanist.className} text-sm font-bold leading-[21px] text-[#1E293B]`}>Formation</h3>
                </div>
                <div className="mt-4 space-y-3">
                  {(candidate.education ?? []).map((ed) => (
                    <div key={`${ed.title}-${ed.period}`} className="rounded-2xl bg-[#F8FAFC] p-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className={`${urbanist.className} text-sm font-bold leading-5 text-[#1E293B]`}>{ed.title}</p>
                          <p className={`${urbanist.className} mt-1 flex items-center gap-1 text-xs leading-[18px]`}>
                            <span className="font-semibold text-[#14415F]">{ed.school}</span>
                            {ed.city ? (
                              <>
                                <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden>
                                  <path d="M8.33341 4.16665C8.33341 6.24706 6.0255 8.41373 5.2505 9.0829C5.1783 9.13719 5.09041 9.16654 5.00008 9.16654C4.90975 9.16654 4.82186 9.13719 4.74966 9.0829C3.97466 8.41373 1.66675 6.24706 1.66675 4.16665C1.66675 3.28259 2.01794 2.43474 2.64306 1.80962C3.26818 1.1845 4.11603 0.833313 5.00008 0.833313C5.88414 0.833313 6.73198 1.1845 7.3571 1.80962C7.98223 2.43474 8.33341 3.28259 8.33341 4.16665Z" stroke="#64748B" strokeWidth="0.833333" strokeLinecap="round" strokeLinejoin="round" />
                                  <path d="M5 5.41669C5.69036 5.41669 6.25 4.85704 6.25 4.16669C6.25 3.47633 5.69036 2.91669 5 2.91669C4.30964 2.91669 3.75 3.47633 3.75 4.16669C3.75 4.85704 4.30964 5.41669 5 5.41669Z" stroke="#64748B" strokeWidth="0.833333" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                                <span className="font-normal text-[#64748B]">{ed.city}</span>
                              </>
                            ) : null}
                          </p>
                        </div>
                        <span className={`${urbanist.className} inline-flex rounded-[888px] bg-[#F1F5F9] px-2 py-[2px] text-[10px] font-semibold leading-[15px] text-[#14415F]`}>{ed.period}</span>
                      </div>
                      <p className={`${urbanist.className} mt-2 text-xs font-medium leading-[134%] text-[#71717A]`}>{ed.summary}</p>
                    </div>
                  ))}
                </div>
              </section>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
