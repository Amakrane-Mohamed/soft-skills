"use client";

import { useEffect, useState } from "react";
import { Urbanist } from "next/font/google";
import type { StudentEnterpriseDetail, StudentEnterpriseJob } from "@/lib/student-enterprise-detail-types";

const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const cardShadow =
  "shadow-[0px_0px_0px_1px_rgba(203,213,225,0.45),0px_2px_8px_0px_rgba(20,65,94,0.04)]";

function safeImageSrc(value: string | null | undefined, fallback?: string): string | undefined {
  const v = typeof value === "string" ? value.trim() : "";
  if (v.length > 0) return v;
  return fallback;
}

function IconBriefcase20() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden className="shrink-0">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M3.3335 18.3337C1.95516 18.3337 0.833496 17.212 0.833496 15.8337V7.50033C0.833496 6.12199 1.95516 5.00033 3.3335 5.00033H5.8335V4.16699C5.8335 2.78866 6.95516 1.66699 8.3335 1.66699H11.6668C13.0452 1.66699 14.1668 2.78866 14.1668 4.16699V5.00033H16.6668C18.0452 5.00033 19.1668 6.12199 19.1668 7.50033V15.8337C19.1668 17.212 18.0452 18.3337 16.6668 18.3337H3.3335ZM12.5002 5.00033V4.16699C12.5002 3.70783 12.1268 3.33366 11.6668 3.33366H8.3335C7.87433 3.33366 7.50016 3.70783 7.50016 4.16699V5.00033H12.5002ZM7.50016 6.66699H12.5002V16.667H7.50016V6.66699ZM5.8335 6.66699H3.3335C2.87433 6.66699 2.50016 7.04116 2.50016 7.50033V15.8337C2.50016 16.2937 2.87433 16.667 3.3335 16.667H5.8335V6.66699ZM14.1668 6.66699V16.667H16.6668C17.1268 16.667 17.5002 16.2937 17.5002 15.8337V7.50033C17.5002 7.04116 17.1268 6.66699 16.6668 6.66699H14.1668Z"
        fill="currentColor"
      />
    </svg>
  );
}

function IconPin20() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden className="shrink-0">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M6.66667 8.33301C6.66667 10.1713 8.16167 11.6663 10 11.6663C11.8383 11.6663 13.3333 10.1713 13.3333 8.33301C13.3333 6.49467 11.8383 4.99967 10 4.99967C8.16167 4.99967 6.66667 6.49467 6.66667 8.33301ZM8.33333 8.33301C8.33333 7.41384 9.08083 6.66634 10 6.66634C10.9192 6.66634 11.6667 7.41384 11.6667 8.33301C11.6667 9.25217 10.9192 9.99967 10 9.99967C9.08083 9.99967 8.33333 9.25217 8.33333 8.33301Z"
        fill="currentColor"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M9.5 18.9997C9.64833 19.1113 9.82417 19.1663 10 19.1663C10.1758 19.1663 10.3517 19.1113 10.5 18.9997C10.7858 18.7855 17.5 13.688 17.5 8.33301C17.5 4.19801 14.1358 0.833008 10 0.833008C5.865 0.833008 2.5 4.19801 2.5 8.33301C2.5 13.688 9.21417 18.7855 9.5 18.9997ZM4.16667 8.33301C4.16667 5.11634 6.78333 2.49967 10 2.49967C13.2158 2.49967 15.8333 5.11634 15.8333 8.33301C15.8333 12.093 11.4967 16.0213 10 17.2655C8.50333 16.0213 4.16667 12.093 4.16667 8.33301Z"
        fill="currentColor"
      />
    </svg>
  );
}

