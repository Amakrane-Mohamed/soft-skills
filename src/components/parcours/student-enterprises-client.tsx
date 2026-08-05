"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Urbanist } from "next/font/google";
import type { StudentEnterprise } from "@/lib/student-enterprises-types";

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

function IconPin() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden className="shrink-0">
      <path
        d="M8.33317 4.16634C8.33317 6.24676 6.02525 8.41342 5.25025 9.08259C5.17806 9.13688 5.09017 9.16624 4.99984 9.16624C4.9095 9.16624 4.82162 9.13688 4.74942 9.08259C3.97442 8.41342 1.6665 6.24676 1.6665 4.16634C1.6665 3.28229 2.01769 2.43444 2.64281 1.80932C3.26794 1.1842 4.11578 0.833008 4.99984 0.833008C5.88389 0.833008 6.73174 1.1842 7.35686 1.80932C7.98198 2.43444 8.33317 3.28229 8.33317 4.16634Z"
        stroke="#64748B"
        strokeWidth="0.833333"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5 5.41699C5.69036 5.41699 6.25 4.85735 6.25 4.16699C6.25 3.47664 5.69036 2.91699 5 2.91699C4.30964 2.91699 3.75 3.47664 3.75 4.16699C3.75 4.85735 4.30964 5.41699 5 5.41699Z"
        stroke="#64748B"
        strokeWidth="0.833333"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconBriefcase() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden className="shrink-0">
      <path
        d="M6.66683 8.33301V1.66634C6.66683 1.44533 6.57903 1.23337 6.42275 1.07709C6.26647 0.920805 6.05451 0.833008 5.8335 0.833008H4.16683C3.94582 0.833008 3.73385 0.920805 3.57757 1.07709C3.42129 1.23337 3.3335 1.44533 3.3335 1.66634V8.33301"
        stroke="#64748B"
        strokeWidth="0.833333"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.3335 2.5H1.66683C1.20659 2.5 0.833496 2.8731 0.833496 3.33333V7.5C0.833496 7.96024 1.20659 8.33333 1.66683 8.33333H8.3335C8.79373 8.33333 9.16683 7.96024 9.16683 7.5V3.33333C9.16683 2.8731 8.79373 2.5 8.3335 2.5Z"
        stroke="#64748B"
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
        fillRule="evenodd"
        clipRule="evenodd"
        d="M1.25 8C1.25 7.58579 1.58579 7.25 2 7.25L12.1893 7.25L9.46967 4.53033C9.17678 4.23744 9.17678 3.76256 9.46967 3.46967C9.76256 3.17678 10.2374 3.17678 10.5303 3.46967L14.5303 7.46967C14.8232 7.76256 14.8232 8.23744 14.5303 8.53033L10.5303 12.5303C10.2374 12.8232 9.76256 12.8232 9.46967 12.5303C9.17678 12.2374 9.17678 11.7626 9.46967 11.4697L12.1893 8.75L2 8.75C1.58579 8.75 1.25 8.41421 1.25 8Z"
        fill="#18181B"
      />
    </svg>
  );
}

