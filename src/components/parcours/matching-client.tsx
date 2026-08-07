"use client";

import { useEffect, useMemo, useState } from "react";
import { Urbanist } from "next/font/google";
import { MatchScoreRing } from "@/components/parcours/match-score-ring";
import {
  MatchingCandidateProfileModal,
  type MatchingCandidate,
} from "@/components/parcours/matching-candidate-profile-modal";

const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
});

function safeImageSrc(value: string | null | undefined, fallback?: string): string | undefined {
  const v = typeof value === "string" ? value.trim() : "";
  if (v.length > 0) return v;
  if (fallback) return fallback;
  return undefined;
}

function TopMatchIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden>
      <path d="M4.14043 6.45836C4.10323 6.31416 4.02807 6.18256 3.92277 6.07726C3.81747 5.97196 3.68588 5.8968 3.54168 5.85961L0.985432 5.20044C0.94182 5.18806 0.903436 5.16179 0.876104 5.12562C0.848772 5.08945 0.833984 5.04536 0.833984 5.00002C0.833984 4.95469 0.848772 4.91059 0.876104 4.87442C0.903436 4.83825 0.94182 4.81198 0.985432 4.79961L3.54168 4.14002C3.68583 4.10286 3.81739 4.02776 3.92268 3.92254C4.02798 3.81732 4.10317 3.68581 4.14043 3.54169L4.7996 0.985439C4.81185 0.941655 4.83809 0.903081 4.87432 0.875603C4.91054 0.848126 4.95476 0.833252 5.00022 0.833252C5.04569 0.833252 5.08991 0.848126 5.12613 0.875603C5.16236 0.903081 5.1886 0.941655 5.20085 0.985439L5.8596 3.54169C5.8968 3.68589 5.97196 3.81748 6.07726 3.92278C6.18256 4.02808 6.31415 4.10324 6.45835 4.14044L9.0146 4.79919C9.05856 4.81131 9.09732 4.83753 9.12495 4.8738C9.15258 4.91008 9.16754 4.95442 9.16754 5.00002C9.16754 5.04562 9.15258 5.08996 9.12495 5.12624C9.09732 5.16252 9.05856 5.18873 9.0146 5.20086L6.45835 5.85961C6.31415 5.8968 6.18256 5.97196 6.07726 6.07726C5.97196 6.18256 5.8968 6.31416 5.8596 6.45836L5.20043 9.01461C5.18818 9.05839 5.16194 9.09696 5.12572 9.12444C5.08949 9.15192 5.04527 9.16679 4.99981 9.16679C4.95434 9.16679 4.91012 9.15192 4.8739 9.12444C4.83768 9.09696 4.81144 9.05839 4.79918 9.01461L4.14043 6.45836Z" stroke="#7C3AED" strokeWidth="0.833333" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function AnalysisIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path d="M8.00021 3.33329C8.001 3.06664 7.94846 2.80253 7.84568 2.55649C7.7429 2.31044 7.59195 2.08744 7.40173 1.90058C7.2115 1.71373 6.98583 1.5668 6.73798 1.46844C6.49014 1.37008 6.22513 1.32227 5.95854 1.32783C5.69195 1.33338 5.42917 1.39219 5.18564 1.5008C4.94211 1.6094 4.72276 1.7656 4.54048 1.96022C4.3582 2.15484 4.21668 2.38394 4.12425 2.63405C4.03181 2.88417 3.99032 3.15024 4.00221 3.41662C3.61035 3.51738 3.24655 3.70599 2.93837 3.96816C2.63019 4.23034 2.38571 4.5592 2.22344 4.92985C2.06118 5.3005 1.98539 5.70322 2.0018 6.10749C2.01822 6.51177 2.12643 6.90702 2.31821 7.26329C1.981 7.53724 1.71583 7.88944 1.54577 8.28924C1.37571 8.68905 1.30592 9.12435 1.34245 9.55728C1.37899 9.99021 1.52076 10.4077 1.75542 10.7733C1.99008 11.1389 2.31052 11.4417 2.68888 11.6553C2.64216 12.0168 2.67004 12.384 2.7708 12.7343C2.87157 13.0846 3.04308 13.4105 3.27474 13.6919C3.50639 13.9733 3.79329 14.2043 4.11769 14.3705C4.4421 14.5367 4.79713 14.6346 5.16086 14.6582C5.5246 14.6818 5.88931 14.6306 6.23247 14.5077C6.57563 14.3848 6.88997 14.1929 7.15605 13.9438C7.42214 13.6947 7.63433 13.3937 7.77952 13.0593C7.92471 12.725 7.99982 12.3644 8.00021 12V3.33329Z" stroke="#7C3AED" strokeWidth="1.33333" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M10 8.66667C9.4403 8.46977 8.95155 8.11133 8.59555 7.63667C8.23956 7.16201 8.0323 6.59245 8 6C7.9677 6.59245 7.76045 7.16201 7.40445 7.63667C7.04845 8.11133 6.5597 8.46977 6 8.66667" stroke="#7C3AED" strokeWidth="1.33333" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function EyeIcon() {
  return (
    <svg width="16" height="12" viewBox="0 0 16 12" fill="none" aria-hidden>
      <path d="M1.74513 6.51336L1.51621 5.99829L1.74498 5.48356C2.52481 3.72895 4.01916 2.39264 5.84967 1.81298C7.16747 1.39567 8.582 1.39567 9.89979 1.81298C11.7303 2.39264 13.2247 3.72895 14.0045 5.48356L14.2333 5.99829L14.0043 6.51336C13.2246 8.26781 11.7304 9.60402 9.90012 10.1837C8.58213 10.6012 7.16734 10.6012 5.84934 10.1837C4.01904 9.60402 2.52488 8.26781 1.74513 6.51336Z" fill="#FCFCFC"/>
    </svg>
  );
}

function ContactIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path d="M7.29058 13.9036L5.25 10.75L2.09637 8.70942C1.41276 8.26708 1 7.50836 1 6.69413C1 5.67845 1.63925 4.77271 2.59623 4.43245L11.8688 1.13553C12.1211 1.04584 12.3868 1 12.6546 1C13.9499 1 15 2.05009 15 3.34544C15 3.61317 14.9542 3.87892 14.8645 4.13118L13.4511 3.62867C13.4835 3.53774 13.5 3.44195 13.5 3.34544C13.5 2.87852 13.1215 2.5 12.6546 2.5C12.5581 2.5 12.4623 2.51652 12.3713 2.54885L3.09875 5.84577C2.73978 5.9734 2.5 6.31315 2.5 6.69413C2.5 6.99955 2.65483 7.28414 2.91125 7.45006L5.69077 9.24857L8.96967 5.96967C9.26256 5.67678 9.73744 5.67678 10.0303 5.96967C10.3232 6.26256 10.3232 6.73744 10.0303 7.03033L6.75143 10.3092L8.54994 13.0888C8.71586 13.3452 9.00045 13.5 9.30587 13.5C9.68685 13.5 10.0266 13.2602 10.1542 12.9013L13.4511 3.62867L14.8645 4.13118L11.5675 13.4038C11.2273 14.3608 10.3215 15 9.30587 15C8.49164 15 7.73292 14.5872 7.29058 13.9036Z" fill="#18181B"/>
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M11.5 7C11.5 9.48528 9.48528 11.5 7 11.5C4.51472 11.5 2.5 9.48528 2.5 7C2.5 4.51472 4.51472 2.5 7 2.5C9.48528 2.5 11.5 4.51472 11.5 7ZM10.6792 11.7399C9.66322 12.5297 8.38653 13 7 13C3.68629 13 1 10.3137 1 7C1 3.68629 3.68629 1 7 1C10.3137 1 13 3.68629 13 7C13 8.38653 12.5297 9.66322 11.7399 10.6792L14.5303 13.4697C14.8232 13.7626 14.8232 14.2374 14.5303 14.5303C14.2374 14.8232 13.7626 14.8232 13.4697 14.5303L10.6792 11.7399Z"
        fill="#71717A"
      />
    </svg>
  );
}