function IconPeople20() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden className="shrink-0">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M3.33325 5.83366C3.33325 8.13116 5.20242 10.0003 7.49992 10.0003C9.79742 10.0003 11.6666 8.13116 11.6666 5.83366C11.6666 3.53616 9.79742 1.66699 7.49992 1.66699C5.20242 1.66699 3.33325 3.53616 3.33325 5.83366ZM4.99992 5.83366C4.99992 4.45533 6.12158 3.33366 7.49992 3.33366C8.87825 3.33366 9.99992 4.45533 9.99992 5.83366C9.99992 7.21199 8.87825 8.33366 7.49992 8.33366C6.12158 8.33366 4.99992 7.21199 4.99992 5.83366Z"
        fill="currentColor"
      />
      <path
        d="M12.4999 17.5003C12.4999 17.9612 12.8724 18.3337 13.3333 18.3337C13.7941 18.3337 14.1666 17.9612 14.1666 17.5003V15.8337C14.1666 13.5362 12.2974 11.667 9.99992 11.667H4.99992C2.70242 11.667 0.833252 13.5362 0.833252 15.8337V17.5003C0.833252 17.9612 1.20659 18.3337 1.66659 18.3337C2.12659 18.3337 2.49992 17.9612 2.49992 17.5003V15.8337C2.49992 14.4553 3.62158 13.3337 4.99992 13.3337H9.99992C11.3783 13.3337 12.4999 14.4553 12.4999 15.8337V17.5003Z"
        fill="currentColor"
      />
      <path
        d="M18.3333 18.3337C17.8724 18.3337 17.4999 17.9612 17.4999 17.5003V15.8337C17.4991 14.6953 16.7283 13.7003 15.6249 13.4153C15.1791 13.3003 14.9116 12.8453 15.0266 12.4003C15.1416 11.9545 15.5966 11.6837 16.0416 11.802C17.8808 12.277 19.1658 13.9353 19.1666 15.8328V17.5003C19.1666 17.9612 18.7941 18.3337 18.3333 18.3337Z"
        fill="currentColor"
      />
      <path
        d="M12.5257 9.27362C12.6216 9.65029 12.9616 9.90029 13.3324 9.90029C13.4007 9.90029 13.4707 9.89196 13.5399 9.87446C15.0149 9.49612 16.1657 8.34612 16.5432 6.87112C17.1124 4.64529 15.7657 2.37112 13.5399 1.80112C13.0957 1.68612 12.6399 1.95612 12.5257 2.40196C12.4124 2.84779 12.6807 3.30196 13.1266 3.41612C14.4616 3.75779 15.2699 5.12196 14.9282 6.45779C14.7024 7.34279 14.0116 8.03279 13.1266 8.25946C12.6807 8.37362 12.4116 8.82779 12.5257 9.27362Z"
        fill="currentColor"
      />
    </svg>
  );
}

function IconGlobe24() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden className="shrink-0">
      <path
        d="M22 12C22 17.5228 17.5228 22 12 22M22 12C22 6.47715 17.5228 2 12 2M22 12H2M12 22C6.47715 22 2 17.5228 2 12M12 22C14.5013 19.2616 15.9228 15.708 16 12C15.9228 8.29203 14.5013 4.73835 12 2M12 22C9.49872 19.2616 8.07725 15.708 8 12C8.07725 8.29203 9.49872 4.73835 12 2M2 12C2 6.47715 6.47715 2 12 2"
        stroke="#2399D4"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconConsulterArrow() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
      <path
        d="M8.21318 14.3326C8.355 14.4745 8.54118 14.5457 8.72737 14.5457C8.91355 14.5457 9.09973 14.4745 9.24155 14.3326L14.3206 9.25357C14.3774 9.19927 14.4255 9.13584 14.4624 9.06564C14.5739 8.85374 14.5735 8.59872 14.4612 8.38713C14.4244 8.31788 14.3769 8.25527 14.3207 8.20157L9.24155 3.12245C8.95718 2.83809 8.49755 2.83809 8.21318 3.12245C7.92882 3.40682 7.92882 3.86645 8.21318 4.15082L12.0626 8.00027H3.63645C3.235 8.00027 2.90918 8.32609 2.90918 8.72754C2.90918 9.129 3.235 9.45482 3.63645 9.45482H12.0626L8.21318 13.3043C7.92882 13.5886 7.92882 14.0483 8.21318 14.3326Z"
        fill="#475569"
      />
    </svg>
  );
}

