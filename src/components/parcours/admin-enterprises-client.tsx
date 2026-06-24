"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  adminEnterpriseTabCounts,
  type AdminEnterpriseRow,
  type AdminEnterpriseStatus,
} from "@/lib/admin/admin-enterprise-types";

type Tab = "all" | "pending" | "approved" | "rejected";

type Locale = "fr" | "en";

const copy: Record<
  Locale,
  {
    title: string;
    searchPlaceholder: string;
    tabs: { all: string; pending: string; approved: string; rejected: string };
    table: { company: string; city: string; phone: string };
    status: Record<AdminEnterpriseStatus, string>;
    showing: string;
    of: string;
    results: string;
    previous: string;
    next: string;
    empty: string;
  }
> = {
  fr: {
    title: "Entreprises",
    searchPlaceholder: "Rechercher...",
    tabs: {
      all: "Tous",
      pending: "En attente",
      approved: "Validés",
      rejected: "Refusés",
    },
    table: { company: "Entreprise", city: "Ville", phone: "Téléphone" },
    status: {
      en_cours: "En cours",
      valide: "Validé",
      refuse: "Refusé",
      actif: "Actif",
    },
    showing: "Affichage",
    of: "sur",
    results: "résultats",
    previous: "Précédent",
    next: "Suivant",
    empty: "Aucune entreprise ne correspond à votre recherche.",
  },
  en: {
    title: "Companies",
    searchPlaceholder: "Search...",
    tabs: {
      all: "All",
      pending: "Pending",
      approved: "Approved",
      rejected: "Rejected",
    },
    table: { company: "Company", city: "City", phone: "Phone" },
    status: {
      en_cours: "In progress",
      valide: "Approved",
      refuse: "Rejected",
      actif: "Active",
    },
    showing: "Showing",
    of: "of",
    results: "results",
    previous: "Previous",
    next: "Next",
    empty: "No companies match your search.",
  },
};

function IconSearch16() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M11.5 7C11.5 9.48528 9.48528 11.5 7 11.5C4.51472 11.5 2.5 9.48528 2.5 7C2.5 4.51472 4.51472 2.5 7 2.5C9.48528 2.5 11.5 4.51472 11.5 7ZM10.6792 11.7399C9.66322 12.5297 8.38653 13 7 13C3.68629 13 1 10.3137 1 7C1 3.68629 3.68629 1 7 1C10.3137 1 13 3.68629 13 7C13 8.38653 12.5297 9.66322 11.7399 10.6792L14.5303 13.4697C14.8232 13.7626 14.8232 14.2374 14.5303 14.5303C14.2374 14.8232 13.7626 14.8232 13.4697 14.5303L10.6792 11.7399Z"
        fill="#71717A"
      />
    </svg>
  );
}

/** Sort chevron points down (Entreprises table). */
function IconSortChevronDown() {
  return (
    <svg width="7" height="4" viewBox="0 0 7 4" fill="none" className="shrink-0 rotate-180" aria-hidden>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M6.42521 3.61271C6.24215 3.79576 5.94535 3.79576 5.76229 3.61271L3.28125 1.13166L0.800207 3.61271C0.617149 3.79576 0.320353 3.79576 0.137295 3.61271C-0.045763 3.42965 -0.045763 3.13285 0.137295 2.94979L2.94979 0.137294C3.13285 -0.0457636 3.42965 -0.0457635 3.61271 0.137295L6.42521 2.94979C6.60826 3.13285 6.60826 3.42965 6.42521 3.61271Z"
        fill="currentColor"
      />
    </svg>
  );
}

function IconRowChevron16() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M5.46967 13.0303C5.17678 12.7374 5.17678 12.2626 5.46967 11.9697L9.43934 8L5.46967 4.03033C5.17678 3.73744 5.17678 3.26256 5.46967 2.96967C5.76256 2.67678 6.23744 2.67678 6.53033 2.96967L11.0303 7.46967C11.3232 7.76256 11.3232 8.23744 11.0303 8.53033L6.53033 13.0303C6.23744 13.3232 5.76256 13.3232 5.46967 13.0303Z"
        fill="#71717A"
      />
    </svg>
  );
}

function IconSelectChevron() {
  return (
    <svg width="11" height="6" viewBox="0 0 11 6" fill="none" aria-hidden>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M0.21967 0.21967C0.512563 -0.0732233 0.987437 -0.0732233 1.28033 0.21967L5.25 4.18934L9.21967 0.21967C9.51256 -0.0732233 9.98744 -0.0732233 10.2803 0.21967C10.5732 0.512563 10.5732 0.987437 10.2803 1.28033L5.78033 5.78033C5.48744 6.07322 5.01256 6.07322 4.71967 5.78033L0.21967 1.28033C-0.0732233 0.987437 -0.0732233 0.512563 0.21967 0.21967Z"
        fill="#18181B"
      />
    </svg>
  );
}