function FilterIcon() {
  return (
    <svg width="12" height="15" viewBox="0 0 12 15" fill="none" aria-hidden>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10.5 3C10.5 3.17425 10.4288 3.51289 9.61522 3.88752C8.79884 4.26346 7.53779 4.5 6 4.5C4.46221 4.5 3.20116 4.26346 2.38478 3.88752C1.57123 3.51289 1.5 3.17425 1.5 3C1.5 2.82575 1.57123 2.48711 2.38478 2.11248C3.20116 1.73654 4.46221 1.5 6 1.5C7.53779 1.5 8.79884 1.73654 9.61522 2.11248C10.4288 2.48711 10.5 2.82575 10.5 3ZM9.05226 5.66064C8.15803 5.88688 7.1145 6 6 6C4.8855 6 3.84197 5.88688 2.94774 5.66064L4.92787 8.56483C5.13774 8.87265 5.25 9.23657 5.25 9.60913V12.9791C5.30971 12.9909 5.3912 13 5.5 13C5.92245 13 6.24896 12.8593 6.44974 12.6836C6.63491 12.5216 6.75 12.3034 6.75 12V9.60913C6.75 9.23656 6.86226 8.87265 7.07213 8.56483L9.05226 5.66064ZM6 0C9.31371 0 12 1 12 3C12 3.65152 11.8037 4.28792 11.4367 4.82623L8.31148 9.40984C8.27142 9.46858 8.25 9.53803 8.25 9.60913V12C8.25 13.5 7 14.5 5.5 14.5C4 14.5 3.75 13.5 3.75 13.5V9.60913C3.75 9.53803 3.72858 9.46858 3.68852 9.40984L0.563337 4.82623C0.196312 4.28792 0 3.65152 0 3C0 1 2.68629 0 6 0Z"
        fill="#18181B"
      />
    </svg>
  );
}

function contactCandidate(candidate: MatchingCandidate, isEn: boolean) {
  const email = candidate.email?.trim();
  const phone = candidate.phone?.trim().replace(/\s+/g, "");

  if (email) {
    const subject = encodeURIComponent(`PopSkills – ${candidate.offerTitle}`);
    const greeting = isEn ? "Hello" : "Bonjour";
    const body = encodeURIComponent(
      isEn
        ? `${greeting} ${candidate.fullName},\n\nI saw your profile on PopSkills regarding the "${candidate.offerTitle}" offer.\n\n`
        : `${greeting} ${candidate.fullName},\n\nJ'ai consulté votre profil sur PopSkills au sujet de l'offre « ${candidate.offerTitle} ».\n\n`,
    );
    window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
    return;
  }

  if (phone) {
    window.location.href = `tel:${phone}`;
    return;
  }

  window.alert(
    isEn
      ? "No contact details available for this candidate."
      : "Aucune coordonnée de contact disponible pour ce candidat.",
  );
}

