"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Urbanist } from "next/font/google";
import type { StudentApplicationDetail } from "@/lib/student-application-detail-types";
import type { StudentApplicationStatus } from "@/lib/student-applications-types";
import { StudentOfferSkillIcon } from "@/components/parcours/student-offer-modals";

const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const cardShadow =
  "shadow-[0px_0px_0px_1px_rgba(203,213,225,0.45),0px_2px_8px_0px_rgba(20,65,94,0.04)]";

/** Design: ~24px corners on cards */
const cardRadius = "rounded-3xl";

function statusBadgeClass(status: StudentApplicationStatus) {
  switch (status) {
    case "interview":
      return "bg-[#DCFCE7] text-[#166534]";
    case "in_progress":
      return "bg-[#E1EEFE] text-[#1E429F]";
    case "accepted":
      return "bg-[#ECFDF5] text-[#047857]";
    case "rejected":
      return "bg-[#FEE7EF] text-[#C80D0D]";
    default:
      return "bg-[#F1F5F9] text-[#475569]";
  }
}

function statusLabel(status: StudentApplicationStatus, isEn: boolean) {
  if (isEn) {
    switch (status) {
      case "interview":
        return "Interview scheduled";
      case "in_progress":
        return "Shortlisted";
      case "accepted":
        return "Accepted";
      case "rejected":
        return "Rejected";
      default:
        return "Pending";
    }
  }
  switch (status) {
    case "interview":
      return "Entretien prévu";
    case "in_progress":
      return "Shortlisté";
    case "accepted":
      return "Accepté";
    case "rejected":
      return "Refusé";
    default:
      return "En attente";
  }
}

