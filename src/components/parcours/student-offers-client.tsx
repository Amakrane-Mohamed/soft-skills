"use client";

import { useEffect, useMemo, useState } from "react";
import { Urbanist } from "next/font/google";
import type { StudentOffer } from "@/lib/student-offers-types";
import { MatchScoreRing } from "@/components/parcours/match-score-ring";
import {
  StudentOfferApplyModal,
  StudentOfferDetailModal,
  StudentOfferSkillIcon,
} from "@/components/parcours/student-offer-modals";

const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
});

function TopMatchIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden>
      <path
        d="M4.14043 6.45836C4.10323 6.31416 4.02807 6.18256 3.92277 6.07726C3.81747 5.97196 3.68588 5.8968 3.54168 5.85961L0.985432 5.20044C0.94182 5.18806 0.903436 5.16179 0.876104 5.12562C0.848772 5.08945 0.833984 5.04536 0.833984 5.00002C0.833984 4.95469 0.848772 4.91059 0.876104 4.87442C0.903436 4.83825 0.94182 4.81198 0.985432 4.79961L3.54168 4.14002C3.68583 4.10286 3.81739 4.02776 3.92268 3.92254C4.02798 3.81732 4.10317 3.68581 4.14043 3.54169L4.7996 0.985439C4.81185 0.941655 4.83809 0.903081 4.87432 0.875603C4.91054 0.848126 4.95476 0.833252 5.00022 0.833252C5.04569 0.833252 5.08991 0.848126 5.12613 0.875603C5.16236 0.903081 5.1886 0.941655 5.20085 0.985439L5.8596 3.54169C5.8968 3.68589 5.97196 3.81748 6.07726 3.92278C6.18256 4.02808 6.31415 4.10324 6.45835 4.14044L9.0146 4.79919C9.05856 4.81131 9.09732 4.83753 9.12495 4.8738C9.15258 4.91008 9.16754 4.95442 9.16754 5.00002C9.16754 5.04562 9.15258 5.08996 9.12495 5.12624C9.09732 5.16252 9.05856 5.18873 9.0146 5.20086L6.45835 5.85961C6.31415 5.8968 6.18256 5.97196 6.07726 6.07726C5.97196 6.18256 5.8968 6.31416 5.8596 6.45836L5.20043 9.01461C5.18818 9.05839 5.16194 9.09696 5.12572 9.12444C5.08949 9.15192 5.04527 9.16679 4.99981 9.16679C4.95434 9.16679 4.91012 9.15192 4.8739 9.12444C4.83768 9.09696 4.81144 9.05839 4.79918 9.01461L4.14043 6.45836Z"
        stroke="#7C3AED"
        strokeWidth="0.833333"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function AnalysisIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M8.00021 3.33329C8.001 3.06664 7.94846 2.80253 7.84568 2.55649C7.7429 2.31044 7.59195 2.08744 7.40173 1.90058C7.2115 1.71373 6.98583 1.5668 6.73798 1.46844C6.49014 1.37008 6.22513 1.32227 5.95854 1.32783C5.69195 1.33338 5.42917 1.39219 5.18564 1.5008C4.94211 1.6094 4.72276 1.7656 4.54048 1.96022C4.3582 2.15484 4.21668 2.38394 4.12425 2.63405C4.03181 2.88417 3.99032 3.15024 4.00221 3.41662C3.61035 3.51738 3.24655 3.70599 2.93837 3.96816C2.63019 4.23034 2.38571 4.5592 2.22344 4.92985C2.06118 5.3005 1.98539 5.70322 2.0018 6.10749C2.01822 6.51177 2.12643 6.90702 2.31821 7.26329C1.981 7.53724 1.71583 7.88944 1.54577 8.28924C1.37571 8.68905 1.30592 9.12435 1.34245 9.55728C1.37899 9.99021 1.52076 10.4077 1.75542 10.7733C1.99008 11.1389 2.31052 11.4417 2.68888 11.6553C2.64216 12.0168 2.67004 12.384 2.7708 12.7343C2.87157 13.0846 3.04308 13.4105 3.27474 13.6919C3.50639 13.9733 3.79329 14.2043 4.11769 14.3705C4.4421 14.5367 4.79713 14.6346 5.16086 14.6582C5.5246 14.6818 5.88931 14.6306 6.23247 14.5077C6.57563 14.3848 6.88997 14.1929 7.15605 13.9438C7.42214 13.6947 7.63433 13.3937 7.77952 13.0593C7.92471 12.725 7.99982 12.3644 8.00021 12V3.33329Z"
        stroke="#7C3AED"
        strokeWidth="1.33333"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 8.66667C9.4403 8.46977 8.95155 8.11133 8.59555 7.63667C8.23956 7.16201 8.0323 6.59245 8 6C7.9677 6.59245 7.76045 7.16201 7.40445 7.63667C7.04845 8.11133 6.5597 8.46977 6 8.66667"
        stroke="#7C3AED"
        strokeWidth="1.33333"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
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