export function MatchingClient({ locale }: { locale: string }) {
  const [query, setQuery] = useState("");
  const [immediateOnly, setImmediateOnly] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [candidates, setCandidates] = useState<MatchingCandidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [profileCandidate, setProfileCandidate] = useState<MatchingCandidate | null>(null);
  const isEn = locale === "en";

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setErrorMessage(null);
      try {
        const res = await fetch("/api/enterprise/matching");
        const data = (await res.json().catch(() => ({}))) as { candidates?: MatchingCandidate[]; error?: string };
        if (!res.ok) {
          setCandidates([]);
          setErrorMessage(
            data.error ||
              (isEn
                ? "Unable to load matching candidates."
                : "Impossible de charger les candidats matchés."),
          );
          return;
        }
        setCandidates(Array.isArray(data.candidates) ? data.candidates : []);
        if (Array.isArray(data.candidates) && data.candidates.length > 0) {
          setExpandedId(data.candidates[0].id);
        } else {
          setExpandedId(null);
        }
      } catch {
        setCandidates([]);
        setErrorMessage(isEn ? "Unable to load matching candidates." : "Impossible de charger les candidats matchés.");
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [isEn]);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return candidates.filter((c) => {
      const byQuery = q.length === 0 || c.fullName.toLowerCase().includes(q) || c.role.toLowerCase().includes(q);
      const byAvailability = !immediateOnly || c.availability.toLowerCase().includes("imm");
      return byQuery && byAvailability;
    });
  }, [candidates, query, immediateOnly]);

  return (
    <>
    <section className="flex min-h-0 flex-1 flex-col">
      <h1 className={`${urbanist.className} text-2xl font-bold leading-[134%] text-[#14415F]`}>Matching</h1>
      <div className="mt-6 flex h-11 w-full items-center justify-between gap-3">
        <div className="relative h-11 w-[280px]">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2">
            <SearchIcon />
          </span>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isEn ? "Search..." : "Rechercher..."}
            className={`${urbanist.className} h-11 w-full rounded-xl border border-[#DEDEE0] bg-white pl-9 pr-3 text-sm font-normal leading-5 text-[#18181B] placeholder:text-[#71717A] focus:outline-none`}
          />
        </div>
        <button
          type="button"
          onClick={() => setImmediateOnly((v) => !v)}
          className={`${urbanist.className} inline-flex h-9 min-h-9 max-h-9 items-center gap-2 rounded-[999px] border border-[#DEDEE0] bg-white px-[14px] text-sm font-medium leading-5 ${immediateOnly ? "text-[#14415F]" : "text-[#18181B]"}`}
        >
          <FilterIcon />
          {isEn ? "Filter" : "Filtrer"}
        </button>
      </div>

      <div className="mt-3 space-y-2">
        {loading ? (
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
            <p className={`${urbanist.className} text-sm text-[#64748B]`}>
              {isEn ? "Loading matching candidates..." : "Chargement des candidats matchés..."}
            </p>
          </div>
        ) : null}

        {!loading && errorMessage ? (
          <div className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-6">
            <p className={`${urbanist.className} text-sm font-medium text-[#991B1B]`}>
              {isEn ? "Matching is unavailable:" : "Le matching est indisponible :"} {errorMessage}
            </p>
          </div>
        ) : null}

        {!loading && !errorMessage && list.length === 0 ? (
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
            <p className={`${urbanist.className} text-sm font-medium text-[#334155]`}>
              {isEn
                ? "No matched candidates yet."
                : "Aucun candidat matché pour le moment."}
            </p>
            <p className={`${urbanist.className} mt-2 text-xs text-[#64748B]`}>
              {isEn
                ? "Publish at least one offer and make sure student onboarding profiles exist."
                : "Publiez au moins une offre et vérifiez qu'il existe des profils étudiants onboarding."}
            </p>
          </div>
        ) : null}

        {!loading && !errorMessage
          ? list.map((c) => {
          const expanded = expandedId === c.id;
          return (
            <article key={c.id} className="w-full rounded-2xl border border-[#EEF2FF] bg-white">
              <button
                type="button"
                onClick={() => setExpandedId((prev) => (prev === c.id ? null : c.id))}
                className="flex min-h-20 w-full flex-wrap items-center gap-3 px-4 py-3 sm:h-20 sm:flex-nowrap sm:gap-4 sm:px-5"
              >
                <img
                  src={safeImageSrc(
                    c.avatarUrl,
                    `https://api.dicebear.com/9.x/personas/svg?seed=${encodeURIComponent(c.id)}`,
                  )}
                  alt={c.fullName}
                  className="size-12 rounded-lg object-cover"
                />
                <div className="min-w-0 flex-1 text-left">
                  <div className="flex items-center gap-2">
                    <p className={`${urbanist.className} truncate text-base font-bold leading-6 text-[#111827]`}>{c.fullName}</p>
                    {c.topMatch ? (
                      <span className={`${urbanist.className} inline-flex items-center gap-1 rounded-xl bg-[linear-gradient(135deg,#F3E8FF_0%,#EDE9FE_100%)] px-2 py-0.5 text-[10px] font-bold leading-[15px] text-[#7C3AED]`}>
                        <TopMatchIcon />
                        Top match
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-0.5 flex items-center gap-2 text-xs">
                    <span className={`${urbanist.className} font-medium leading-[134%] text-[#111827]`}>{c.role}</span>
                    {c.certified ? (
                      <span className={`${urbanist.className} inline-flex items-center rounded-xl bg-[#17C96426] px-1.5 py-0.5 text-xs font-medium leading-[134%] text-[#17C964]`}>Certifié</span>
                    ) : null}
                    <span className={`${urbanist.className} inline-flex items-center rounded-xl px-1.5 py-0.5 text-xs font-medium leading-[134%] text-[#DC952A]`}>{c.availability}</span>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <MatchScoreRing score={c.matchScore} size={42} progressColor="#0E7AB8" />
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden className={expanded ? "rotate-180" : ""}>
                    <path d="M13.5 6.75L9 11.25L4.5 6.75" stroke="#64748B" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </button>
              {expanded ? (
                <div className="border-t border-[#EEF2FF] px-5 py-4">
                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_200px]">
                    <div>
                      <div className="h-auto min-h-[66px] w-full max-w-[837px] rounded-lg bg-[linear-gradient(135deg,#F3E8FF_0%,#EDE9FE_100%)] px-3 py-2">
                        <div className="inline-flex items-center gap-1">
                          <AnalysisIcon />
                          <span className={`${urbanist.className} text-[10px] font-bold uppercase leading-[15px] tracking-[0.6px] text-[#7C3AED]`}>
                            {c.matchExplanations?.length
                              ? isEn
                                ? "Why this match?"
                                : "Pourquoi ce match ?"
                              : isEn
                                ? "AI analysis"
                                : "Analyse IA"}
                          </span>
                        </div>
                        {c.matchExplanations?.length ? (
                          <ul className={`${urbanist.className} mt-1 list-disc space-y-1 pl-4 text-xs font-normal leading-[19.2px] text-[#6D28D9]`}>
                            {c.matchExplanations.slice(0, 3).map((item) => (
                              <li key={item.key}>{isEn ? item.textEn : item.textFr}</li>
                            ))}
                          </ul>
                        ) : (
                          <p className={`${urbanist.className} mt-1 text-xs font-normal leading-[19.2px] text-[#6D28D9]`}>{c.aiAnalysis}</p>
                        )}
                      </div>
                      <div className="mt-3 space-y-2">
                        <p className={`${urbanist.className} text-xs font-bold leading-[18px] text-[#0F172A]`}>Compétences matchées</p>
                        {c.matchedSkills.map((s) => (
                          <div key={s.label} className="flex items-center gap-3">
                            <span className={`${urbanist.className} w-[90px] shrink-0 truncate text-xs font-medium leading-[134%] text-[#334155] sm:w-[140px]`}>{s.label}</span>
                            <div className="h-1 flex-1 rounded-[16777200px] bg-[#E2E8F0]">
                              <div className="h-1 rounded-[16777200px] bg-[#0A7C64]" style={{ width: `${s.score}%` }} />
                            </div>
                            <span className="w-8 text-right text-[10px] font-bold leading-[15px] text-[#0A7C64]">{s.score}%</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <aside className="space-y-2 rounded-xl bg-[#F8FAFC] p-3">
                      <p className={`${urbanist.className} text-xs font-normal leading-[134%] text-[#64748B]`}>Expérience<br /><span className="text-xs font-semibold leading-4 text-[#0F172A]">{c.experience}</span></p>
                      <p className={`${urbanist.className} text-xs font-normal leading-[134%] text-[#64748B]`}>Disponibilité<br /><span className="text-xs font-semibold leading-4 text-[#0F172A]">{c.availability}</span></p>
                      <p className={`${urbanist.className} text-xs font-normal leading-[134%] text-[#64748B]`}>Offre liée<br /><span className="text-xs font-semibold leading-4 text-[#0F172A]">{c.offerTitle}</span></p>
                      <button type="button" onClick={() => setProfileCandidate(c)} className="mt-2 inline-flex h-9 w-full items-center justify-center gap-2 rounded-full bg-[#14415F] text-sm font-medium text-white"><EyeIcon />Voir le profil</button>
                      <button
                        type="button"
                        onClick={() => contactCandidate(c, isEn)}
                        className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-full border border-[#E2E8F0] text-sm font-medium text-[#334155] transition hover:bg-[#F8FAFC]"
                      >
                        <ContactIcon />
                        {isEn ? "Contact" : "Contacter"}
                      </button>
                    </aside>
                  </div>
                </div>
              ) : null}
            </article>
          );
        })
          : null}
      </div>
    </section>
    {profileCandidate ? (
      <MatchingCandidateProfileModal
        candidate={profileCandidate}
        onClose={() => setProfileCandidate(null)}
        isEn={isEn}
      />
    ) : null}
    </>
  );
}