export function StudentEnterprisesClient({
  locale,
  validationStatus = "pending_validation",
}: {
  locale: string;
  validationStatus?: "pending_validation" | "validated" | "rejected";
}) {
  const [query, setQuery] = useState("");
  const [filterActive, setFilterActive] = useState(false);
  const [rows, setRows] = useState<StudentEnterprise[]>([]);
  const [loading, setLoading] = useState(true);
  const isEn = locale === "en";

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const res = await fetch("/api/student/enterprises");
      if (!res.ok) {
        setRows([]);
        setLoading(false);
        return;
      }
      const data = (await res.json()) as { enterprises?: StudentEnterprise[] };
      setRows(Array.isArray(data.enterprises) ? data.enterprises : []);
      setLoading(false);
    };
    void load();
  }, []);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((e) => {
      const hay = `${e.name} ${e.location} ${e.categoryLabelFr}`.toLowerCase();
      const byQuery = q.length === 0 || hay.includes(q);
      return byQuery;
    });
  }, [rows, query]);

  return (
    <section className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className={`${urbanist.className} text-2xl font-bold leading-[134%] text-[#14415F]`}>
          {isEn ? "Compatible companies" : "Entreprises compatibles"}
        </h1>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative h-11 min-w-[200px] max-w-[280px] flex-1">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2">
              <SearchIcon />
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={isEn ? "Search…" : "Rechercher…"}
              className={`${urbanist.className} h-11 w-full rounded-xl border border-[#DEDEE0] bg-white pl-9 pr-3 text-sm text-[#18181B] placeholder:text-[#71717A] focus:outline-none`}
            />
          </div>
          <button
            type="button"
            onClick={() => setFilterActive((v) => !v)}
            className={`${urbanist.className} inline-flex h-11 shrink-0 items-center gap-2 rounded-xl border border-[#DEDEE0] bg-white px-4 text-sm font-medium text-[#18181B] transition hover:bg-[#F8FAFC] ${filterActive ? "ring-2 ring-[#14415F]/20" : ""}`}
          >
            <FilterIcon />
            {isEn ? "Filter" : "Filtrer"}
          </button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 justify-items-center gap-4 sm:grid-cols-2 sm:justify-items-stretch lg:grid-cols-3 xl:grid-cols-4">
        {loading ? (
          <p className={`${urbanist.className} col-span-full text-sm text-[#64748B]`}>
            {isEn ? "Loading…" : "Chargement…"}
          </p>
        ) : list.length === 0 ? (
          <p className={`${urbanist.className} col-span-full text-sm text-[#64748B]`}>
            {validationStatus !== "validated"
              ? isEn
                ? "Your profile is under review. Compatible companies will appear once PopSkills validates your account."
                : "Votre profil est en cours de validation. Les entreprises compatibles apparaîtront après validation PopSkills."
              : isEn
                ? "No companies to show yet. Complete your preferences to improve matching."
                : "Aucune entreprise à afficher pour le moment. Complétez vos préférences pour améliorer le matching."}
          </p>
        ) : (
          list.map((e) => (
            <article
              key={e.id}
              className={`${urbanist.className} col-span-1 row-span-1 flex h-[254px] w-full max-w-[265px] flex-col gap-3 rounded-2xl border border-[#EEF2FF] bg-white p-3 opacity-100 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_4px_12px_rgba(15,23,42,0.04)]`}
            >
              <div className="flex min-h-0 flex-1 flex-col items-center justify-center">
                <img
                  src={e.logoUrl}
                  alt=""
                  className="size-[77px] rounded-2xl border border-[#EEF2FF] object-cover"
                  width={77}
                  height={77}
                />
              </div>

              <div className="shrink-0 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xl font-semibold leading-[160%] text-[#0F172A]">{e.name}</p>
                  <span className="shrink-0 rounded-full bg-[var(--default-default,#F8FAFC)] px-2 py-0.5 text-xs font-medium leading-[134%] text-[#14415F]">
                    {isEn ? e.categoryLabelEn : e.categoryLabelFr}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium leading-[134%] text-[#64748B]">
                  <span className="inline-flex items-center gap-1">
                    <IconPin />
                    {e.location}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <IconBriefcase />
                    {isEn ? e.openRolesLabelEn : e.openRolesLabelFr}
                  </span>
                </div>
              </div>

              <div className="mt-auto shrink-0">
                <Link
                  href={`/${locale}/parcours/etudiant/entreprises/${e.id}`}
                  className={`${urbanist.className} inline-flex h-9 min-h-9 max-h-9 w-full items-center justify-center gap-2 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] py-2 pl-[14px] pr-[14px] text-sm font-medium leading-5 text-[#18181B]`}
                >
                  {isEn ? "View" : "Voir"}
                  <ArrowRightIcon />
                </Link>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