function LocationPinSmall() {
  return (
    <svg width="12" height="12" viewBox="0 0 10 10" fill="none" aria-hidden className="shrink-0 text-[#64748B]">
      <path
        d="M8.33341 4.16659C8.33341 6.247 6.0255 8.41367 5.2505 9.08284C5.1783 9.13712 5.09041 9.16648 5.00008 9.16648C4.90975 9.16648 4.82186 9.13712 4.74966 9.08284C3.97466 8.41367 1.66675 6.247 1.66675 4.16659C1.66675 3.28253 2.01794 2.43468 2.64306 1.80956C3.26818 1.18444 4.11603 0.833252 5.00008 0.833252C5.88414 0.833252 6.73198 1.18444 7.3571 1.80956C7.98223 2.43468 8.33341 3.28253 8.33341 4.16659Z"
        stroke="currentColor"
        strokeWidth="0.833333"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5 5.41675C5.69036 5.41675 6.25 4.8571 6.25 4.16675C6.25 3.47639 5.69036 2.91675 5 2.91675C4.30964 2.91675 3.75 3.47639 3.75 4.16675C3.75 4.8571 4.30964 5.41675 5 5.41675Z"
        stroke="currentColor"
        strokeWidth="0.833333"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ArrowRightIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M3 8h10m0 0-3-3m3 3-3 3"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BookmarkIcon({ filled }: { filled?: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden className="shrink-0 text-[#334155]">
      <path
        d="M4 2.5h8A1.5 1.5 0 0 1 13.5 4v9.5L8 11.25 2.5 13.5V4A1.5 1.5 0 0 1 4 2.5Z"
        fill={filled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export type { StudentOffer } from "@/lib/student-offers-types";

export function StudentOffersClient({
  locale,
  validationStatus = "pending_validation",
}: {
  locale: string;
  validationStatus?: "pending_validation" | "validated" | "rejected";
}) {
  const [query, setQuery] = useState("");
  const [filterActive, setFilterActive] = useState(false);
  const [listTab, setListTab] = useState<"all" | "saved">("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [offers, setOffers] = useState<StudentOffer[]>([]);
  const [savedIds, setSavedIds] = useState<Set<string>>(() => new Set());
  const [appliedIds, setAppliedIds] = useState<Set<string>>(() => new Set());
  const [detailOfferId, setDetailOfferId] = useState<string | null>(null);
  const [applyOfferId, setApplyOfferId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const isEn = locale === "en";

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const detailFromQuery =
        typeof window !== "undefined"
          ? new URLSearchParams(window.location.search).get("detail")?.trim() ?? ""
          : "";
      const [offersRes, appsRes] = await Promise.all([fetch("/api/student/offers"), fetch("/api/student/applications")]);
      if (appsRes.ok) {
        const apps = (await appsRes.json()) as { applications?: Array<{ offerId?: string }> };
        const ids = new Set<string>();
        for (const a of apps.applications ?? []) {
          if (typeof a.offerId === "string" && a.offerId.length > 0) ids.add(a.offerId);
        }
        setAppliedIds(ids);
      }
      if (!offersRes.ok) {
        setOffers([]);
        setLoading(false);
        return;
      }
      const data = (await offersRes.json()) as { offers?: StudentOffer[] };
      const next = Array.isArray(data.offers) ? data.offers : [];
      setOffers(next);
      if (detailFromQuery.length > 0) {
        if (next.some((o) => o.id === detailFromQuery)) {
          setDetailOfferId(detailFromQuery);
        }
        if (typeof window !== "undefined") {
          window.history.replaceState({}, "", window.location.pathname);
        }
      }
      setLoading(false);
    };
    void load();
  }, []);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    let rows = offers.filter((o) => {
      const hay = `${o.jobTitle} ${o.displayTitle} ${o.companyName} ${o.location}`.toLowerCase();
      const byQuery = q.length === 0 || hay.includes(q);
      const byFilter =
        !filterActive ||
        o.contractLabel.toLowerCase().includes("cdi") ||
        o.location.toLowerCase().includes("paris");
      return byQuery && byFilter;
    });
    if (listTab === "saved") {
      rows = rows.filter((o) => savedIds.has(o.id));
    }
    return rows;
  }, [offers, query, filterActive, listTab, savedIds]);

  const effectiveExpandedId = useMemo(() => {
    if (list.length === 0) return null;
    if (expandedId && list.some((o) => o.id === expandedId)) return expandedId;
    return list[0]?.id ?? null;
  }, [list, expandedId]);

  const toggleSaved = (id: string) => {
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const detailOffer = detailOfferId ? offers.find((o) => o.id === detailOfferId) ?? null : null;
  const applyOffer = applyOfferId ? offers.find((o) => o.id === applyOfferId) ?? null : null;

  const modalOpen = Boolean(detailOfferId || applyOfferId);

  useEffect(() => {
    if (!modalOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [modalOpen]);

  useEffect(() => {
    if (!modalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (applyOfferId) {
        setApplyOfferId(null);
        return;
      }
      setDetailOfferId(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [modalOpen, applyOfferId]);

  return (
    <section className="flex min-h-0 flex-1 flex-col">
      <h1 className={`${urbanist.className} text-2xl font-bold leading-[134%] text-[#14415F]`}>
        {isEn ? "Jobs" : "Offres"}
      </h1>
      <div className="mt-6 flex w-full flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
          <div className="relative h-11 w-full max-w-full sm:min-w-[200px] sm:max-w-[280px]">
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
            onClick={() => setFilterActive((v) => !v)}
            className={`${urbanist.className} inline-flex h-9 min-h-9 max-h-9 shrink-0 items-center gap-2 rounded-[999px] border border-[#DEDEE0] bg-white px-[14px] text-sm font-medium leading-5 ${filterActive ? "text-[#14415F]" : "text-[#18181B]"}`}
          >
            <FilterIcon />
            {isEn ? "Filter" : "Filtrer"}
          </button>
        </div>
        <div
          className={`${urbanist.className} inline-flex shrink-0 rounded-full border border-[#DEDEE0] bg-[#F4F4F5] p-0.5`}
          role="tablist"
        >
          <button
            type="button"
            role="tab"
            aria-selected={listTab === "all"}
            onClick={() => setListTab("all")}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              listTab === "all" ? "bg-white text-[#14415F] shadow-sm" : "text-[#64748B]"
            }`}
          >
            {isEn ? "Jobs" : "Offres"}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={listTab === "saved"}
            onClick={() => setListTab("saved")}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              listTab === "saved" ? "bg-white text-[#14415F] shadow-sm" : "text-[#64748B]"
            }`}
          >
            {isEn ? "Saved" : "Sauvegardées"}
          </button>
        </div>
      </div>

      <div className="mt-3 flex flex-col gap-4">
        {loading ? (
          <p className={`${urbanist.className} text-sm text-[#64748B]`}>
            {isEn ? "Loading offers…" : "Chargement des offres…"}
          </p>
        ) : list.length === 0 ? (
          <p className={`${urbanist.className} text-sm text-[#64748B]`}>
            {listTab === "saved" && savedIds.size === 0
              ? isEn
                ? "No saved jobs yet. Use Save on an offer to find it here."
                : "Aucune offre sauvegardée. Utilisez Sauvegarder sur une offre pour la retrouver ici."
              : offers.length === 0
                ? validationStatus !== "validated"
                  ? isEn
                    ? "Your profile is under review. Matching offers will appear once PopSkills validates your account."
                    : "Votre profil est en cours de validation. Les offres matchées apparaîtront après validation PopSkills."
                  : isEn
                    ? "No offers available yet. Check back soon or update your preferences."
                    : "Aucune offre à afficher pour le moment. Revenez plus tard ou mettez à jour vos préférences."
                : isEn
                  ? "No results match your search."
                  : "Aucun résultat pour votre recherche."}
          </p>
        ) : null}
        {!loading &&
          list.map((o) => {
            const expanded = effectiveExpandedId === o.id;
            return (
              <article
                key={o.id}
                className="w-full overflow-hidden rounded-[16px] border border-[#EEF2FF] bg-white opacity-100"
              >
                <div className="flex h-20 w-full shrink-0 items-center gap-2 px-[20px]">
                  <button
                    type="button"
                    onClick={() => {
                      if (expanded) setDetailOfferId(o.id);
                      else setExpandedId(o.id);
                    }}
                    className="flex h-full min-h-0 min-w-0 flex-1 items-center gap-4 text-left"
                  >
                    <img
                      src={o.companyLogoUrl}
                      alt=""
                      className="size-12 shrink-0 rounded-full border border-[#EEF2FF] object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className={`${urbanist.className} truncate text-base font-bold leading-6 text-[#111827]`}>
                          {o.jobTitle}
                        </p>
                        {o.topMatch ? (
                          <span
                            className={`${urbanist.className} inline-flex items-center gap-1 rounded-xl bg-[linear-gradient(135deg,#F3E8FF_0%,#EDE9FE_100%)] px-2 py-0.5 text-[10px] font-bold leading-[15px] text-[#7C3AED]`}
                          >
                            <TopMatchIcon />
                            Top match
                          </span>
                        ) : null}
                      </div>
                      <div
                        className={`${urbanist.className} mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#64748B]`}
                      >
                        <span className="font-semibold text-[#111827]">{o.companyName}</span>
                        <span className="inline-flex items-center gap-1">
                          <LocationPinSmall />
                          <span>{o.location}</span>
                        </span>
                        <span
                          className={`${urbanist.className} inline-flex items-center rounded-lg bg-[#F1F5F9] px-1.5 py-0.5 text-[11px] font-medium text-[#334155]`}
                        >
                          {o.contractLabel}
                        </span>
                        <span className="font-medium text-[#0F172A]">{o.salaryRange}</span>
                      </div>
                    </div>
                    <MatchScoreRing score={o.matchScore} size={42} progressColor="#0E7AB8" />
                  </button>
                  <button
                    type="button"
                    aria-expanded={expanded}
                    aria-label={
                      expanded
                        ? isEn
                          ? "Collapse offer"
                          : "Réduire l'offre"
                        : isEn
                          ? "Expand offer"
                          : "Développer l'offre"
                    }
                    onClick={() => setExpandedId((prev) => (prev === o.id ? null : o.id))}
                    className="flex size-9 shrink-0 items-center justify-center rounded-full text-[#64748B] transition hover:bg-[#F8FAFC]"
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 18 18"
                      fill="none"
                      aria-hidden
                      className={expanded ? "rotate-180" : ""}
                    >
                      <path
                        d="M13.5 6.75L9 11.25L4.5 6.75"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                </div>
                {expanded ? (
                  <div className="border-t border-[#EEF2FF] px-[20px] pb-6 pt-4">
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_minmax(168px,200px)] lg:items-start lg:gap-x-6">
                      <div>
                        <div className="w-full max-w-[837px] rounded-lg bg-[linear-gradient(135deg,#F3E8FF_0%,#EDE9FE_100%)] px-3 py-3">
                          <div className="inline-flex items-center gap-1">
                            <AnalysisIcon />
                            <span
                              className={`${urbanist.className} text-[10px] font-bold uppercase leading-[15px] tracking-[0.5px] text-[#7C3AED]`}
                            >
                              {isEn ? "Why this role fits you" : "Pourquoi cette offre vous correspond"}
                            </span>
                          </div>
                          <p className={`${urbanist.className} mt-1 text-xs font-normal leading-[19.2px] text-[#6D28D9]`}>
                            {o.aiAnalysis}
                          </p>
                        </div>
                        <div className="mt-6 space-y-3">
                          <p className={`${urbanist.className} text-xs font-bold leading-[18px] text-[#0F172A]`}>
                            {isEn ? "Matched skills" : "Compétences matchées"}
                          </p>
                          {o.matchedSkills.map((s) => (
                            <div key={s.label} className="flex items-center gap-2">
                              <StudentOfferSkillIcon kind={s.kind} />
                              <span
                                className={`${urbanist.className} w-[120px] shrink-0 text-xs font-medium leading-[134%] text-[#334155] sm:w-[140px]`}
                              >
                                {s.label}
                              </span>
                              <div className="h-1 min-w-0 flex-1 rounded-full bg-[#E2E8F0]">
                                <div className="h-1 rounded-full bg-[#0A7C64]" style={{ width: `${s.score}%` }} />
                              </div>
                              <span
                                className={`${urbanist.className} w-8 shrink-0 text-right text-[10px] font-bold leading-[15px] text-[#0A7C64]`}
                              >
                                {s.score}%
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <aside className="flex flex-col items-stretch gap-3 lg:mx-auto lg:w-full lg:max-w-[200px] lg:self-start">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setApplyOfferId(o.id);
                          }}
                          disabled={appliedIds.has(o.id)}
                          className={`${urbanist.className} inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-[#14415F] text-sm font-medium text-white disabled:cursor-not-allowed disabled:bg-[#94A3B8]`}
                        >
                          {appliedIds.has(o.id)
                            ? isEn
                              ? "Applied"
                              : "Déjà postulé"
                            : isEn
                              ? "Apply"
                              : "Postuler"}
                          {!appliedIds.has(o.id) ? <ArrowRightIcon /> : null}
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleSaved(o.id);
                          }}
                          aria-pressed={savedIds.has(o.id)}
                          className={`${urbanist.className} inline-flex h-10 w-full items-center justify-center gap-2 rounded-full border border-[#E2E8F0] bg-white text-sm font-medium text-[#334155]`}
                        >
                          <BookmarkIcon filled={savedIds.has(o.id)} />
                          {isEn ? "Save" : "Sauvegarder"}
                        </button>
                      </aside>
                    </div>
                  </div>
                ) : null}
              </article>
            );
          })}
      </div>

      {detailOffer ? (
        <StudentOfferDetailModal
          offer={detailOffer}
          locale={locale}
          isEn={isEn}
          saved={savedIds.has(detailOffer.id)}
          applied={appliedIds.has(detailOffer.id)}
          onClose={() => setDetailOfferId(null)}
          onToggleSave={() => toggleSaved(detailOffer.id)}
          onOpenApply={() => setApplyOfferId(detailOffer.id)}
        />
      ) : null}

      {applyOffer ? (
        <StudentOfferApplyModal
          offer={applyOffer}
          isEn={isEn}
          onClose={() => setApplyOfferId(null)}
          onApplied={() => {
            setAppliedIds((prev) => new Set(prev).add(applyOffer.id));
          }}
        />
      ) : null}
    </section>
  );
}
