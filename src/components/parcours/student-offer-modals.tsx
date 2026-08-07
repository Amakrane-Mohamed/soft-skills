"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { Urbanist } from "next/font/google";
import type { StudentOffer, StudentOfferSkillKind } from "@/lib/student-offers-types";

const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

function safeImageSrc(value: string | null | undefined, fallback?: string): string | undefined {
  const v = typeof value === "string" ? value.trim() : "";
  if (v.length > 0) return v;
  return fallback;
}

function IconContract() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
      <path
        d="M9 11.5H3C2.173 11.5 1.5 10.827 1.5 10V2C1.5 1.173 2.173 0.5 3 0.5H7.25C7.383 0.5 7.51 0.5525 7.6035 0.6465L9.3535 2.3965C9.549 2.592 9.549 2.908 9.3535 3.1035C9.158 3.299 8.842 3.299 8.6465 3.1035L7.043 1.5H3C2.7245 1.5 2.5 1.7245 2.5 2V10C2.5 10.276 2.7245 10.5 3 10.5H9C9.276 10.5 9.5 10.276 9.5 10V9.75C9.5 9.4735 9.7235 9.25 10 9.25C10.2765 9.25 10.5 9.4735 10.5 9.75V10C10.5 10.827 9.827 11.5 9 11.5Z"
        fill="#475569"
      />
      <path
        d="M4.5 9.5H4C3.724 9.5 3.5 9.2765 3.5 9C3.5 8.7235 3.724 8.5 4 8.5H4.5C4.776 8.5 5 8.7235 5 9C5 9.2765 4.776 9.5 4.5 9.5Z"
        fill="#475569"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M6.147 9.35401C6.2415 9.44851 6.369 9.50001 6.5 9.50001C6.541 9.50001 6.582 9.49501 6.6235 9.48501L8.59851 8.98501C8.6855 8.96301 8.765 8.91751 8.8285 8.85451L11.049 6.64351C11.342 6.35051 11.503 5.96151 11.503 5.54751C11.503 5.13351 11.342 4.74401 11.049 4.45151C10.464 3.86651 9.443 3.86651 8.857 4.45151L6.6415 6.67201C6.5775 6.73601 6.5325 6.81601 6.5105 6.90351L6.015 8.87851C5.972 9.04951 6.022 9.22951 6.147 9.35401ZM7.1885 8.31051L7.447 7.28051L9.56351 5.15901C9.7715 4.95151 10.1335 4.95151 10.3415 5.15901C10.556 5.37401 10.556 5.72251 10.3425 5.93651L8.2195 8.04951L7.1885 8.31051Z"
        fill="#475569"
      />
    </svg>
  );
}

function IconLocation() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M4 5C4 6.103 4.897 7 6 7C7.103 7 8 6.103 8 5C8 3.897 7.103 3 6 3C4.897 3 4 3.897 4 5ZM5 5C5 4.4485 5.4485 4 6 4C6.5515 4 7 4.4485 7 5C7 5.5515 6.5515 6 6 6C5.4485 6 5 5.5515 5 5Z"
        fill="#475569"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M5.7 11.4C5.789 11.467 5.8945 11.5 6 11.5C6.1055 11.5 6.211 11.467 6.3 11.4C6.4715 11.2715 10.5 8.213 10.5 5C10.5 2.519 8.4815 0.5 6 0.5C3.519 0.5 1.5 2.519 1.5 5C1.5 8.213 5.5285 11.2715 5.7 11.4ZM2.5 5C2.5 3.07 4.07 1.5 6 1.5C7.9295 1.5 9.5 3.07 9.5 5C9.5 7.256 6.898 9.613 6 10.3595C5.102 9.613 2.5 7.256 2.5 5Z"
        fill="#475569"
      />
    </svg>
  );
}

function IconClock() {
  return (
    <svg width="11" height="11" viewBox="0 0 11 11" fill="none" aria-hidden>
      <path
        d="M7.2765 6.9475C7.348 6.983 7.4245 7 7.4995 7C7.683 7 7.8595 6.899 7.947 6.724C8.0705 6.477 7.9705 6.1765 7.7235 6.053L6 5.191V2.5C6 2.224 5.776 2 5.5 2C5.224 2 5 2.224 5 2.5V5.5C5 5.6895 5.107 5.8625 5.2765 5.9475L7.2765 6.9475Z"
        fill="#475569"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M0 5.5C0 8.5325 2.4675 11 5.5 11C8.5325 11 11 8.5325 11 5.5C11 2.4675 8.5325 0 5.5 0C2.4675 0 0 2.4675 0 5.5ZM1 5.5C1 3.019 3.019 1 5.5 1C7.9815 1 10 3.019 10 5.5C10 7.9815 7.9815 10 5.5 10C3.019 10 1 7.9815 1 5.5Z"
        fill="#475569"
      />
    </svg>
  );
}