function IconBookmarkJob() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
      <path
        d="M13.8183 15.9996C13.6939 15.9996 13.5688 15.9676 13.4575 15.9036L8.72736 13.2003L3.99718 15.9036C3.77172 16.0323 3.49536 16.0316 3.27136 15.9014C3.04736 15.7712 2.90918 15.5312 2.90918 15.2723V3.63592C2.90918 2.43301 3.88809 1.4541 5.091 1.4541H12.3637C13.5666 1.4541 14.5455 2.43301 14.5455 3.63592V15.2723C14.5455 15.5312 14.4081 15.7712 14.1834 15.9014C14.0706 15.9668 13.9448 15.9996 13.8183 15.9996ZM8.72736 11.6359C8.85172 11.6359 8.97609 11.6679 9.08809 11.7319L13.091 14.0185V3.63592C13.091 3.23519 12.7652 2.90865 12.3637 2.90865H5.091C4.69027 2.90865 4.36373 3.23519 4.36373 3.63592V14.0185L8.36663 11.7312C8.47863 11.6679 8.603 11.6359 8.72736 11.6359Z"
        fill="#475569"
      />
    </svg>
  );
}

function JobMatchRing({ score }: { score: number }) {
  const r = 11;
  const c = 2 * Math.PI * r;
  const dash = (score / 100) * c;
  const showArc = score > 0;
  return (
    <div className="relative size-8 shrink-0">
      <svg className="-rotate-90 size-8" viewBox="0 0 32 32" width={32} height={32} aria-hidden>
        <circle cx="16" cy="16" r={r} fill="none" stroke="#E2E8F0" strokeWidth="2.5" />
        {showArc ? (
          <circle
            cx="16"
            cy="16"
            r={r}
            fill="none"
            stroke="#0E7AB8"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray={`${dash} ${c}`}
          />
        ) : null}
      </svg>
      <span
        className={`${urbanist.className} pointer-events-none absolute inset-0 flex items-center justify-center text-[9px] font-bold leading-none text-[#0E7AB8]`}
      >
        {score}%
      </span>
    </div>
  );
}

function SocialLinkedIn() {
  return (
    <svg width={16} height={16} viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M14.2222 0H1.77778C0.795938 0 0 0.795938 0 1.77778V14.2222C0 15.2041 0.795938 16 1.77778 16H14.2222C15.2041 16 16 15.2041 16 14.2222V1.77778C16 0.795938 15.2041 0 14.2222 0Z"
        fill="#0A66C2"
      />
      <path
        d="M4.44444 6.88889H2.66667V13.3333H4.44444V6.88889ZM3.55556 5.77778C4.15556 5.77778 4.66667 5.26667 4.66667 4.66667C4.66667 4.06667 4.15556 3.55556 3.55556 3.55556C2.95556 3.55556 2.44444 4.06667 2.44444 4.66667C2.44444 5.26667 2.95556 5.77778 3.55556 5.77778ZM13.3333 9.42222C13.3333 7.51111 12.6222 6.88889 11.4222 6.88889C10.8889 6.88889 10.3111 7.15556 9.95556 7.64444V6.88889H8.17778V13.3333H9.95556V9.68889C9.95556 8.84444 10.3111 8.17778 11.1556 8.17778C12 8.17778 12.1778 8.84444 12.1778 9.68889V13.3333H13.9556L13.3333 9.42222Z"
        fill="white"
      />
    </svg>
  );
}

function SocialBehance() {
  return (
    <svg width={16} height={16} viewBox="0 0 16 16" fill="none" aria-hidden>
      <rect width="16" height="16" rx="3" fill="#1769FF" />
      <text x="8" y="11.5" textAnchor="middle" fill="white" fontSize="9" fontWeight="700" style={{ fontFamily: "system-ui, sans-serif" }}>
        B
      </text>
    </svg>
  );
}