function IconBack() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path d="M12.6665 8H3.33317" stroke="#1E293B" strokeWidth="1.33333" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8 12.6665L3.33333 7.99984L8 3.33317" stroke="#1E293B" strokeWidth="1.33333" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconBuildingHero() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
      <path
        d="M3 11V2C3 1.73478 3.10536 1.48043 3.29289 1.29289C3.48043 1.10536 3.73478 1 4 1H8C8.26522 1 8.51957 1.10536 8.70711 1.29289C8.89464 1.48043 9 1.73478 9 2V11H3Z"
        stroke="white"
        strokeOpacity="0.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3 6H2C1.73478 6 1.48043 6.10536 1.29289 6.29289C1.10536 6.48043 1 6.73478 1 7V10C1 10.2652 1.10536 10.5196 1.29289 10.7071C1.48043 10.8946 1.73478 11 2 11H3"
        stroke="white"
        strokeOpacity="0.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9 4.5H10C10.2652 4.5 10.5196 4.60536 10.7071 4.79289C10.8946 4.98043 11 5.23478 11 5.5V10C11 10.2652 10.8946 10.5196 10.7071 10.7071C10.5196 10.8946 10.2652 11 10 11H9"
        stroke="white"
        strokeOpacity="0.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M5 3H7" stroke="white" strokeOpacity="0.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5 5H7" stroke="white" strokeOpacity="0.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5 7H7" stroke="white" strokeOpacity="0.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5 9H7" stroke="white" strokeOpacity="0.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconLocationHero() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
      <path
        d="M10 5C10 7.4965 7.2305 10.0965 6.3005 10.8995C6.21386 10.9646 6.1084 10.9999 6 10.9999C5.8916 10.9999 5.78614 10.9646 5.6995 10.8995C4.7695 10.0965 2 7.4965 2 5C2 3.93913 2.42143 2.92172 3.17157 2.17157C3.92172 1.42143 4.93913 1 6 1C7.06087 1 8.07828 1.42143 8.82843 2.17157C9.57857 2.92172 10 3.93913 10 5Z"
        stroke="white"
        strokeOpacity="0.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6 6.5C6.82843 6.5 7.5 5.82843 7.5 5C7.5 4.17157 6.82843 3.5 6 3.5C5.17157 3.5 4.5 4.17157 4.5 5C4.5 5.82843 5.17157 6.5 6 6.5Z"
        stroke="white"
        strokeOpacity="0.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconCalendar() {
  return (
    <svg width="17" height="17" viewBox="0 0 17 17" fill="none" aria-hidden>
      <path d="M5.6665 1.4165V4.24984" stroke="#14415E" strokeWidth="1.41667" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M11.3335 1.4165V4.24984" stroke="#14415E" strokeWidth="1.41667" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M13.4583 2.8335H3.54167C2.75926 2.8335 2.125 3.46776 2.125 4.25016V14.1668C2.125 14.9492 2.75926 15.5835 3.54167 15.5835H13.4583C14.2407 15.5835 14.875 14.9492 14.875 14.1668V4.25016C14.875 3.46776 14.2407 2.8335 13.4583 2.8335Z"
        stroke="#14415E"
        strokeWidth="1.41667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M2.125 7.0835H14.875" stroke="#14415E" strokeWidth="1.41667" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconBuildingAbout() {
  return (
    <svg width="17" height="17" viewBox="0 0 17 17" fill="none" aria-hidden>
      <path
        d="M4.25 15.5832V2.83317C4.25 2.45745 4.39926 2.09711 4.66493 1.83144C4.93061 1.56576 5.29094 1.4165 5.66667 1.4165H11.3333C11.7091 1.4165 12.0694 1.56576 12.3351 1.83144C12.6007 2.09711 12.75 2.45745 12.75 2.83317V15.5832H4.25Z"
        stroke="#047857"
        strokeWidth="1.41667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.24984 8.5H2.83317C2.45745 8.5 2.09711 8.64926 1.83144 8.91493C1.56576 9.18061 1.4165 9.54094 1.4165 9.91667V14.1667C1.4165 14.5424 1.56576 14.9027 1.83144 15.1684C2.09711 15.4341 2.45745 15.5833 2.83317 15.5833H4.24984"
        stroke="#047857"
        strokeWidth="1.41667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.75 6.375H14.1667C14.5424 6.375 14.9027 6.52426 15.1684 6.78993C15.4341 7.05561 15.5833 7.41594 15.5833 7.79167V14.1667C15.5833 14.5424 15.4341 14.9027 15.1684 15.1684C14.9027 15.4341 14.5424 15.5833 14.1667 15.5833H12.75"
        stroke="#047857"
        strokeWidth="1.41667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M7.0835 4.25H9.91683" stroke="#047857" strokeWidth="1.41667" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M7.0835 7.0835H9.91683" stroke="#047857" strokeWidth="1.41667" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M7.0835 9.9165H9.91683" stroke="#047857" strokeWidth="1.41667" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M7.0835 12.75H9.91683" stroke="#047857" strokeWidth="1.41667" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconSparkles() {
  return (
    <svg width="17" height="17" viewBox="0 0 17 17" fill="none" aria-hidden>
      <path
        d="M7.03893 10.9792C6.97569 10.734 6.84792 10.5103 6.66891 10.3313C6.4899 10.1523 6.26619 10.0245 6.02106 9.9613L1.67543 8.84072C1.60129 8.81968 1.53604 8.77502 1.48957 8.71354C1.44311 8.65205 1.41797 8.57708 1.41797 8.50001C1.41797 8.42294 1.44311 8.34798 1.48957 8.28649C1.53604 8.225 1.60129 8.18035 1.67543 8.15931L6.02106 7.03801C6.2661 6.97483 6.48975 6.84717 6.66876 6.66829C6.84776 6.48941 6.97558 6.26585 7.03893 6.02085L8.15951 1.67522C8.18034 1.60079 8.22495 1.53521 8.28653 1.4885C8.34811 1.44179 8.42328 1.4165 8.50058 1.4165C8.57787 1.4165 8.65304 1.44179 8.71462 1.4885C8.7762 1.53521 8.82081 1.60079 8.84164 1.67522L9.96151 6.02085C10.0248 6.26598 10.1525 6.48969 10.3315 6.6687C10.5105 6.84771 10.7343 6.97548 10.9794 7.03872L15.325 8.1586C15.3997 8.17921 15.4656 8.22377 15.5126 8.28544C15.5596 8.34712 15.585 8.42249 15.585 8.50001C15.585 8.57753 15.5596 8.65291 15.5126 8.71458C15.4656 8.77626 15.3997 8.82082 15.325 8.84143L10.9794 9.9613C10.7343 10.0245 10.5105 10.1523 10.3315 10.3313C10.1525 10.5103 10.0248 10.734 9.96151 10.9792L8.84093 15.3248C8.8201 15.3992 8.77549 15.4648 8.71391 15.5115C8.65233 15.5582 8.57716 15.5835 8.49987 15.5835C8.42258 15.5835 8.3474 15.5582 8.28582 15.5115C8.22424 15.4648 8.17964 15.3992 8.1588 15.3248L7.03893 10.9792Z"
        stroke="#7C3AED"
        strokeWidth="1.41667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M14.1665 2.125V4.95833" stroke="#7C3AED" strokeWidth="1.41667" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M15.5833 3.5415H12.75" stroke="#7C3AED" strokeWidth="1.41667" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M2.8335 12.0415V13.4582" stroke="#7C3AED" strokeWidth="1.41667" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M3.54167 12.75H2.125" stroke="#7C3AED" strokeWidth="1.41667" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconMail() {
  const id = "clip_mail_app_detail";
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      <g clipPath={`url(#${id})`}>
        <path
          d="M11.6667 2.3335H2.33341C1.68908 2.3335 1.16675 2.85583 1.16675 3.50016V10.5002C1.16675 11.1445 1.68908 11.6668 2.33341 11.6668H11.6667C12.3111 11.6668 12.8334 11.1445 12.8334 10.5002V3.50016C12.8334 2.85583 12.3111 2.3335 11.6667 2.3335Z"
          stroke="white"
          strokeWidth="1.16667"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M12.8334 4.0835L7.60091 7.4085C7.42082 7.52133 7.2126 7.58117 7.00008 7.58117C6.78756 7.58117 6.57934 7.52133 6.39925 7.4085L1.16675 4.0835"
          stroke="white"
          strokeWidth="1.16667"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <defs>
        <clipPath id={id}>
          <rect width="14" height="14" fill="white" />
        </clipPath>
      </defs>
    </svg>
  );
}

function IconDocument() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      <path
        d="M8.74992 1.1665H3.49992C3.1905 1.1665 2.89375 1.28942 2.67496 1.50821C2.45617 1.72701 2.33325 2.02375 2.33325 2.33317V11.6665C2.33325 11.9759 2.45617 12.2727 2.67496 12.4915C2.89375 12.7103 3.1905 12.8332 3.49992 12.8332H10.4999C10.8093 12.8332 11.1061 12.7103 11.3249 12.4915C11.5437 12.2727 11.6666 11.9759 11.6666 11.6665V4.08317L8.74992 1.1665Z"
        stroke="#1E293B"
        strokeWidth="1.16667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.16675 1.1665V3.49984C8.16675 3.80926 8.28966 4.106 8.50846 4.3248C8.72725 4.54359 9.024 4.6665 9.33341 4.6665H11.6667"
        stroke="#1E293B"
        strokeWidth="1.16667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M5.83341 5.25H4.66675" stroke="#1E293B" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9.33341 7.5835H4.66675" stroke="#1E293B" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9.33341 9.9165H4.66675" stroke="#1E293B" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconTrash() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      <path d="M1.75 3.5H12.25" stroke="#FF6464" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M11.0834 3.5V11.6667C11.0834 12.25 10.5001 12.8333 9.91675 12.8333H4.08341C3.50008 12.8333 2.91675 12.25 2.91675 11.6667V3.5"
        stroke="#FF6464"
        strokeWidth="1.16667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.66675 3.49984V2.33317C4.66675 1.74984 5.25008 1.1665 5.83341 1.1665H8.16675C8.75008 1.1665 9.33341 1.74984 9.33341 2.33317V3.49984"
        stroke="#FF6464"
        strokeWidth="1.16667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M5.83325 6.4165V9.9165" stroke="#FF6464" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8.16675 6.4165V9.9165" stroke="#FF6464" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function HeroMatchRing({ score }: { score: number }) {
  const r = 20;
  const c = 2 * Math.PI * r;
  const dash = (score / 100) * c;
  const stroke = 3;
  return (
    <div className="relative size-14 shrink-0">
      <svg className="-rotate-90 size-14" viewBox="0 0 56 56" aria-hidden>
        <circle cx="28" cy="28" r={r} fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth={stroke} />
        <circle
          cx="28"
          cy="28"
          r={r}
          fill="none"
          stroke="white"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${c}`}
        />
      </svg>
      <span
        className={`${urbanist.className} pointer-events-none absolute inset-0 flex items-center justify-center text-[11px] font-bold leading-none text-white`}
      >
        {score}%
      </span>
    </div>
  );
}

function GlobalMatchRing({ score }: { score: number }) {
  const r = 20;
  const c = 2 * Math.PI * r;
  const dash = (score / 100) * c;
  const stroke = 5;
  return (
    <div className="relative mx-auto size-24 shrink-0">
      <svg className="-rotate-90 size-24" viewBox="0 0 96 96" aria-hidden>
        <circle cx="48" cy="48" r={r} fill="none" stroke="#E5E7EB" strokeWidth={stroke} />
        <circle
          cx="48"
          cy="48"
          r={r}
          fill="none"
          stroke="#255182"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${c}`}
        />
      </svg>
      <span
        className={`${urbanist.className} pointer-events-none absolute inset-0 flex items-center justify-center text-sm font-bold leading-none text-[#255182]`}
      >
        {score}%
      </span>
    </div>
  );
}