function IconHome() {
  return (
    <svg width="10" height="11" viewBox="0 0 10 11" fill="none" aria-hidden>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M8.5 11C9.327 11 10 10.327 10 9.5V4C10 3.8455 9.9285 3.7 9.807 3.605L5.307 0.105C5.1265 -0.035 4.873 -0.035 4.693 0.105L0.193 3.605C0.0714999 3.7 0 3.8455 0 4V9.5C0 10.327 0.673 11 1.5 11H8.5ZM7 10H8.5C8.776 10 9 9.776 9 9.5V4.2445L5 1.1335L1 4.2445V9.5C1 9.776 1.2245 10 1.5 10H3V5.5C3 5.224 3.224 5 3.5 5H6.5C6.7765 5 7 5.224 7 5.5V10ZM4 10V6H6V10H4Z"
        fill="#475569"
      />
    </svg>
  );
}

function IconBriefcase() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
      <path
        d="M4 3.5V2.5C4 1.672 4.672 1 5.5 1H6.5C7.328 1 8 1.672 8 2.5V3.5M2 5.5V9.5C2 10.328 2.672 11 3.5 11H8.5C9.328 11 10 10.328 10 9.5V5.5M2 5.5H10M2 5.5V4.5C2 3.672 2.672 3 3.5 3H8.5C9.328 3 10 3.672 10 4.5V5.5"
        stroke="#475569"
        strokeWidth="1"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconGradCap() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
      <path
        d="M1.5 5L6 2.5L10.5 5L6 7.5L1.5 5Z"
        stroke="#475569"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <path d="M3.5 5.75V8.5C3.5 9 5.5 10 6 10C6.5 10 8.5 9 8.5 8.5V5.75" stroke="#475569" strokeWidth="1" strokeLinecap="round" />
    </svg>
  );
}

/** 24×24 asset from design — scales inside 44px button with 9px padding + 2px border */
function IconHeart({ filled }: { filled: boolean }) {
  const fill = filled ? "#EF4444" : "#475569";
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="h-[22px] w-[22px] shrink-0" aria-hidden>
      <path
        d="M11.9999 22.0002C11.7439 22.0002 11.4879 21.9022 11.2929 21.7072L3.29292 13.7072C0.394925 10.7542 0.216925 6.52919 2.87292 3.87319C4.09492 2.65419 5.69992 1.99219 7.40492 1.99219C7.40893 1.99219 7.41192 1.99219 7.41592 1.99219C9.12492 1.99519 10.7319 2.66319 11.9379 3.87519L11.9999 3.93719L12.0589 3.87819C13.2859 2.65519 14.8899 1.99219 16.5949 1.99219C16.5989 1.99219 16.6019 1.99219 16.6059 1.99219C18.3159 1.99519 19.9219 2.66319 21.1279 3.87419C23.7829 6.53119 23.6059 10.7552 20.7139 13.7002L12.7069 21.7072C12.5119 21.9022 12.2559 22.0002 11.9999 22.0002ZM7.40492 3.99219C6.23292 3.99219 5.12992 4.44819 4.29992 5.27619C2.66892 6.90719 2.29492 9.83619 4.71492 12.3002L11.9999 19.5862L19.2929 12.2932C21.7049 9.83519 21.3319 6.90619 19.7129 5.28719L19.7119 5.28619C18.8819 4.45319 17.7769 3.99419 16.6029 3.99219C16.5999 3.99219 16.5969 3.99219 16.5949 3.99219C15.4219 3.99219 14.3199 4.44819 13.4899 5.27619L12.7119 6.06319C12.3359 6.44419 11.6649 6.44419 11.2889 6.06319L10.5189 5.28319C9.69193 4.45319 8.58792 3.99419 7.41292 3.99219C7.40992 3.99219 7.40692 3.99219 7.40492 3.99219Z"
        fill={fill}
      />
    </svg>
  );
}

