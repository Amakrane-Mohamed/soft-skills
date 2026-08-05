"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Urbanist } from "next/font/google";
import type { StudentApplication, StudentApplicationStatus } from "@/lib/student-applications-types";

const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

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

function VoirArrowIcon() {
  return (
    <svg width="14" height="10" viewBox="0 0 14 10" fill="none" aria-hidden>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M-2.07629e-07 4.75C-2.25735e-07 4.33579 0.335786 4 0.75 4L10.9393 4L8.21967 1.28033C7.92678 0.987437 7.92678 0.512562 8.21967 0.21967C8.51256 -0.0732235 8.98744 -0.0732235 9.28033 0.21967L13.2803 4.21967C13.5732 4.51256 13.5732 4.98744 13.2803 5.28033L9.28033 9.28033C8.98744 9.57322 8.51256 9.57322 8.21967 9.28033C7.92678 8.98744 7.92678 8.51256 8.21967 8.21967L10.9393 5.5L0.75 5.5C0.335786 5.5 -1.89523e-07 5.16421 -2.07629e-07 4.75Z"
        fill="#0F172A"
      />
    </svg>
  );
}

function MiniMatchRing({ score }: { score: number }) {
  const r = 13;
  const c = 2 * Math.PI * r;
  const dash = (score / 100) * c;
  const stroke = 2.5;
  return (
    <div className="relative size-9 shrink-0">
      <svg className="-rotate-90 size-9" viewBox="0 0 36 36" aria-hidden>
        <circle cx="18" cy="18" r={r} fill="none" stroke="#E5E7EB" strokeWidth={stroke} />
        {score > 0 ? (
          <circle
            cx="18"
            cy="18"
            r={r}
            fill="none"
            stroke="#255182"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${dash} ${c}`}
          />
        ) : null}
      </svg>
      <span
        className={`${urbanist.className} pointer-events-none absolute inset-0 flex items-center justify-center text-[11px] font-bold leading-none text-[#255182]`}
      >
        {score}%
      </span>
    </div>
  );
}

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

type TabKey = "all" | StudentApplicationStatus;

export function StudentApplicationsClient({
  locale,
  validationStatus = "pending_validation",
}: {
  locale: string;
  validationStatus?: "pending_validation" | "validated" | "rejected";
}) {
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<TabKey>("all");
  const [rows, setRows] = useState<StudentApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const isEn = locale === "en";

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const res = await fetch("/api/student/applications");
      if (!res.ok) {
        setRows([]);
        setLoading(false);
        return;
      }
      const data = (await res.json()) as { applications?: StudentApplication[] };
      setRows(Array.isArray(data.applications) ? data.applications : []);
      setLoading(false);
    };
    void load();
  }, []);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((a) => {
      const hay = `${a.jobTitle} ${a.companyName} ${a.location}`.toLowerCase();
      const byQuery = q.length === 0 || hay.includes(q);
      const byTab = tab === "all" || a.status === tab;
      return byQuery && byTab;
    });
  }, [rows, query, tab]);

  const tabs: { key: TabKey; fr: string; en: string }[] = [
    { key: "all", fr: "Toutes", en: "All" },
    { key: "interview", fr: "Entretien", en: "Interview" },
    { key: "in_progress", fr: "En cours", en: "In progress" },
    { key: "pending", fr: "En attente", en: "Pending" },
  ];

  return (
    <section className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className={`${urbanist.className} text-2xl font-bold leading-[134%] text-[#14415F]`}>
          {isEn ? "My applications" : "Mes candidatures"}
        </h1>
        <div
          className={`${urbanist.className} inline-flex shrink-0 flex-wrap gap-1 rounded-full border border-[#DEDEE0] bg-[#F4F4F5] p-0.5`}
          role="tablist"
        >
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              onClick={() => setTab(t.key)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition sm:text-sm ${
                tab === t.key ? "bg-white text-[#14415F] shadow-sm" : "text-[#64748B]"
              }`}
            >
              {isEn ? t.en : t.fr}
            </button>
          ))}
        </div>
      </div>

      <div className="relative mt-6 max-w-[280px]">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2">
          <SearchIcon />
        </span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={isEn ? "Search..." : "Rechercher..."}
          className={`${urbanist.className} h-11 w-full rounded-xl border border-[#DEDEE0] bg-white pl-9 pr-3 text-sm text-[#18181B] placeholder:text-[#71717A] focus:outline-none`}
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <p className={`${urbanist.className} col-span-full text-sm text-[#64748B]`}>
            {isEn ? "Loading…" : "Chargement…"}
          </p>
        ) : list.length === 0 ? (
          <p className={`${urbanist.className} col-span-full text-sm text-[#64748B]`}>
            {validationStatus !== "validated"
              ? isEn
                ? "Your profile is under review. Applications will show here after validation and once you apply to offers."
                : "Votre profil est en cours de validation. Les candidatures apparaîtront ici après validation et une fois que vous postulez."
              : isEn
                ? "No applications yet. Browse offers and apply to see them here."
                : "Aucune candidature pour le moment. Parcourez les offres et postulez pour les retrouver ici."}
          </p>
        ) : (
          list.map((a) => (
            <article
              key={a.id}
              className={`${urbanist.className} col-span-1 row-span-1 flex h-[184px] w-full max-w-[358px] flex-col gap-3 rounded-2xl border border-[#EEF2FF] bg-white p-3 opacity-100 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_4px_16px_rgba(15,23,42,0.06)] sm:mx-0`}
            >
              <div className="flex shrink-0 items-start justify-between gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#E2E8F0] bg-[#F1F5F9]">
                  <img
                    src={a.companyLogoUrl}
                    alt=""
                    className="size-7 object-contain"
                    width={28}
                    height={28}
                  />
                </div>
                <div className="flex min-w-0 flex-col items-end gap-0.5 text-right">
                  <span
                    className={`inline-flex h-[26px] max-w-full items-center truncate rounded-full px-2.5 text-xs font-semibold leading-none ${statusBadgeClass(a.status)}`}
                  >
                    {statusLabel(a.status, isEn)}
                  </span>
                  <span className="text-[11px] font-normal leading-[134%] text-[#94A3B8]">
                    {isEn ? a.updatedAtLabelEn : a.updatedAtLabelFr}
                  </span>
                </div>
              </div>

              <div className="flex min-h-0 min-w-0 flex-1 items-start justify-between gap-3 overflow-hidden">
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-base font-bold leading-[150%] text-[#0F172A]">{a.jobTitle}</p>
                  <p className="mt-1 line-clamp-1 text-xs font-normal leading-[134%] text-[#64748B]">
                    {a.companyName} · {a.location} · {a.contractLabel}
                  </p>
                </div>
                <MiniMatchRing score={a.matchScore} />
              </div>

              <div className="mt-auto shrink-0">
                <Link
                  href={`/${locale}/parcours/etudiant/candidatures/${a.id}`}
                  className={`${urbanist.className} flex h-9 min-h-9 max-h-9 w-full items-center justify-center gap-2 rounded-full border border-[#DEDEE0] bg-[#F8FAFC] px-[14px] py-2 text-sm font-medium leading-5 text-[#0F172A] transition hover:bg-[#F1F5F9]`}
                >
                  {isEn ? "View" : "Voir"}
                  <VoirArrowIcon />
                </Link>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