type Props = { locale: string; id: string };

export function StudentApplicationDetailClient({ locale, id }: Props) {
  const router = useRouter();
  const [data, setData] = useState<StudentApplicationDetail | null | undefined>(undefined);
  const [withdrawing, setWithdrawing] = useState(false);
  const isEn = locale === "en";

  const listHref = `/${locale}/parcours/etudiant/candidatures`;

  const openContactRecruiter = useCallback(
    (d: StudentApplicationDetail) => {
      const subject = isEn
        ? `Application — ${d.jobTitle} (${d.companyName})`
        : `Candidature — ${d.jobTitle} (${d.companyName})`;
      const body = isEn
        ? `Hello,\n\nI applied for "${d.jobTitle}" on PopSkills and would like to get in touch.\n\nBest regards`
        : `Bonjour,\n\nJ’ai postulé à l’offre « ${d.jobTitle} » sur PopSkills et souhaite vous contacter.\n\nCordialement`;
      window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    },
    [isEn],
  );

  const openFullOffer = useCallback(
    (offerId: string) => {
      router.push(`/${locale}/parcours/etudiant/offres?detail=${encodeURIComponent(offerId)}`);
    },
    [locale, router],
  );

  const withdrawApplication = useCallback(
    async (applicationId: string) => {
      const ok = window.confirm(
        isEn
          ? "Withdraw this application? You can apply again later if the job is still open."
          : "Retirer cette candidature ? Vous pourrez postuler à nouveau si l’offre est toujours en ligne.",
      );
      if (!ok) return;
      setWithdrawing(true);
      try {
        const res = await fetch(`/api/student/applications/${encodeURIComponent(applicationId)}`, {
          method: "DELETE",
        });
        if (!res.ok) {
          const err = (await res.json().catch(() => ({}))) as { error?: string };
          window.alert(err.error ?? (isEn ? "Could not withdraw." : "Impossible de retirer la candidature."));
          return;
        }
        router.push(listHref);
        router.refresh();
      } finally {
        setWithdrawing(false);
      }
    },
    [isEn, listHref, router],
  );

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const res = await fetch(`/api/student/applications/${encodeURIComponent(id)}`);
      if (!res.ok) {
        if (!cancelled) setData(null);
        return;
      }
      const json = (await res.json()) as { application?: StudentApplicationDetail };
      if (!cancelled) setData(json.application ?? null);
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (data === undefined) {
    return (
      <p className={`${urbanist.className} text-sm text-[#64748B]`}>
        {isEn ? "Loading…" : "Chargement…"}
      </p>
    );
  }

  if (data === null) {
    return (
      <p className={`${urbanist.className} text-sm text-[#64748B]`}>
        {isEn ? "Application not found." : "Candidature introuvable."}
      </p>
    );
  }

  const d = data;

  return (
    <div className={`${urbanist.className} flex min-h-0 flex-1 flex-col gap-5`}>
      <header className="flex w-full min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <Link
            href={listHref}
            className="inline-flex size-[38px] shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white shadow-[0px_0px_0px_1px_rgba(203,213,225,0.5),0px_1px_3px_0px_rgba(20,65,94,0.08)]"
            aria-label={isEn ? "Back to applications" : "Retour aux candidatures"}
          >
            <IconBack />
          </Link>
          <div className="min-w-0 leading-tight">
            <h1 className="text-base font-semibold leading-[150%] text-[#14415F]">
              {isEn ? "Application details" : "Détail de la candidature"}
            </h1>
            <p className="mt-1 text-sm font-normal leading-[21px] text-[#64748B]">
              {d.jobTitle} {isEn ? "at" : "chez"} {d.companyName}
            </p>
          </div>
        </div>
        <span
          className={`inline-flex h-7 shrink-0 items-center justify-center rounded-full px-3 text-xs font-semibold leading-none ${statusBadgeClass(d.status)}`}
        >
          {statusLabel(d.status, isEn)}
        </span>
      </header>

      <div
        className={`flex min-h-[100px] w-full flex-wrap items-center gap-5 bg-[linear-gradient(135deg,#14415E_0%,#1A6FA3_100%)] px-6 py-[22px] opacity-100 ${cardRadius}`}
        style={{ gap: "20px" }}
      >
        <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-[9.33px] bg-[#F8FAFC]/10">
          <img
            src={d.companyLogoUrl}
            alt=""
            className="size-[38px] max-h-10 object-contain opacity-100"
            width={38}
            height={40}
          />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xl font-bold leading-[30px] tracking-normal text-white">{d.jobTitle}</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-white/80">
            <span className="inline-flex items-center gap-1">
              <IconBuildingHero />
              <span className="font-medium">{d.companyName}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <IconLocationHero />
              <span>{d.location}</span>
            </span>
            <span className="inline-flex h-[19px] items-center rounded-full bg-[#FFFFFF26] px-2 py-0.5 text-[10px] font-medium leading-[15px] text-white">
              {d.contractLabel}
            </span>
            <span className="inline-flex h-[19px] items-center rounded-full bg-[#FFFFFF26] px-2 py-0.5 text-[10px] font-medium leading-[15px] text-white">
              {d.salaryRange}
            </span>
          </div>
        </div>
        <HeroMatchRing score={d.heroMatchScore} />
      </div>

      <div className="grid w-full max-w-[1109px] grid-cols-1 gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)] lg:gap-4">
        <div className="flex min-w-0 flex-col gap-4">
          <section
            className={`w-full border border-transparent bg-white p-6 opacity-100 ${cardRadius} ${cardShadow}`}
          >
            <div className="flex items-center gap-3.5">
              <div className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#EAF4FB]">
                <IconCalendar />
              </div>
              <h2 className="text-base font-bold leading-6 text-[#0F172A]">
                {isEn ? "Application tracking" : "Suivi de candidature"}
              </h2>
            </div>
            <div className="mt-5">
              {d.timeline.map((item, i) => {
                const last = i === d.timeline.length - 1;
                const title = isEn ? item.titleEn : item.titleFr;
                const subtitle = isEn ? item.subtitleEn : item.subtitleFr;
                const date = isEn ? item.dateEn : item.dateFr;
                return (
                  <div
                    key={i}
                    className={`grid grid-cols-[10px_minmax(0,1fr)_auto] items-stretch gap-x-4 ${last ? "" : "pb-5"}`}
                  >
                    <div className="flex w-2.5 flex-col items-center self-stretch pt-0.5">
                      <div
                        className={`size-2.5 shrink-0 rounded-full ${item.current ? "bg-[#047857]" : "bg-[#CBD5E1]"}`}
                        aria-hidden
                      />
                      {!last ? (
                        <div
                          className={`mt-1 w-[1.5px] flex-1 basis-0 min-h-[2rem] shrink-0 ${i === 0 ? "bg-[#047857]" : "bg-[#CBD5E1]"}`}
                          aria-hidden
                        />
                      ) : null}
                    </div>
                    <div className="min-w-0">
                      <p
                        className={`text-xs font-bold leading-[18px] ${item.current ? "text-[#047857]" : "text-[#334155]"}`}
                      >
                        {title}
                      </p>
                      <p className="mt-1 text-xs font-normal leading-[18px] text-[#64748B]">{subtitle}</p>
                    </div>
                    <p className="shrink-0 self-start whitespace-nowrap text-right text-[10px] font-normal leading-[15px] text-[#94A3B8]">
                      {date}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          <section
            className={`w-full border border-transparent bg-white p-6 opacity-100 ${cardRadius} ${cardShadow}`}
          >
            <div className="flex items-center gap-3.5">
              <div className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#ECFDF5]">
                <IconBuildingAbout />
              </div>
              <h2 className="text-base font-bold leading-6 text-[#0F172A]">
                {isEn ? d.aboutTitleEn : d.aboutTitleFr}
              </h2>
            </div>
            <p className="mt-3.5 text-sm font-normal leading-[21px] text-[#64748B]">
              {isEn ? d.aboutDescriptionEn : d.aboutDescriptionFr}
            </p>
            <div className="mt-3.5 flex flex-wrap gap-2">
              {d.aboutTags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 text-xs font-medium text-[#64748B]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </section>

          <section
            className={`w-full border border-[#BFDBFE] bg-[#EFF8FC] p-6 opacity-100 ${cardRadius} ${cardShadow}`}
          >
            <div className="flex items-center gap-3.5">
              <div className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-[linear-gradient(135deg,#E5F3FF_0%,#F3E8FF_100%)]">
                <IconSparkles />
              </div>
              <h2 className="text-base font-bold leading-6 text-[#0F172A]">
                {isEn ? "PopSkills AI analysis" : "Analyse IA PopSkills"}
              </h2>
            </div>
            <p className="mt-3.5 text-sm font-normal leading-[23.8px] text-[#334155]">
              {isEn ? d.aiAnalysisEn : d.aiAnalysisFr}
            </p>
          </section>
        </div>

        <div className="flex w-full min-w-0 shrink-0 flex-col gap-4 lg:max-w-[320px]">
          <section className={`border border-transparent bg-white p-6 opacity-100 ${cardRadius} ${cardShadow}`}>
            <h2 className="text-base font-bold leading-6 text-[#0F172A]">
              {isEn ? "Global compatibility" : "Compatibilité globale"}
            </h2>
            <div className="mt-4 flex flex-col gap-4">
              <GlobalMatchRing score={d.globalMatchScore} />
              <div className="space-y-3">
                {d.matchedSkills.map((s) => (
                  <div key={s.labelFr} className="flex items-center gap-2">
                    <StudentOfferSkillIcon kind={s.kind} />
                    <span className="w-[100px] shrink-0 text-xs font-medium text-[#334155]">
                      {isEn ? s.labelEn : s.labelFr}
                    </span>
                    <div className="h-1 min-w-0 flex-1 rounded-full bg-[#E2E8F0]">
                      <div className="h-1 rounded-full bg-[#0A7C64]" style={{ width: `${s.score}%` }} />
                    </div>
                    <span className="w-8 shrink-0 text-right text-[10px] font-bold text-[#0A7C64]">{s.score}%</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className={`border border-transparent bg-white p-6 opacity-100 ${cardRadius} ${cardShadow}`}>
            <h2 className="text-base font-bold leading-6 text-[#0F172A]">{isEn ? "Actions" : "Actions"}</h2>
            <div className="mt-3 flex w-full flex-col gap-3">
              <button
                type="button"
                onClick={() => openContactRecruiter(d)}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-[#14415F] px-3 text-sm font-semibold leading-[21px] text-white"
              >
                <IconMail />
                {isEn ? "Contact recruiter" : "Contacter le recruteur"}
              </button>
              <button
                type="button"
                onClick={() => openFullOffer(d.offerId)}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full border-[1.5px] border-solid border-[#CBD5E1] bg-white px-3 text-sm font-medium leading-[21px] text-[#1E293B]"
              >
                <IconDocument />
                {isEn ? "View full job post" : "Voir l'offre complète"}
              </button>
              <button
                type="button"
                disabled={withdrawing}
                onClick={() => void withdrawApplication(d.id)}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full border-[1.5px] border-solid border-[#FF6464] bg-white px-3 text-sm font-medium leading-[21px] text-[#FF6464] disabled:opacity-60"
              >
                <IconTrash />
                {withdrawing
                  ? isEn
                    ? "Withdrawing…"
                    : "Retrait…"
                  : isEn
                    ? "Withdraw application"
                    : "Retirer la candidature"}
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