function IconSoftCommunication() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
      <path
        d="M11.0833 7.5835C11.0833 7.89292 10.9603 8.18966 10.7415 8.40845C10.5228 8.62725 10.226 8.75016 9.91658 8.75016H2.91659L0.583252 11.0835V1.75016C0.583252 1.44074 0.706168 1.144 0.924961 0.925205C1.14375 0.706412 1.4405 0.583496 1.74992 0.583496H9.91658C10.226 0.583496 10.5228 0.706412 10.7415 0.925205C10.9603 1.144 11.0833 1.44074 11.0833 1.75016V7.5835Z"
        stroke="#047857"
        strokeWidth="1.16667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconSoftCreativity() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      <path
        d="M5.79651 9.04165C5.74443 8.83977 5.6392 8.65554 5.49178 8.50812C5.34436 8.3607 5.16013 8.25548 4.95826 8.2034L1.37951 7.28057C1.31845 7.26324 1.26471 7.22646 1.22645 7.17583C1.18818 7.12519 1.16748 7.06345 1.16748 6.99998C1.16748 6.93651 1.18818 6.87478 1.22645 6.82414C1.26471 6.7735 1.31845 6.73673 1.37951 6.7194L4.95826 5.79598C5.16006 5.74395 5.34424 5.63882 5.49166 5.49151C5.63907 5.34419 5.74434 5.16008 5.79651 4.95832L6.71934 1.37957C6.7365 1.31827 6.77323 1.26427 6.82394 1.2258C6.87466 1.18733 6.93656 1.1665 7.00022 1.1665C7.06387 1.1665 7.12577 1.18733 7.17649 1.2258C7.2272 1.26427 7.26394 1.31827 7.28109 1.37957L8.20334 4.95832C8.25542 5.16019 8.36064 5.34442 8.50806 5.49184C8.65548 5.63926 8.83972 5.74449 9.04159 5.79657L12.6203 6.71882C12.6819 6.73579 12.7362 6.77249 12.7748 6.82328C12.8135 6.87407 12.8345 6.93614 12.8345 6.99998C12.8345 7.06382 12.8135 7.1259 12.7748 7.17669C12.7362 7.22748 12.6819 7.26417 12.6203 7.28115L9.04159 8.2034C8.83972 8.25548 8.65548 8.3607 8.50806 8.50812C8.36064 8.65554 8.25542 8.83977 8.20334 9.04165L7.28051 12.6204C7.26335 12.6817 7.22662 12.7357 7.1759 12.7742C7.12519 12.8126 7.06329 12.8335 6.99963 12.8335C6.93598 12.8335 6.87407 12.8126 6.82336 12.7742C6.77265 12.7357 6.73591 12.6817 6.71876 12.6204L5.79651 9.04165Z"
        stroke="#047857"
        strokeWidth="1.16667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M11.6667 1.75V4.08333" stroke="#047857" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12.8333 2.9165H10.5" stroke="#047857" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M2.33325 9.9165V11.0832" stroke="#047857" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M2.91667 10.5H1.75" stroke="#047857" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconSoftAdaptability() {
  return (
    <svg width="11" height="13" viewBox="0 0 11 13" fill="none" aria-hidden>
      <path
        d="M9.91658 7.00042C9.91658 9.91709 7.87492 11.3754 5.44825 12.2213C5.32118 12.2643 5.18315 12.2623 5.05742 12.2154C2.62492 11.3754 0.583252 9.91709 0.583252 7.00042V2.91709C0.583252 2.76238 0.64471 2.61401 0.754106 2.50461C0.863503 2.39522 1.01188 2.33376 1.16659 2.33376C2.33325 2.33376 3.79159 1.63376 4.80659 0.747092C4.93017 0.641508 5.08737 0.583496 5.24992 0.583496C5.41246 0.583496 5.56967 0.641508 5.69325 0.747092C6.71409 1.63959 8.16659 2.33376 9.33325 2.33376C9.48796 2.33376 9.63633 2.39522 9.74573 2.50461C9.85513 2.61401 9.91658 2.76238 9.91658 2.91709V7.00042Z"
        stroke="#047857"
        strokeWidth="1.16667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function skillIcon(kind: StudentOfferSkillKind) {
  switch (kind) {
    case "communication":
      return <IconSoftCommunication />;
    case "creativity":
      return <IconSoftCreativity />;
    case "adaptability":
    default:
      return <IconSoftAdaptability />;
  }
}