function IconPaginationPrev() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10.5303 2.96967C10.8232 3.26256 10.8232 3.73744 10.5303 4.03033L6.56066 8L10.5303 11.9697C10.8232 12.2626 10.8232 12.7374 10.5303 13.0303C10.2374 13.3232 9.76256 13.3232 9.46967 13.0303L4.96967 8.53033C4.67678 8.23744 4.67678 7.76256 4.96967 7.46967L9.46967 2.96967C9.76256 2.67678 10.2374 2.67678 10.5303 2.96967Z"
        fill="#18181B"
      />
    </svg>
  );
}

function IconPaginationNext() {
  return (
    <svg width="6" height="11" viewBox="0 0 6 11" fill="none" aria-hidden>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M0.21967 10.2803C-0.0732233 9.98744 -0.0732234 9.51256 0.21967 9.21967L4.18934 5.25L0.21967 1.28033C-0.0732237 0.987437 -0.0732237 0.512563 0.219669 0.21967C0.512563 -0.0732231 0.987436 -0.0732232 1.28033 0.21967L5.78033 4.71967C6.07322 5.01256 6.07322 5.48744 5.78033 5.78033L1.28033 10.2803C0.987437 10.5732 0.512563 10.5732 0.21967 10.2803Z"
        fill="#18181B"
      />
    </svg>
  );
}

function statusBadgeClass(status: AdminEnterpriseStatus): string {
  switch (status) {
    case "valide":
      return "bg-[#ECFDF5] text-[#047857]";
    case "en_cours":
      return "bg-[#FFF1C6] text-[#B74906]";
    case "refuse":
      return "bg-[#FFDFDF] text-[#C80D0D]";
    default:
      return "border border-[#E4E4E7] bg-[#F4F4F5] text-[#64748B]";
  }
}

function visiblePageList(current: number, total: number): Array<number | "ellipsis"> {
  if (total <= 1) return [1];
  if (total <= 9) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const s = new Set<number>();
  s.add(1);
  s.add(2);
  s.add(3);
  s.add(total);
  s.add(total - 1);
  s.add(total - 2);
  for (let d = -1; d <= 1; d++) {
    const p = current + d;
    if (p >= 1 && p <= total) s.add(p);
  }
  const sorted = [...s].sort((a, b) => a - b);
  const out: Array<number | "ellipsis"> = [];
  for (let i = 0; i < sorted.length; i++) {
    const n = sorted[i]!;
    const prev = sorted[i - 1];
    if (i > 0 && typeof prev === "number" && n - prev > 1) {
      out.push("ellipsis");
    }
    out.push(n);
  }
  return out.filter((item, idx, arr) => !(item === "ellipsis" && arr[idx - 1] === "ellipsis"));
}

function avatarDisplayName(name: string): string {
  return name
    .replace(/\s+France\s+\d+$/i, "")
    .replace(/\s+\d+$/g, "")
    .trim()
    .slice(0, 40);
}

/** Brand logo then favicon then generated mark — skipped when domain is unknown. */
function enterpriseProfileImageSources(domain: string, name: string, logoUrl?: string): string[] {
  const sources: string[] = [];
  const uploaded = logoUrl?.trim() ?? "";
  if (uploaded.length > 0) sources.push(uploaded);

  const normalizedDomain = domain.trim().toLowerCase();
  if (normalizedDomain && normalizedDomain !== "example.com") {
    const d = encodeURIComponent(domain);
    sources.push(`https://logo.clearbit.com/${domain}`);
    sources.push(`https://www.google.com/s2/favicons?domain=${d}&sz=128`);
  }

  const label = encodeURIComponent(avatarDisplayName(name) || "Entreprise");
  sources.push(`https://ui-avatars.com/api/?name=${label}&size=128&background=E2E8F0&color=1E293B&bold=true`);
  return sources;
}

