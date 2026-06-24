"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Urbanist } from "next/font/google";
import { MatchScoreRing } from "@/components/parcours/match-score-ring";
import { SOCIAL_LINK_TILE_CLASS, SocialPlatformIcon } from "@/components/parcours/social-platform-icon";
import { StudentOfferApplyModal, StudentOfferDetailModal } from "@/components/parcours/student-offer-modals";
import { companyInitialsLogoUrl } from "@/lib/company-branding";
import { sectorLabel, sizeLabel } from "@/lib/enterprise/sectors";
import type { CompanyProfileExtended } from "@/lib/onboarding/company-profile-extended";
import type { CompanyProfilePayload } from "@/lib/onboarding/company-types";
import type { SocialLink } from "@/lib/onboarding/company-profile-extended";
import type { StudentOffer } from "@/lib/student-offers-types";

const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

type ProfileTab = "entreprise" | "jobs";

type Payload = {
  profile: CompanyProfilePayload;
  extended: CompanyProfileExtended;
  offers: StudentOffer[];
};

type Props = { locale: string; id: string };

const JOB_CTA_FR = ["Postuler", "Appliquer", "Découvrir", "En savoir plus"] as const;
const JOB_CTA_EN = ["Apply", "Apply", "Discover", "Learn more"] as const;

function BriefcaseIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M10.6667 14.6667V3.33333C10.6667 2.97971 10.5262 2.64057 10.2761 2.39052C10.0261 2.14048 9.68696 2 9.33333 2H6.66667C6.31305 2 5.97391 2.14048 5.72386 2.39052C5.47381 2.64057 5.33333 2.97971 5.33333 3.33333V14.6667"
        stroke="#64748B"
        strokeWidth="1.33"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13.3333 4H2.66667C2.31305 4 1.97391 4.14048 1.72386 4.39052C1.47381 4.64057 1.33333 4.97971 1.33333 5.33333V12.6667C1.33333 13.0203 1.47381 13.3594 1.72386 13.6095C1.97391 13.8595 2.31305 14 2.66667 14H13.3333C13.6869 14 14.0261 13.8595 14.2761 13.6095C14.5262 13.3594 14.6667 13.0203 14.6667 12.6667V5.33333C14.6667 4.97971 14.5262 4.64057 14.2761 4.39052C14.0261 4.14048 13.6869 4 13.3333 4Z"
        stroke="#64748B"
        strokeWidth="1.33"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M13.3333 6.66667C13.3333 9.99533 9.64067 13.4613 8.40067 14.532C8.2848 14.6195 8.14427 14.6662 8 14.6662C7.85573 14.6662 7.7152 14.6195 7.59933 14.532C6.35933 13.4613 2.66667 9.99533 2.66667 6.66667C2.66667 5.25188 3.22857 3.89562 4.22876 2.89543C5.22896 1.89524 6.58522 1.33333 8 1.33333C9.41478 1.33333 10.771 1.89524 11.7712 2.89543C12.7714 3.89562 13.3333 5.25188 13.3333 6.66667Z"
        stroke="#64748B"
        strokeWidth="1.33"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8 8.66667C8.73638 8.66667 9.33333 8.06971 9.33333 7.33333C9.33333 6.59695 8.73638 6 8 6C7.26362 6 6.66667 6.59695 6.66667 7.33333C6.66667 8.06971 7.26362 8.66667 8 8.66667Z"
        stroke="#64748B"
        strokeWidth="1.33"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function UsersIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M11.3333 14V12.6667C11.3333 11.9594 11.0524 11.2811 10.5523 10.781C10.0522 10.281 9.37391 10 8.66667 10H3.33333C2.62609 10 1.94781 10.281 1.44772 10.781C0.947619 11.2811 0.666667 11.9594 0.666667 12.6667V14"
        stroke="#64748B"
        strokeWidth="1.33"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6 7.33333C7.47276 7.33333 8.66667 6.13943 8.66667 4.66667C8.66667 3.19391 7.47276 2 6 2C4.52724 2 3.33333 3.19391 3.33333 4.66667C3.33333 6.13943 4.52724 7.33333 6 7.33333Z"
        stroke="#64748B"
        strokeWidth="1.33"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.3333 14V12.6667C15.3328 12.0763 15.1362 11.5026 14.7748 11.0353C14.4134 10.568 13.9087 10.2339 13.3333 10.0867"
        stroke="#64748B"
        strokeWidth="1.33"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.6667 2.08667C11.2438 2.23285 11.7503 2.56724 12.1128 3.03555C12.4753 3.50386 12.6721 4.07924 12.6721 4.67133C12.6721 5.26343 12.4753 5.83881 12.1128 6.30712C11.7503 6.77543 11.2438 7.10982 10.6667 7.256"
        stroke="#64748B"
        strokeWidth="1.33"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function GlobeCultureIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden>
      <path
        d="M21 11C21 16.5228 16.5228 21 11 21M21 11C21 5.47715 16.5228 1 11 1M21 11H1M11 21C5.47715 21 1 16.5228 1 11M11 21C13.5013 18.2616 14.9228 14.708 15 11C14.9228 7.29203 13.5013 3.73835 11 1M11 21C8.49872 18.2616 7.07725 14.708 7 11C7.07725 7.29203 8.49872 3.73835 11 1M1 11C1 5.47715 5.47715 1 11 1"
        stroke="#2399D4"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BookmarkIcon({ filled }: { filled?: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 16 16" fill="none" aria-hidden className="text-[#334155]">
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

function ConsulterArrowIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M1.25 8C1.25 7.58579 1.58579 7.25 2 7.25L12.1893 7.25L9.46967 4.53033C9.17678 4.23744 9.17678 3.76256 9.46967 3.46967C9.76256 3.17678 10.2374 3.17678 10.5303 3.46967L14.5303 7.46967C14.8232 7.76256 14.8232 8.23744 14.5303 8.53033L10.5303 12.5303C10.2374 12.8232 9.76256 12.8232 9.46967 12.5303C9.17678 12.2374 9.17678 11.7626 9.46967 11.4697L12.1893 8.75L2 8.75C1.58579 8.75 1.25 8.41421 1.25 8Z"
        fill="currentColor"
      />
    </svg>
  );
}

function jobMetaLine(offer: StudentOffer) {
  return `${offer.companyName} · ${offer.location} · ${offer.contractLabel}`;
}

function jobCta(index: number, applied: boolean, isEn: boolean) {
  if (applied) {
    return { label: isEn ? "Applied" : "Déjà postulé", variant: "outline" as const, action: "none" as const };
  }
  const label = isEn ? JOB_CTA_EN[index % JOB_CTA_EN.length]! : JOB_CTA_FR[index % JOB_CTA_FR.length]!;
  const primary = index % 4 === 0;
  return {
    label,
    variant: primary ? ("primary" as const) : ("outline" as const),
    action: primary ? ("apply" as const) : ("detail" as const),
  };
}

function JobsSection({
  offers,
  companyLogoUrl,
  isEn,
  locale,
  savedIds,
  appliedIds,
  onToggleSave,
  onApply,
  onDetail,
  jobsRef,
}: {
  offers: StudentOffer[];
  companyLogoUrl: string;
  isEn: boolean;
  locale: string;
  savedIds: Set<string>;
  appliedIds: Set<string>;
  onToggleSave: (id: string) => void;
  onApply: (id: string) => void;
  onDetail: (id: string) => void;
  jobsRef?: React.RefObject<HTMLElement | null>;
}) {
  return (
    <section ref={jobsRef} className="rounded-[24px] bg-[#1E293B] p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className={`${urbanist.className} text-lg font-bold leading-[160%] text-white`}>
          {isEn ? "Open positions" : "Postes à pourvoir"}
        </h2>
        <Link
          href={`/${locale}/parcours/etudiant/offres`}
          className={`${urbanist.className} inline-flex h-9 items-center justify-center gap-2 rounded-full bg-white px-4 text-sm font-medium text-[#0F172A] transition hover:bg-slate-50`}
        >
          {isEn ? "Browse" : "Consulter"}
          <ConsulterArrowIcon />
        </Link>
      </div>
      {offers.length === 0 ? (
        <p className={`${urbanist.className} mt-6 text-sm font-medium text-white/70`}>
          {isEn ? "No open positions right now." : "Aucun poste ouvert pour le moment."}
        </p>
      ) : (
        <div className="mt-6 flex gap-4 overflow-x-auto pb-1">
          {offers.map((offer, index) => {
            const cta = jobCta(index, appliedIds.has(offer.id), isEn);
            return (
              <article
                key={offer.id}
                className="flex w-[min(100%,300px)] shrink-0 flex-col gap-3 rounded-2xl bg-white p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={offer.companyLogoUrl || companyLogoUrl}
                    alt=""
                    className="size-10 shrink-0 rounded-full border border-[#EEF2FF] object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => onToggleSave(offer.id)}
                    aria-pressed={savedIds.has(offer.id)}
                    aria-label={isEn ? "Save offer" : "Sauvegarder l'offre"}
                    className="flex size-9 shrink-0 items-center justify-center rounded-full text-[#64748B] transition hover:bg-[#F8FAFC]"
                  >
                    <BookmarkIcon filled={savedIds.has(offer.id)} />
                  </button>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className={`${urbanist.className} line-clamp-2 text-base font-bold leading-[160%] text-[#0F172A]`}>
                      {offer.jobTitle}
                    </h3>
                    <p className={`${urbanist.className} mt-1 text-sm font-medium leading-[160%] text-[#64748B]`}>
                      {jobMetaLine(offer)}
                    </p>
                  </div>
                  <MatchScoreRing score={offer.matchScore} size={42} progressColor="#0E7AB8" textClassName="text-xs" />
                </div>
                <button
                  type="button"
                  disabled={cta.action === "none"}
                  onClick={() => {
                    if (cta.action === "apply") onApply(offer.id);
                    else if (cta.action === "detail") onDetail(offer.id);
                  }}
                  className={`${urbanist.className} mt-auto inline-flex h-10 w-full items-center justify-center rounded-full text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-60 ${
                    cta.variant === "primary"
                      ? "bg-[#18181B] text-white hover:bg-[#27272A]"
                      : "border border-[#DEDEE0] bg-white text-[#18181B] hover:bg-[#F8FAFC]"
                  }`}
                >
                  {cta.label}
                </button>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export function StudentEnterpriseDetailClient({ locale, id }: Props) {
  const [data, setData] = useState<Payload | null | undefined>(undefined);
  const [tab, setTab] = useState<ProfileTab>("entreprise");
  const [aboutExpanded, setAboutExpanded] = useState(false);
  const [benefitsExpanded, setBenefitsExpanded] = useState(false);
  const [selectedMediaIndex, setSelectedMediaIndex] = useState(0);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const [savedIds, setSavedIds] = useState<Set<string>>(() => new Set());
  const [appliedIds, setAppliedIds] = useState<Set<string>>(() => new Set());
  const [detailOfferId, setDetailOfferId] = useState<string | null>(null);
  const [applyOfferId, setApplyOfferId] = useState<string | null>(null);
  const jobsRef = useRef<HTMLElement>(null);
  const mainVideoRef = useRef<HTMLVideoElement>(null);
  const isEn = locale === "en";

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const [detailRes, appsRes] = await Promise.all([
        fetch(`/api/student/enterprises/${encodeURIComponent(id)}`, { cache: "no-store" }),
        fetch("/api/student/applications"),
      ]);
      if (!detailRes.ok) {
        if (!cancelled) setData(null);
        return;
      }
      const json = (await detailRes.json()) as Payload;
      if (appsRes.ok) {
        const apps = (await appsRes.json()) as { applications?: Array<{ offerId?: string }> };
        const ids = new Set<string>();
        for (const a of apps.applications ?? []) {
          if (typeof a.offerId === "string" && a.offerId.length > 0) ids.add(a.offerId);
        }
        if (!cancelled) setAppliedIds(ids);
      }
      if (!cancelled) setData(json);
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const profile = data?.profile;
  const extended = data?.extended;
  const offers = data?.offers ?? [];

  const companyName = profile?.companyName.trim() || (isEn ? "Company" : "Entreprise");
  const logoUrl = profile?.logoUrl.trim() || companyInitialsLogoUrl(companyName);
  const industryLabel = profile?.industry.trim()
    ? sectorLabel(isEn ? "en" : "fr", profile.industry)
    : "—";
  const locationLabel = profile?.city.trim() || "—";
  const sizeLabelText = profile?.size.trim() ? sizeLabel(isEn ? "en" : "fr", profile.size) : "—";
  const aboutText =
    profile?.hiringDescription.trim() ||
    (isEn ? "This company hires through PopSkills." : "Cette entreprise recrute via PopSkills.");
  const aboutShort = aboutText.length > 280 ? `${aboutText.slice(0, 280).trim()}…` : aboutText;

  const socialLinks = useMemo(() => {
    if (!extended || !profile) return [] as SocialLink[];
    const items = [...extended.socialLinks];
    const website = profile.website.trim();
    if (website && !items.some((s) => s.url.includes(website.replace(/^https?:\/\//, "")))) {
      items.push({ id: "website", platform: "web", url: website.startsWith("http") ? website : `https://${website}` });
    }
    return items;
  }, [extended, profile]);

  const mediaItems = extended?.mediaItems ?? [];
  const safeMediaIndex = Math.min(selectedMediaIndex, Math.max(0, mediaItems.length - 1));
  const selectedMedia = mediaItems[safeMediaIndex];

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

  const switchTab = (next: ProfileTab) => {
    setTab(next);
    if (next === "jobs") {
      requestAnimationFrame(() => jobsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    }
  };

  const toggleSaved = (offerId: string) => {
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (next.has(offerId)) next.delete(offerId);
      else next.add(offerId);
      return next;
    });
  };

  const playMainVideo = () => {
    const video = mainVideoRef.current;
    if (!video) return;
    void video.play();
    setVideoPlaying(true);
  };

  if (data === undefined) {
    return <p className={`${urbanist.className} text-sm text-[#64748B]`}>{isEn ? "Loading…" : "Chargement…"}</p>;
  }

  if (data === null || !profile || !extended) {
    return <p className={`${urbanist.className} text-sm text-[#64748B]`}>{isEn ? "Company not found." : "Entreprise introuvable."}</p>;
  }

  const jobsBlock = (
    <JobsSection
      offers={offers}
      companyLogoUrl={logoUrl}
      isEn={isEn}
      locale={locale}
      savedIds={savedIds}
      appliedIds={appliedIds}
      onToggleSave={toggleSaved}
      onApply={setApplyOfferId}
      onDetail={setDetailOfferId}
      jobsRef={jobsRef}
    />
  );

  return (
    <div className={`${urbanist.className} flex min-h-0 flex-1 flex-col gap-6 pb-8`}>
      <section className="rounded-[24px] bg-white px-8 pb-6 pt-8">
        <div className="flex min-w-0 flex-1 items-start gap-4">
          <div className="relative shrink-0">
            {!logoError ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={logoUrl}
                alt={companyName}
                className="size-[90px] rounded-full border-[3px] border-[#E2E8F0] bg-white object-cover shadow-sm"
                onError={() => setLogoError(true)}
              />
            ) : (
              <div
                className="flex size-[90px] items-center justify-center rounded-full border-[3px] border-white bg-gradient-to-br from-[#14415E] to-[#1A6FA3] text-2xl font-bold text-white"
                aria-hidden
              >
                {companyName.slice(0, 1).toUpperCase()}
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-[30px] font-bold leading-[160%] text-[#0F172A]">{companyName}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium leading-[160%] text-[#64748B]">
              <span className="inline-flex items-center gap-2">
                <BriefcaseIcon />
                {industryLabel}
              </span>
              <span className="inline-flex items-center gap-2">
                <PinIcon />
                {locationLabel}
              </span>
              <span className="inline-flex items-center gap-2">
                <UsersIcon />
                {sizeLabelText}
              </span>
            </div>
          </div>
        </div>
        <div className="mt-5 inline-flex rounded-full bg-[#F1F5F9] p-1">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "entreprise"}
            onClick={() => switchTab("entreprise")}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              tab === "entreprise" ? "bg-white text-[#0F172A] shadow-sm" : "text-[#64748B]"
            }`}
          >
            {isEn ? "Company" : "Entreprise"}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "jobs"}
            onClick={() => switchTab("jobs")}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              tab === "jobs" ? "bg-white text-[#0F172A] shadow-sm" : "text-[#64748B]"
            }`}
          >
            Jobs
          </button>
        </div>
      </section>

      {tab === "jobs" ? (
        jobsBlock
      ) : (
        <>
          <section className="rounded-[24px] bg-white p-6">
            <h2 className="text-lg font-bold leading-[160%] text-[#0F172A]">{isEn ? "About" : "À propos"}</h2>
            <p className={`mt-4 text-base font-medium leading-[160%] text-[#334155] ${aboutExpanded ? "" : "line-clamp-4"}`}>
              {aboutExpanded ? aboutText : aboutShort}
            </p>
            {aboutText.length > 280 ? (
              <button
                type="button"
                className="mt-2 text-sm font-medium text-[#157AB4]"
                onClick={() => setAboutExpanded((v) => !v)}
              >
                {aboutExpanded ? (isEn ? "Show less" : "Voir moins") : isEn ? "Learn more" : "En savoir plus"}
              </button>
            ) : null}
            {socialLinks.length > 0 ? (
              <div className="mt-5 flex flex-wrap gap-3">
                {socialLinks.map((item) => (
                  <a
                    key={item.id}
                    href={item.url.startsWith("http") ? item.url : `https://${item.url}`}
                    target="_blank"
                    rel="noreferrer"
                    className={SOCIAL_LINK_TILE_CLASS}
                  >
                    <SocialPlatformIcon platform={item.platform} />
                  </a>
                ))}
              </div>
            ) : null}
          </section>

          {mediaItems.length > 0 ? (
            <section className="rounded-[24px] bg-white p-6">
              <h2 className="text-lg font-bold leading-[160%] text-[#0F172A]">{isEn ? "Gallery" : "Galerie"}</h2>
              <div className="mt-6 flex gap-3">
                <div className="flex w-[100px] shrink-0 flex-col gap-3">
                  {mediaItems.slice(0, 5).map((item, i) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSelectedMediaIndex(i);
                        setVideoPlaying(false);
                      }}
                      className={`relative size-[100px] shrink-0 overflow-hidden rounded-xl ${safeMediaIndex === i ? "ring-2 ring-[#14415E]" : ""}`}
                    >
                      {item.type === "video" ? (
                        <video src={item.url} muted playsInline preload="metadata" className="size-full object-cover" />
                      ) : (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={item.url} alt="" className="size-full object-cover" />
                      )}
                      {item.type === "video" ? (
                        <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/20">
                          <span className="flex size-8 items-center justify-center rounded-full bg-black/50 text-xs text-white">▶</span>
                        </span>
                      ) : null}
                    </button>
                  ))}
                </div>
                <div className="relative h-[min(548px,60vw)] min-h-[240px] min-w-0 flex-1 overflow-hidden rounded-xl bg-[#0f172a]/5">
                  {selectedMedia?.type === "video" ? (
                    <>
                      <video
                        ref={mainVideoRef}
                        src={selectedMedia.url}
                        controls={videoPlaying}
                        playsInline
                        preload="metadata"
                        className="size-full object-cover"
                        onPause={() => setVideoPlaying(false)}
                        onEnded={() => setVideoPlaying(false)}
                      />
                      {!videoPlaying ? (
                        <button
                          type="button"
                          onClick={playMainVideo}
                          className="absolute inset-0 flex items-center justify-center"
                          aria-label={isEn ? "Play video" : "Lire la vidéo"}
                        >
                          <span className="flex size-14 items-center justify-center rounded-full bg-[#14415E] text-white">▶</span>
                        </button>
                      ) : null}
                    </>
                  ) : selectedMedia ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={selectedMedia.url} alt="" className="size-full object-cover" />
                  ) : null}
                </div>
              </div>
            </section>
          ) : null}

          {extended.teamMembers.length > 0 ? (
            <section className="rounded-[24px] bg-white p-6">
              <h2 className="text-lg font-bold leading-[160%] text-[#0F172A]">{isEn ? "Team" : "Équipe"}</h2>
              <div className="mt-4 flex gap-4 overflow-x-auto pb-1">
                {extended.teamMembers.map((m) => (
                  <div
                    key={m.id}
                    className="relative h-[240px] w-[180px] shrink-0 overflow-hidden rounded-2xl bg-[#CBD5E1]"
                  >
                    {m.photoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={m.photoUrl} alt={m.name} className="absolute inset-0 size-full object-cover" />
                    ) : (
                      <div className="absolute inset-0 bg-gradient-to-br from-[#94A3B8] to-[#64748B]" aria-hidden />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-4">
                      <p className="text-base font-bold leading-tight text-white">{m.name}</p>
                      {m.role ? <p className="mt-1 text-sm font-normal leading-tight text-white/90">{m.role}</p> : null}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {extended.cultureCards.length > 0 ? (
            <section className="rounded-[24px] bg-white p-6">
              <h2 className="text-lg font-bold leading-[160%] text-[#0F172A]">
                {isEn ? "Our culture" : "Notre culture"}
              </h2>
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {extended.cultureCards.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-start gap-3 rounded-lg border border-[#E2E8F0] bg-white p-4"
                  >
                    <span className="inline-flex shrink-0 items-center justify-center">
                      <GlobeCultureIcon />
                    </span>
                    <div className="min-w-0">
                      <p className="text-base font-bold leading-[160%] text-[#0F172A]">{c.title}</p>
                      {c.body ? (
                        <p className="mt-1 line-clamp-3 text-sm font-medium leading-[160%] text-[#64748B]">{c.body}</p>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {extended.benefits.length > 0 ? (
            <section className="rounded-[24px] bg-white p-6">
              <h2 className="text-lg font-bold leading-[160%] text-[#0F172A]">
                {isEn ? "Employee benefits" : "Avantages sociaux"}
              </h2>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-base font-medium leading-[160%] text-[#334155]">
                {(benefitsExpanded ? extended.benefits : extended.benefits.slice(0, 4)).map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
              {extended.benefits.length > 4 ? (
                <button
                  type="button"
                  className="mt-2 text-sm font-medium text-[#157AB4]"
                  onClick={() => setBenefitsExpanded((v) => !v)}
                >
                  {benefitsExpanded ? (isEn ? "Show less" : "Voir moins") : isEn ? "More details" : "Plus de détails"}
                </button>
              ) : null}
            </section>
          ) : null}

          {jobsBlock}
        </>
      )}

      {detailOffer ? (
        <StudentOfferDetailModal
          offer={detailOffer}
          locale={locale}
          isEn={isEn}
          saved={savedIds.has(detailOffer.id)}
          applied={appliedIds.has(detailOffer.id)}
          onClose={() => setDetailOfferId(null)}
          onToggleSave={() => toggleSaved(detailOffer.id)}
          onOpenApply={() => {
            setDetailOfferId(null);
            setApplyOfferId(detailOffer.id);
          }}
        />
      ) : null}

      {applyOffer ? (
        <StudentOfferApplyModal
          offer={applyOffer}
          isEn={isEn}
          onClose={() => setApplyOfferId(null)}
          onApplied={() => {
            if (applyOffer) setAppliedIds((prev) => new Set(prev).add(applyOffer.id));
            setApplyOfferId(null);
          }}
        />
      ) : null}
    </div>
  );
}