/** Shared circular save control (list expanded row + offer detail card) */
const saveHeartButtonBaseClass =
  "box-border inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center gap-2 rounded-full border-2 border-solid border-[#E2E8F0] bg-white p-[9px] shadow-[0px_1px_2px_0px_rgba(15,23,42,0.06),inset_0_1px_0_0_rgba(255,255,255,0.12)] hover:bg-[#F8FAFC]";

export function StudentOfferSkillIcon({ kind }: { kind: StudentOfferSkillKind }) {
  return <span className="flex h-6 w-6 shrink-0 items-center justify-center">{skillIcon(kind)}</span>;
}

export function StudentOfferListSaveHeartButton({
  saved,
  onClick,
  ariaLabel,
  className = "",
}: {
  saved: boolean;
  onClick: () => void;
  ariaLabel: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${saveHeartButtonBaseClass} ${className}`.trim()}
      aria-label={ariaLabel}
    >
      <IconHeart filled={saved} />
    </button>
  );
}

function MatchRing({ score, label }: { score: number; label: string }) {
  const r = 36;
  const c = 2 * Math.PI * r;
  const dash = (score / 100) * c;
  const showArc = score > 0;
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative size-[88px] shrink-0">
        <svg className="-rotate-90" width="88" height="88" viewBox="0 0 88 88" aria-hidden>
          <circle cx="44" cy="44" r={r} fill="none" stroke="#E2E8F0" strokeWidth="6" />
          {showArc ? (
            <circle
              cx="44"
              cy="44"
              r={r}
              fill="none"
              stroke="#0E7AB8"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={`${dash} ${c}`}
            />
          ) : null}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className={`${urbanist.className} text-lg font-bold text-[#0F172A]`}>{score}%</span>
        </div>
      </div>
      <span className={`${urbanist.className} text-sm font-medium text-[#64748B]`}>{label}</span>
    </div>
  );
}

type DetailModalProps = {
  offer: StudentOffer;
  locale: string;
  isEn: boolean;
  saved: boolean;
  applied: boolean;
  onClose: () => void;
  onToggleSave: () => void;
  onOpenApply: () => void;
};

export function StudentOfferDetailModal({
  offer,
  locale,
  isEn,
  saved,
  applied,
  onClose,
  onToggleSave,
  onOpenApply,
}: DetailModalProps) {
  const titleId = useId();
  const [openBlocks, setOpenBlocks] = useState(() => new Set(["desc", "about", "process"]));
  const [faqOpen, setFaqOpen] = useState<string | null>(null);

  const toggleBlock = (key: string) => {
    setOpenBlocks((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const chipClass =
    `${urbanist.className} inline-flex items-center gap-1 rounded-full border border-[#E2E8F0] bg-[#F1F5F9] px-2 py-0.5 text-xs font-medium text-[#334155]`;

  const section = (key: string, title: string, body: string) => {
    const open = openBlocks.has(key);
    return (
      <div className="rounded-2xl border border-[#E2E8F0] p-3 sm:p-4">
        <button
          type="button"
          onClick={() => toggleBlock(key)}
          className="flex w-full items-center justify-between gap-2 text-left"
        >
          <span className={`${urbanist.className} text-xl font-bold leading-[160%] text-[#0F172A]`}>{title}</span>
          <span className="text-xl font-light text-[#64748B]">{open ? "−" : "+"}</span>
        </button>
        {open ? (
          <p className={`${urbanist.className} mt-2 text-base font-normal leading-[150%] text-[#334155]`}>{body}</p>
        ) : null}
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/45 px-3 py-6 sm:px-4 sm:py-10"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative mx-auto my-auto w-full max-w-[1100px]" onMouseDown={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={onClose}
          className="mb-3 flex size-10 items-center justify-center rounded-full border border-[#E2E8F0] bg-white text-[#64748B] shadow-[0px_1px_2px_rgba(15,23,42,0.06)] hover:bg-[#F8FAFC] sm:mb-4"
          aria-label={isEn ? "Back" : "Retour"}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
            <path
              d="M12.5 15L7.5 10L12.5 5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <div
          role="dialog"
          aria-modal
          aria-labelledby={titleId}
          className={`${urbanist.className} rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xl sm:rounded-3xl sm:p-6`}
        >
          <div className="flex items-start gap-4">
            <img
              src={safeImageSrc(
                offer.companyLogoUrl,
                `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(offer.companyName)}`,
              )}
              alt=""
              className="size-[70px] shrink-0 rounded-full border-[2.15px] border-[#E2E8F0] object-cover"
            />
            <div className="min-w-0 flex-1">
              <h2 id={titleId} className="break-words text-xl font-bold leading-[160%] text-[#0F172A] sm:text-[30px]">
                {offer.companyName}
              </h2>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onOpenApply}
              disabled={applied}
              className={`inline-flex h-[52px] min-w-[173px] items-center justify-center gap-2 rounded-full px-4 text-base font-medium leading-6 text-white ${
                applied ? "cursor-not-allowed bg-[#94A3B8]" : "bg-[#14415F]"
              }`}
            >
              {applied ? (isEn ? "Already applied" : "Déjà postulé") : isEn ? "Apply" : "Postuler"}
              {!applied ? (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
                  <path
                    d="M3 8h10m0 0-3-3m3 3-3 3"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : null}
            </button>
            <Link
              href={`/${locale}/parcours/etudiant/entreprises`}
              className="inline-flex h-[52px] min-w-[193px] items-center justify-center rounded-full border border-[#DEDEE0] bg-white px-4 text-base font-medium leading-6 text-[#18181B] hover:bg-[#F8FAFC]"
            >
              {isEn ? "View company page" : "Voir la page entreprise"}
            </Link>
          </div>

          <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-start">
            <div className="min-w-0 flex-1 space-y-4">
              <div className="relative rounded-2xl border border-[#E2E8F0] p-4">
                <StudentOfferListSaveHeartButton
                  saved={saved}
                  onClick={onToggleSave}
                  className="absolute right-3 top-3 z-10 sm:right-4 sm:top-4"
                  ariaLabel={saved ? (isEn ? "Remove from saved" : "Retirer des favoris") : isEn ? "Save" : "Sauvegarder"}
                />
                <div className="space-y-3 pr-12 sm:pr-14">
                  {offer.activelyRecruiting ? (
                    <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200/80 bg-[#D1FAE5] px-2 py-0.5 text-xs font-medium leading-[160%] text-emerald-800">
                      {isEn ? "Actively hiring" : "Recrute activement"}
                    </span>
                  ) : null}
                  <h3 className="text-2xl font-bold leading-[160%] text-[#0F172A]">{offer.displayTitle}</h3>
                  <div className="flex flex-wrap gap-2">
                    <span className={chipClass}>
                      <IconContract />
                      {offer.contractLabel}
                    </span>
                    <span className={chipClass}>
                      <IconLocation />
                      {offer.location}
                    </span>
                    <span className={chipClass}>
                      <IconClock />
                      {isEn ? "Start:" : "Début:"} {offer.startDateLabel}
                    </span>
                    <span className={chipClass}>
                      <IconHome />
                      {offer.workStyle}
                    </span>
                    <span className={chipClass}>
                      <IconBriefcase />
                      {isEn ? "Experience:" : "Expérience :"} {offer.experienceLabel}
                    </span>
                    <span className={chipClass}>
                      <IconGradCap />
                      {isEn ? "Education:" : "Éducation :"} {offer.educationLabel}
                    </span>
                  </div>
                  <p className="text-base font-medium leading-[160%] text-[#64748B]">
                    {isEn ? `Salary: ${offer.salaryRange}` : `Salaire - ${offer.salaryRange}`}
                  </p>
                  <p className="text-base font-medium leading-[160%] text-[#64748B]">
                    {isEn ? "Posted on" : "Posté le"} {offer.postedAtLabel}
                  </p>
                </div>
              </div>

            {section(
              "desc",
              isEn ? "Job description" : "Description du poste",
              offer.descriptionPoste,
            )}
            {section("about", isEn ? "About the role" : "À propos du poste", offer.aboutPoste)}
            {section(
              "process",
              isEn ? "Interview process" : "Processus d'entretien",
              offer.interviewProcess,
            )}

            <div className="rounded-2xl border border-[#E2E8F0] p-4">
              <h4 className={`${urbanist.className} text-xl font-bold leading-[160%] text-[#0F172A]`}>
                {isEn ? "Q&A" : "Questions & Réponses"}
              </h4>
              <ul className="mt-2 divide-y divide-[#E2E8F0]">
                {offer.faq.map((item) => {
                  const open = faqOpen === item.question;
                  return (
                    <li key={item.question}>
                      <button
                        type="button"
                        onClick={() => setFaqOpen(open ? null : item.question)}
                        className="flex w-full items-center justify-between gap-3 py-3 text-left"
                      >
                        <span className="text-base font-medium leading-[160%] text-[#0F172A]">{item.question}</span>
                        <span className="shrink-0 text-[#1E293B]">
                          {open ? (
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
                              <path d="M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                            </svg>
                          ) : (
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
                              <path
                                d="M11 19C11 19.553 11.448 20 12 20C12.552 20 13 19.553 13 19V13H19C19.553 13 20 12.552 20 12C20 11.448 19.553 11 19 11H13V5C13 4.448 12.552 4 12 4C11.448 4 11 4.448 11 5V11H5C4.448 11 4 11.448 4 12C4 12.552 4.448 13 5 13H11V19Z"
                                fill="currentColor"
                              />
                            </svg>
                          )}
                        </span>
                      </button>
                      {open ? (
                        <p className={`${urbanist.className} pb-3 text-base font-normal leading-[150%] text-[#64748B]`}>
                          {item.answer}
                        </p>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <aside className="w-full shrink-0 rounded-2xl border border-[#E2E8F0] px-4 py-6 lg:sticky lg:top-6 lg:w-[331px]">
            <MatchRing score={offer.matchScore} label={isEn ? "Matching" : "Matching"} />
            <h4 className={`${urbanist.className} mt-6 text-xl font-bold text-[#0F172A]`}>
              {isEn ? "Soft skills" : "Softskills"}
            </h4>
            <ul className="mt-3 space-y-3">
              {offer.matchedSkills.map((s) => (
                <li key={s.label} className="flex items-center gap-2">
                  <span className="flex size-6 shrink-0 items-center justify-center">{skillIcon(s.kind)}</span>
                  <span className={`${urbanist.className} w-[100px] shrink-0 text-xs font-medium text-[#334155]`}>
                    {s.label}
                  </span>
                  <div className="h-1 min-w-0 flex-1 rounded-full bg-[#E2E8F0]">
                    <div className="h-1 rounded-full bg-[#047857]" style={{ width: `${s.score}%` }} />
                  </div>
                  <span className={`${urbanist.className} w-8 shrink-0 text-right text-[10px] font-bold leading-[15px] text-[#047857]`}>
                    {s.score}%
                  </span>
                </li>
              ))}
            </ul>
            <h4 className={`${urbanist.className} mt-6 text-xl font-bold text-[#0F172A]`}>
              {isEn ? "Hard skills" : "Hardskills"}
            </h4>
            <div className="mt-2 flex flex-wrap gap-2">
              {offer.hardSkills.map((h) => (
                <span
                  key={h}
                  className={`${urbanist.className} rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-1 text-xs font-medium text-[#334155]`}
                >
                  {h}
                </span>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </div>
    </div>
  );
}

type ApplyModalProps = {
  offer: StudentOffer;
  isEn: boolean;
  onClose: () => void;
  /** Called after a successful application POST. */
  onApplied: () => void;
};

export function StudentOfferApplyModal({ offer, isEn, onClose, onApplied }: ApplyModalProps) {
  const titleId = useId();
  const fileInputId = useId();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [useProfileCv, setUseProfileCv] = useState(true);
  const [importCv, setImportCv] = useState(false);
  const [fileLabel, setFileLabel] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const field =
    (label: string, value: string, onChange: (v: string) => void, type = "text", auto?: string) =>
      (
        <label className="block flex-1 min-w-[140px]">
          <span className={`${urbanist.className} mb-1 block text-sm font-medium text-[#334155]`}>{label}</span>
          <input
            type={type}
            autoComplete={auto}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={`${urbanist.className} h-11 w-full rounded-xl border border-[#DEDEE0] px-3 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#14415F]/20`}
          />
        </label>
      );

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 px-3 py-6"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal
        aria-labelledby={titleId}
        className={`${urbanist.className} w-full max-w-[600px] min-w-[300px] rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xl`}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id={titleId} className="flex-1 text-center text-lg font-semibold leading-[160%] text-[#0F172A]">
            {isEn ? `Apply at ${offer.companyName}` : `Postule chez ${offer.companyName}`}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-full p-1 text-[#64748B] hover:bg-[#F1F5F9]"
            aria-label={isEn ? "Close" : "Fermer"}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="M6 6L18 18M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className="mt-6 flex items-center gap-3">
          <img
            src={safeImageSrc(
              offer.companyLogoUrl,
              `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(offer.companyName)}`,
            )}
            alt=""
            className="size-16 shrink-0 rounded-full bg-[#F1F5F9]"
          />
          <div>
            <p className="text-base font-bold text-[#0F172A]">{offer.companyName}</p>
            <p className="text-sm font-medium text-[#64748B]">{offer.displayTitle}</p>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          <div className="flex flex-wrap gap-4">
            {field(isEn ? "First name" : "Prénom", firstName, setFirstName, "text", "given-name")}
            {field(isEn ? "Last name" : "Nom", lastName, setLastName, "text", "family-name")}
          </div>
          <div className="flex flex-wrap gap-4">
            {field(isEn ? "Phone" : "Téléphone", phone, setPhone, "tel", "tel")}
            {field("Email", email, setEmail, "email", "email")}
          </div>
        </div>

        <div className="mt-6 space-y-3">
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#E2E8F0] px-4 py-3">
            <span className="text-sm font-medium text-[#334155]">
              {isEn ? "Use my profile CV" : "Utiliser le CV de mon profil"}
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={useProfileCv}
              onClick={() => setUseProfileCv((v) => !v)}
              className={`relative h-7 w-12 shrink-0 rounded-full transition ${useProfileCv ? "bg-[#14415F]" : "bg-[#CBD5E1]"}`}
            >
              <span
                className={`absolute top-0.5 size-6 rounded-full bg-white shadow transition ${useProfileCv ? "left-5" : "left-0.5"}`}
              />
            </button>
          </div>
          <div className="rounded-2xl border border-[#E2E8F0] px-4 py-3">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-medium text-[#334155]">{isEn ? "Upload CV" : "Importer CV"}</span>
              <button
                type="button"
                role="switch"
                aria-checked={importCv}
                onClick={() => setImportCv((v) => !v)}
                className={`relative h-7 w-12 shrink-0 rounded-full transition ${importCv ? "bg-[#14415F]" : "bg-[#CBD5E1]"}`}
              >
                <span
                  className={`absolute top-0.5 size-6 rounded-full bg-white shadow transition ${importCv ? "left-5" : "left-0.5"}`}
                />
              </button>
            </div>
            {importCv ? (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <label
                  htmlFor={fileInputId}
                  className="cursor-pointer rounded-lg border border-[#DEDEE0] bg-white px-3 py-2 text-sm font-medium text-[#14415F] hover:bg-[#F8FAFC]"
                >
                  {isEn ? "Choose file" : "Choisir un fichier"}
                </label>
                <span className="text-xs text-[#64748B]">{fileLabel || (isEn ? "No file chosen" : "Aucun fichier choisi")}</span>
                <input
                  id={fileInputId}
                  type="file"
                  accept=".pdf,.doc,.docx"
                  className="sr-only"
                  onChange={(e) => setFileLabel(e.target.files?.[0]?.name ?? "")}
                />
              </div>
            ) : null}
          </div>
        </div>

        {submitError ? (
          <p className="mt-4 text-center text-sm text-red-600" role="alert">
            {submitError}
          </p>
        ) : null}

        <div className="mt-8 flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="h-11 min-w-[120px] rounded-full border border-[#DEDEE0] bg-white px-5 text-sm font-medium text-[#334155] hover:bg-[#F8FAFC] disabled:opacity-50"
          >
            {isEn ? "Cancel" : "Annuler"}
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={() => {
              void (async () => {
                setSubmitting(true);
                setSubmitError(null);
                try {
                  const res = await fetch("/api/student/applications", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ offerId: offer.id }),
                  });
                  const data = (await res.json().catch(() => ({}))) as { error?: string };
                  if (!res.ok) {
                    throw new Error(data.error ?? (isEn ? "Could not send application." : "Envoi impossible."));
                  }
                  onApplied();
                  onClose();
                } catch (e) {
                  setSubmitError(e instanceof Error ? e.message : isEn ? "Error" : "Erreur");
                } finally {
                  setSubmitting(false);
                }
              })();
            }}
            className="h-11 min-w-[120px] rounded-full bg-[#14415F] px-5 text-sm font-medium text-white hover:bg-[#0f3349] disabled:opacity-50"
          >
            {submitting ? (isEn ? "Sending…" : "Envoi…") : isEn ? "Apply" : "Postuler"}
          </button>
        </div>
      </div>
    </div>
  );
}