export function EnterpriseLogo({
  name,
  domain,
  logoUrl,
  pixelSize = 40,
}: {
  name: string;
  domain: string;
  /** Uploaded company logo from onboarding / profile */
  logoUrl?: string;
  /** 40 = list row, 80 = detail hero */
  pixelSize?: 40 | 80;
}) {
  const sources = useMemo(
    () => enterpriseProfileImageSources(domain, name, logoUrl),
    [domain, name, logoUrl],
  );
  const [srcIndex, setSrcIndex] = useState(0);
  const [showInitials, setShowInitials] = useState(false);

  const raw = avatarDisplayName(name);
  const parts = raw.split(/\s+/).filter(Boolean);
  const initials =
    parts.length >= 2
      ? `${parts[0]!.charAt(0)}${parts[1]!.charAt(0)}`.toUpperCase()
      : (raw.slice(0, 2).toUpperCase() || "?");

  const box = pixelSize === 80 ? "size-20 text-base" : "size-10 text-[11px]";

  const hasUploadedLogo = (logoUrl?.trim() ?? "").length > 0;
  const hasRealDomain = domain.trim().length > 0 && domain.trim().toLowerCase() !== "example.com";
  const useInitialsOnly = !hasUploadedLogo && !hasRealDomain;

  if (useInitialsOnly || showInitials || srcIndex >= sources.length) {
    return (
      <div
        className={`flex shrink-0 items-center justify-center rounded-full border border-[#E4E4E7] bg-gradient-to-br from-[#14415F] to-[#1A6FA3] font-semibold text-white ${box}`}
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      key={`${domain}-${srcIndex}`}
      src={sources[srcIndex]}
      alt=""
      width={pixelSize}
      height={pixelSize}
      className={`shrink-0 rounded-full border border-[#E4E4E7] bg-white object-cover ${box}`}
      onError={() => {
        if (srcIndex + 1 < sources.length) setSrcIndex((n) => n + 1);
        else setShowInitials(true);
      }}
      suppressHydrationWarning
    />
  );
}

export function AdminEnterprisesClient({ locale, rows }: { locale: string; rows: AdminEnterpriseRow[] }) {
  const loc: Locale = locale === "en" ? "en" : "fr";
  const t = copy[loc];
  const basePath = `/${locale}/parcours/admin/entreprises`;

  const allRows = useMemo(() => rows, [rows]);
  const counts = useMemo(() => adminEnterpriseTabCounts(allRows), [allRows]);

  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<Tab>("all");
  const [pageSize, setPageSize] = useState(10);
  const filterKey = `${tab}\0${query}\0${pageSize}`;
  const [pageState, setPageState] = useState({ filterKey, page: 1 });
  if (pageState.filterKey !== filterKey) {
    setPageState({ filterKey, page: 1 });
  }
  const setPage = (next: number | ((current: number) => number)) => {
    setPageState((prev) => {
      const current = prev.filterKey === filterKey ? prev.page : 1;
      const page = typeof next === "function" ? next(current) : next;
      return { filterKey, page };
    });
  };

  const filtered = useMemo(() => {
    let rows = allRows;
    if (tab === "pending") rows = rows.filter((r) => r.status === "en_cours");
    else if (tab === "approved") rows = rows.filter((r) => r.status === "valide");
    else if (tab === "rejected") rows = rows.filter((r) => r.status === "refuse");

    const q = query.trim().toLowerCase();
    if (q) {
      rows = rows.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.email.toLowerCase().includes(q) ||
          r.city.toLowerCase().includes(q) ||
          r.phone.replace(/\s/g, "").includes(q.replace(/\s/g, "")),
      );
    }
    return rows;
  }, [allRows, tab, query]);

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(pageState.page, totalPages);

  const pageRows = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page, pageSize]);

  const rangeStart = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const rangeEnd = Math.min(page * pageSize, total);
  const pages = visiblePageList(page, totalPages);

  const tableGridCols =
    "md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)_minmax(0,1fr)_auto] md:items-center md:gap-6";
  const tableGrid = `md:grid ${tableGridCols}`;

  return (
    <div className="flex min-h-0 min-w-0 w-full flex-1 flex-col gap-6">
      <h1 className="text-3xl font-bold leading-tight tracking-tight text-[#14415F]">{t.title}</h1>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex h-11 w-[280px] min-w-[116px] shrink-0 items-center gap-1 rounded-full border border-[#DEDEE0] bg-white px-3 shadow-[0px_0px_1px_0px_rgba(0,0,0,0.06),0px_1px_2px_0px_rgba(0,0,0,0.06),0px_2px_4px_0px_rgba(0,0,0,0.04)]">
          <IconSearch16 />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="min-w-0 flex-1 border-0 bg-transparent p-0 text-[14px] font-normal leading-5 tracking-normal text-[#18181B] outline-none placeholder:text-[#71717A]"
            aria-label={t.searchPlaceholder}
          />
        </div>

        <div className="inline-flex h-10 max-w-full shrink-0 flex-nowrap items-center gap-0.5 overflow-x-auto rounded-[28px] bg-[#F1F5F9] px-2 py-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {(
            [
              ["all", t.tabs.all, null],
              ["pending", t.tabs.pending, counts.pending],
              ["approved", t.tabs.approved, counts.approved],
              ["rejected", t.tabs.rejected, counts.rejected],
            ] as const
          ).map(([key, label, count]) => {
            const active = tab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`inline-flex h-8 items-center justify-center gap-1 rounded-full px-3 text-sm font-medium leading-[143%] transition ${
                  active
                    ? "bg-white text-[#18181B] shadow-[0px_2px_8px_0px_rgba(0,0,0,0.06)]"
                    : "text-[#71717A] hover:text-[#18181B]"
                }`}
              >
                <span>{label}</span>
                {count != null ? (
                  <span
                    className={`tabular-nums text-xs font-normal leading-[160%] ${active ? "text-[#18181B]" : "text-[#71717A]"}`}
                  >
                    {count}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      <div className="min-w-0 w-full overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white shadow-sm">
        <div
          className={`hidden border-b border-[#E4E4E7] bg-[#F9FAFB] px-6 py-3 text-xs font-semibold text-[#64748B] md:grid ${tableGridCols}`}
        >
          <div className="flex items-center gap-2">
            <span>{t.table.company}</span>
            <span className="text-[#64748B]">
              <IconSortChevronDown />
            </span>
          </div>
          <span>{t.table.city}</span>
          <span>{t.table.phone}</span>
          <span className="w-10 shrink-0 justify-self-end" aria-hidden />
        </div>

        <div className="min-w-0 divide-y divide-[#E4E4E7]">
          {pageRows.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-[#71717A]">{t.empty}</div>
          ) : (
            pageRows.map((row) => (
              <div
                key={row.id}
                className={`grid grid-cols-1 gap-3 px-5 py-4 sm:px-6 ${tableGrid}`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <EnterpriseLogo name={row.name} domain={row.domain} logoUrl={row.logoUrl} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold leading-snug text-[#18181B]">{row.name}</p>
                    <p className="truncate text-sm font-normal leading-snug text-[#71717A]">{row.email}</p>
                  </div>
                </div>
                <div className="text-sm font-medium leading-relaxed text-[#18181B]">{row.city}</div>
                <div className="min-w-0 text-sm font-medium leading-relaxed text-[#18181B]">{row.phone}</div>
                <div className="flex items-center justify-end gap-2">
                  <span
                    className={`inline-flex h-[27px] w-fit shrink-0 items-center justify-center rounded-full px-2.5 text-xs font-medium leading-[160%] ${statusBadgeClass(row.status)}`}
                  >
                    {t.status[row.status]}
                  </span>
                  <Link
                    href={`${basePath}/${row.id}`}
                    className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-[#71717A] transition hover:bg-[#F9FAFB]"
                    aria-label={row.name}
                  >
                    <IconRowChevron16 />
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <footer className="flex w-full min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-normal text-[#18181B]">{t.showing}</span>
          <label className="relative inline-flex h-10 min-w-[76px] cursor-pointer items-center rounded-lg border border-[#E4E4E7] bg-white px-3 pr-8 text-sm shadow-sm">
            <span className="pointer-events-none font-normal text-[#18181B]">
              {rangeStart}-{rangeEnd}
            </span>
            <select
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
              className="absolute inset-0 cursor-pointer opacity-0"
              aria-label="Page size"
            >
              {[10, 25, 50].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
            <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2">
              <IconSelectChevron />
            </span>
          </label>
          <span className="text-sm text-[#71717A]">
            {t.of} {total} {t.results}
          </span>
        </div>

        <nav className="flex flex-wrap items-center gap-1" aria-label="Pagination">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-2 text-sm font-medium text-[#18181B] transition hover:bg-[#F4F4F5] disabled:opacity-40"
          >
            <IconPaginationPrev />
            {t.previous}
          </button>
          {pages.map((item, idx) =>
            item === "ellipsis" ? (
              <span key={`e-${idx}`} className="px-2 text-sm text-[#71717A]">
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                onClick={() => setPage(item)}
                className={`min-h-9 min-w-9 rounded-md px-2 py-1.5 text-sm font-medium transition ${
                  page === item
                    ? "bg-[#F3F4F6] text-[#18181B]"
                    : "text-[#52525B] hover:bg-[#F4F4F5]"
                }`}
              >
                {item}
              </button>
            ),
          )}
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-2 text-sm font-medium text-[#18181B] transition hover:bg-[#F4F4F5] disabled:opacity-40"
          >
            {t.next}
            <IconPaginationNext />
          </button>
        </nav>
      </footer>
    </div>
  );
}