function SocialInstagram() {
  return (
    <svg width={16} height={16} viewBox="0 0 16 16" fill="none" aria-hidden>
      <defs>
        <linearGradient id="enterpriseDetailIg" x1="0" y1="16" x2="16" y2="0" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F58529" />
          <stop offset="0.5" stopColor="#DD2A7B" />
          <stop offset="1" stopColor="#8134AF" />
        </linearGradient>
      </defs>
      <rect width="16" height="16" rx="4" fill="url(#enterpriseDetailIg)" />
      <rect x="3.5" y="3.5" width="9" height="9" rx="2.25" stroke="white" strokeWidth="1.1" fill="none" />
      <circle cx="11.35" cy="4.65" r="0.85" fill="white" />
      <circle cx="8" cy="8" r="2.15" stroke="white" strokeWidth="1" fill="none" />
    </svg>
  );
}

function SocialGlobeWeb() {
  return (
    <svg width={16} height={16} viewBox="0 0 16 16" fill="none" aria-hidden>
      <circle cx="8" cy="8" r="7.5" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1" />
      <path
        d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1zm0 13.2A6.2 6.2 0 0 1 3.1 4.6h2.1a9 9 0 0 0 .4 2.1H3.8a6.1 6.1 0 0 0-.5 2.1h2.6a10 10 0 0 0 1.1 3.4zm0-11.6A6.2 6.2 0 0 1 12.9 11h-2.1a9 9 0 0 0-.4-2.1h1.8a6.1 6.1 0 0 0 .5-2.1h-2.6a10 10 0 0 0-1.1-3.4z"
        fill="#18181B"
      />
    </svg>
  );
}

function JobCard({
  job,
  companyLogoUrl,
  companyName,
  isEn,
}: {
  job: StudentEnterpriseJob;
  companyLogoUrl: string;
  /** Enterprise display name — used for initials avatar fallback when logo is missing. */
  companyName: string;
  isEn: boolean;
}) {
  const title = isEn ? job.titleEn : job.titleFr;
  const meta = isEn ? job.metaEn : job.metaFr;
  const cta = isEn ? job.ctaEn : job.ctaFr;
  const variant = job.ctaVariant ?? "outline";
  const ctaClass =
    variant === "primary"
      ? "border border-[#E2E8F0] bg-[#18181B] text-white"
      : "border border-[#E2E8F0] bg-white text-[#18181B]";
  return (
    <article
      className={`${urbanist.className} flex h-[180px] w-[245px] shrink-0 flex-col gap-3 rounded-2xl border border-[#EEF2FF] bg-white p-3 opacity-100 shadow-sm`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex size-[56px] shrink-0 items-center justify-center overflow-hidden rounded-[9.33px] bg-[#F1F5F9]">
          <img
            src={safeImageSrc(
              companyLogoUrl,
              `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(companyName.trim() || title)}`,
            )}
            alt=""
            className="size-[39.67px] object-contain"
            width={40}
            height={40}
          />
        </div>
        <button
          type="button"
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-[#E2E8F0] bg-[#F1F5F9] p-[6.55px] shadow-[0px_0.73px_1.45px_rgba(15,23,42,0.06),inset_0_-1.45px_0_0_rgba(15,23,42,0.04),inset_0_0_0_0.73px_rgba(255,255,255,0.2)]"
          aria-label={isEn ? "Save job" : "Sauvegarder"}
        >
          <IconBookmarkJob />
        </button>
      </div>
      <div className="flex min-h-0 flex-1 items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-base font-semibold leading-[150%] text-[#0F172A]">{title}</p>
          <p className="mt-0.5 text-xs font-normal leading-[134%] text-[#64748B]">{meta}</p>
        </div>
        <JobMatchRing score={job.matchScore} />
      </div>
      <div className="mt-auto shrink-0 border-t border-[#DEDEE0] pt-3">
        <button
          type="button"
          className={`inline-flex h-9 min-h-9 max-h-9 w-full min-w-0 items-center justify-center gap-2 rounded-full px-[14px] py-2 text-sm font-medium leading-5 tracking-normal ${ctaClass}`}
        >
          {cta}
        </button>
      </div>
    </article>
  );
}

type TabKey = "entreprise" | "jobs";

type Props = { locale: string; id: string };

export function StudentEnterpriseDetailClient({ locale, id }: Props) {
  const [data, setData] = useState<StudentEnterpriseDetail | null | undefined>(undefined);
  const [tab, setTab] = useState<TabKey>("entreprise");
  const isEn = locale === "en";

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const res = await fetch(`/api/student/enterprises/${encodeURIComponent(id)}`);
      if (!res.ok) {
        if (!cancelled) setData(null);
        return;
      }
      const json = (await res.json()) as { enterprise?: StudentEnterpriseDetail };
      if (!cancelled) setData(json.enterprise ?? null);
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (data === undefined) {
    return <p className={`${urbanist.className} text-sm text-[#64748B]`}>{isEn ? "Loading…" : "Chargement…"}</p>;
  }
  if (data === null) {
    return <p className={`${urbanist.className} text-sm text-[#64748B]`}>{isEn ? "Company not found." : "Entreprise introuvable."}</p>;
  }

  const d = data;

  return (
    <div className={`${urbanist.className} flex min-h-0 flex-1 flex-col gap-6`}>
      <div
        className={`box-border flex h-[178px] flex-col gap-4 rounded-3xl border border-[#E5E5E5] bg-white px-10 pb-4 pt-4 opacity-100 ${cardShadow}`}
      >
        <div className="flex min-h-0 min-w-0 flex-1 flex-nowrap items-center gap-4">
          <img
            src={safeImageSrc(
              d.logoUrl,
              `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(d.name)}`,
            )}
            alt=""
            className="size-[90px] shrink-0 rounded-full border-[2.76px] border-solid border-white object-cover shadow-[0_0_0_1px_#E2E8F0,0px_8px_28px_rgba(15,23,42,0.1)]"
            width={90}
            height={90}
          />
          <div className="min-h-0 min-w-0 flex-1">
            <h1 className="truncate text-[30px] font-bold leading-[160%] tracking-normal text-[#18181B]">{d.name}</h1>
            <div className="mt-2 flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1 text-[#71717A]">
              <span className="inline-flex max-w-full items-center gap-1.5 text-sm font-normal leading-[134%]">
                <IconBriefcase20 />
                <span className="truncate">{isEn ? d.industryEn : d.industryFr}</span>
              </span>
              <span className="inline-flex max-w-full items-center gap-1.5 text-sm font-normal leading-[134%]">
                <IconPin20 />
                <span className="truncate">{d.location}</span>
              </span>
              <span className="inline-flex max-w-full shrink-0 items-center gap-1.5 text-sm font-normal leading-[134%]">
                <IconPeople20 />
                {isEn ? d.employeeRangeEn : d.employeeRangeFr}
              </span>
            </div>
          </div>
        </div>

        <div className="inline-flex h-10 shrink-0 items-center gap-0.5 self-start rounded-[28px] bg-[#F8FAFC] px-2 py-1">
          <button
            type="button"
            onClick={() => setTab("entreprise")}
            className={`flex h-8 min-h-8 items-center justify-center rounded-2xl px-5 text-sm font-medium leading-[143%] transition ${
              tab === "entreprise"
                ? "min-w-[95px] border border-[#E2E8F0] bg-white text-[#18181B] shadow-[0px_2px_8px_0px_rgba(0,0,0,0.06)]"
                : "px-4 text-[#71717A]"
            }`}
          >
            {isEn ? "Company" : "Entreprise"}
          </button>
          <button
            type="button"
            onClick={() => setTab("jobs")}
            className={`flex h-8 min-h-8 items-center justify-center rounded-2xl text-sm font-medium leading-[143%] transition ${
              tab === "jobs"
                ? "min-w-[95px] border border-[#E2E8F0] bg-white px-5 text-[#18181B] shadow-[0px_2px_8px_0px_rgba(0,0,0,0.06)]"
                : "px-4 text-[#71717A]"
            }`}
          >
            Jobs
          </button>
        </div>
      </div>

      {tab === "entreprise" ? (
        <div className="flex flex-col gap-6">
          <section className={`flex flex-col gap-6 rounded-3xl border border-[#EEF2FF] bg-white p-6 ${cardShadow}`}>
            <h2 className="text-xl font-bold leading-[160%] text-[#1E293B]">{isEn ? d.aboutTitleEn : d.aboutTitleFr}</h2>
            <p className="text-lg font-medium leading-[160%] text-[#334155]">
              {isEn ? d.aboutBodyEn : d.aboutBodyFr}
            </p>
            <button type="button" className="w-fit text-sm font-medium leading-[160%] text-[#157AB4]">
              {isEn ? "Learn more" : "En savoir plus"}
            </button>
            <div className="flex flex-wrap gap-[5px]">
              {[
                { key: "li", node: <SocialLinkedIn />, label: "LinkedIn" },
                { key: "be", node: <SocialBehance />, label: "Behance" },
                { key: "ig", node: <SocialInstagram />, label: "Instagram" },
                { key: "web", node: <SocialGlobeWeb />, label: isEn ? "Website" : "Site web" },
              ].map(({ key, node, label }) => (
                <button
                  key={key}
                  type="button"
                  className="inline-flex h-10 w-[50px] items-center justify-center rounded-[4px] border-[0.5px] border-[#E2E8F0] bg-white"
                  aria-label={label}
                >
                  <span className="flex size-[15.75px] items-center justify-center overflow-hidden rounded-[28px] [&>svg]:max-h-[15.75px] [&>svg]:max-w-[15.75px]">
                    {node}
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section
            className={`rounded-3xl bg-clip-padding p-6 lg:min-h-[604px] ${cardShadow}`}
            style={{
              background:
                "linear-gradient(#FFFFFF, #FFFFFF) padding-box, linear-gradient(180deg, rgba(255, 255, 255, 0.7) 0%, rgba(255, 255, 255, 0.4) 100%) border-box",
              border: "1px solid transparent",
            }}
          >
            <h2 className="text-xl font-bold leading-[160%] text-[#1E293B]">{isEn ? "Gallery" : "Galerie"}</h2>
            <div className="mt-6 flex min-h-0 flex-col gap-6 lg:min-h-[520px] lg:flex-row">
              <div className="flex flex-row gap-2 overflow-x-auto lg:flex-col lg:overflow-visible lg:pr-0">
                {d.galleryThumbs.map((src, i) => (
                  <img
                    key={i}
                    src={safeImageSrc(src, "https://picsum.photos/seed/gallery-thumb/100/100")}
                    alt=""
                    className="size-[100px] shrink-0 rounded-xl object-cover"
                    width={100}
                    height={100}
                  />
                ))}
              </div>
              <div className="relative aspect-video min-h-[200px] w-full flex-1 overflow-hidden rounded-xl lg:aspect-[940/500] lg:max-h-[500px]">
                <img
                  src={safeImageSrc(d.galleryMainUrl, "https://picsum.photos/seed/gallery-main/940/500")}
                  alt=""
                  className="h-full w-full object-cover"
                  width={940}
                  height={500}
                />
                <button
                  type="button"
                  className="absolute left-1/2 top-1/2 flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#157AB4] text-white shadow-lg"
                  aria-label={isEn ? "Play video" : "Lire la vidéo"}
                >
                  <span className="ml-0.5 text-lg">▶</span>
                </button>
              </div>
            </div>
          </section>

          <section className={`rounded-3xl border border-[#EEF2FF] bg-white p-6 ${cardShadow}`}>
            <h2 className="text-xl font-bold leading-[160%] text-[#1E293B]">{isEn ? "Team" : "Équipe"}</h2>
            <div className="mt-[22px] flex gap-4 overflow-x-auto pb-1">
              {d.team.map((m) => (
                <div
                  key={m.name}
                  className="relative h-[202px] w-[180.4px] shrink-0 overflow-hidden rounded-xl bg-[#F1F5F9]"
                >
                  <img
                    src={safeImageSrc(
                      m.photoUrl,
                      `https://api.dicebear.com/9.x/personas/svg?seed=${encodeURIComponent(m.name)}`,
                    )}
                    alt=""
                    className="absolute inset-0 size-full object-cover object-top"
                    width={180}
                    height={202}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 px-3 pb-3.5 pt-3.5">
                    <p className="text-xs font-semibold leading-[160%] text-white">{m.name}</p>
                    <p className="text-xs font-normal leading-[160%] text-white/90">{isEn ? m.roleEn : m.roleFr}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className={`rounded-3xl border border-[#EEF2FF] bg-white p-6 ${cardShadow}`}>
            <h2 className="text-xl font-bold leading-[160%] text-[#1E293B]">{isEn ? "Our culture" : "Notre culture"}</h2>
            <div className="mt-6 grid min-h-0 gap-6 md:grid-cols-3">
              {d.culture.map((c) => (
                <div
                  key={c.titleFr}
                  className="flex min-h-[110px] flex-col rounded-2xl border border-[#E2E8F0] bg-white px-3 py-2"
                >
                  <div className="flex items-start gap-[11px]">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#DBEAFE]">
                      <IconGlobe24 />
                    </div>
                    <p className="min-w-0 flex-1 text-base font-bold leading-[160%] text-[#0F172A]">
                      {isEn ? c.titleEn : c.titleFr}
                    </p>
                  </div>
                  <p className="mt-[11px] text-sm font-medium leading-[160%] text-[#64748B]">
                    {isEn ? c.bodyEn : c.bodyFr}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className={`flex flex-col gap-3 rounded-3xl border border-[#EEF2FF] bg-white p-6 ${cardShadow}`}>
            <h2 className="text-xl font-bold leading-[160%] text-[#1E293B]">
              {isEn ? "Benefits" : "Avantages sociaux"}
            </h2>
            <ul className="list-none space-y-3 text-base font-medium leading-[160%] text-[#334155]">
              {(isEn ? d.benefitsEn : d.benefitsFr).map((line) => (
                <li key={line} className="flex items-start gap-2">
                  <span className="mt-2 size-1 shrink-0 rounded-full bg-[#64748B]" aria-hidden />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
            <button type="button" className="w-fit text-sm font-medium leading-[160%] text-[#157AB4]">
              {isEn ? "More details" : "Plus de détails"}
            </button>
          </section>

          <section className="flex flex-col gap-[22px] rounded-3xl bg-[#1E293B] p-6 text-white">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="text-xl font-bold leading-[160%]">{isEn ? "Open positions" : "Postes à pourvoir"}</h2>
              <button
                type="button"
                className="inline-flex h-8 items-center gap-2 rounded-lg border-2 border-white/20 bg-[#F8FAFC] px-[13px] py-0 text-base font-medium leading-[160%] text-[#1E293B] shadow-[0px_0.73px_1.45px_rgba(15,23,42,0.08),inset_0_-1.45px_0_0_rgba(15,23,42,0.06),inset_0_0_0_0.73px_rgba(255,255,255,0.45)]"
              >
                {isEn ? "View all" : "Consulter"}
                <IconConsulterArrow />
              </button>
            </div>
            <div className="flex gap-4 overflow-x-auto pb-1">
              {d.jobs.map((job) => (
                <JobCard key={job.id} job={job} companyLogoUrl={d.logoUrl} companyName={d.name} isEn={isEn} />
              ))}
            </div>
          </section>
        </div>
      ) : (
        <section className={`rounded-3xl border border-[#EEF2FF] bg-white p-6 ${cardShadow}`}>
          <h2 className="text-xl font-bold leading-[160%] text-[#1E293B]">{isEn ? "Open positions" : "Postes à pourvoir"}</h2>
          <div className="mt-5 flex flex-wrap gap-4">
            {d.jobs.map((job) => (
              <JobCard key={job.id} job={job} companyLogoUrl={d.logoUrl} companyName={d.name} isEn={isEn} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
