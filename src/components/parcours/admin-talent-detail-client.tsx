"use client";

import type { ReactNode } from "react";
import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import type { AdminTalentDetail, AdminTalentStatus } from "@/lib/admin/admin-talent-types";

type Locale = "fr" | "en";

const copy: Record<
  Locale,
  {
    back: string;
    statusTitle: string;
    formation: string;
    account: string;
    funding: string;
    selectPlaceholder: string;
    appointments: string;
    reschedule: string;
    infosTitle: string;
    matching: string;
    softTitle: string;
    hardTitle: string;
    firstName: string;
    lastName: string;
    phone: string;
    email: string;
    employed: string;
    city: string;
    birth: string;
    sector: string;
    yes: string;
    no: string;
  }
> = {
  fr: {
    back: "Retour",
    statusTitle: "Gestion du profil",
    formation: "Statut formation",
    account: "Statut du compte",
    funding: "Statut du financement",
    selectPlaceholder: "Choisir le statut",
    appointments: "Rendez-vous",
    reschedule: "Reporter un rendez-vous",
    infosTitle: "Infos du talent",
    matching: "Matching",
    softTitle: "Softskills",
    hardTitle: "Hardskills",
    firstName: "Prénom",
    lastName: "Nom",
    phone: "Téléphone",
    email: "Email",
    employed: "Êtes vous en poste ?",
    city: "Ville de résidence",
    birth: "Date de naissance",
    sector: "Secteur préféré",
    yes: "Oui",
    no: "Non",
  },
  en: {
    back: "Back",
    statusTitle: "Profile management",
    formation: "Training status",
    account: "Account status",
    funding: "Funding status",
    selectPlaceholder: "Choose status",
    appointments: "Appointments",
    reschedule: "Reschedule an appointment",
    infosTitle: "Talent details",
    matching: "Matching",
    softTitle: "Soft skills",
    hardTitle: "Hard skills",
    firstName: "First name",
    lastName: "Last name",
    phone: "Phone",
    email: "Email",
    employed: "Currently employed?",
    city: "City of residence",
    birth: "Date of birth",
    sector: "Preferred sector",
    yes: "Yes",
    no: "No",
  },
};

function statusLabel(status: AdminTalentStatus, loc: Locale): string {
  switch (status) {
    case "valide":
      return loc === "en" ? "Approved" : "Validé";
    case "en_cours":
      return loc === "en" ? "In progress" : "En cours";
    case "refuse":
      return loc === "en" ? "Rejected" : "Refusé";
    default:
      return loc === "en" ? "Active" : "Actif";
  }
}

function IconBack16() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path
        d="M12.6667 8H3.33341"
        stroke="#1E293B"
        strokeWidth="1.33333"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8 12.6666L3.33333 7.99996L8 3.33329"
        stroke="#1E293B"
        strokeWidth="1.33333"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconEnvelope12() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path
        d="M10 2H2C1.44772 2 1 2.44772 1 3V9C1 9.55228 1.44772 10 2 10H10C10.5523 10 11 9.55228 11 9V3C11 2.44772 10.5523 2 10 2Z"
        stroke="#18181B"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11 3.5L6.515 6.35C6.36064 6.44671 6.18216 6.49801 6 6.49801C5.81784 6.49801 5.63936 6.44671 5.485 6.35L1 3.5"
        stroke="#18181B"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconPhone12() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path
        d="M10 5C10 7.4965 7.2305 10.0965 6.3005 10.8995C6.21386 10.9646 6.1084 10.9999 6 10.9999C5.8916 10.9999 5.78614 10.9646 5.6995 10.8995C4.7695 10.0965 2 7.4965 2 5C2 3.93913 2.42143 2.92172 3.17157 2.17157C3.92172 1.42143 4.93913 1 6 1C7.06087 1 8.07828 1.42143 8.82843 2.17157C9.57857 2.92172 10 3.93913 10 5Z"
        stroke="#18181B"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6 6.5C6.82843 6.5 7.5 5.82843 7.5 5C7.5 4.17157 6.82843 3.5 6 3.5C5.17157 3.5 4.5 4.17157 4.5 5C4.5 5.82843 5.17157 6.5 6 6.5Z"
        stroke="#18181B"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconMapPin13() {
  return (
    <svg width="13" height="13" viewBox="0 0 13 13" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M4.333 5.417C4.333 6.52 5.23 7.417 6.333 7.417C7.437 7.417 8.333 6.52 8.333 5.417C8.333 4.314 7.437 3.417 6.333 3.417C5.23 3.417 4.333 4.314 4.333 5.417ZM5.333 5.417C5.333 4.865 5.782 4.417 6.333 4.417C6.885 4.417 7.333 4.865 7.333 5.417C7.333 5.968 6.885 6.417 6.333 6.417C5.782 6.417 5.333 5.968 5.333 5.417Z"
        fill="#18181B"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M6.033 11.817C6.122 11.884 6.228 11.917 6.333 11.917C6.439 11.917 6.544 11.884 6.633 11.817C6.805 11.688 10.833 8.63 10.833 5.417C10.833 2.936 8.815 0.917 6.333 0.917C3.852 0.917 1.833 2.936 1.833 5.417C1.833 8.63 5.862 11.688 6.033 11.817ZM2.833 5.417C2.833 3.487 4.403 1.917 6.333 1.917C8.263 1.917 9.833 3.487 9.833 5.417C9.833 7.673 7.231 10.03 6.333 10.777C5.435 10.03 2.833 7.673 2.833 5.417Z"
        fill="#18181B"
      />
    </svg>
  );
}

function IconCalendar12() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path d="M4 1V3" stroke="#18181B" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8 1V3" stroke="#18181B" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M10 2H2C1.44772 2 1 2.44772 1 3V10C1 10.5523 1.44772 11 2 11H10C10.5523 11 11 10.5523 11 10V3C11 2.44772 10.5523 2 10 2Z"
        stroke="#18181B"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M1 5H11" stroke="#18181B" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconShield18() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path
        d="M15 9.74997C15 13.5 12.375 15.375 9.255 16.4625C9.09162 16.5178 8.91415 16.5152 8.7525 16.455C5.625 15.375 3 13.5 3 9.74997V4.49997C3 4.30106 3.07902 4.11029 3.21967 3.96964C3.36032 3.82899 3.55109 3.74997 3.75 3.74997C5.25 3.74997 7.125 2.84997 8.43 1.70997C8.58889 1.57422 8.79102 1.49963 9 1.49963C9.20898 1.49963 9.41111 1.57422 9.57 1.70997C10.8825 2.85747 12.75 3.74997 14.25 3.74997C14.4489 3.74997 14.6397 3.82899 14.7803 3.96964C14.921 4.11029 15 4.30106 15 4.49997V9.74997Z"
        stroke="#2399D4"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M6.75 9L8.25 10.5L11.25 7.5" stroke="#2399D4" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconCalendar18() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path d="M6 1.5V4.5" stroke="#2399D4" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 1.5V4.5" stroke="#2399D4" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M14.25 3H3.75C2.92157 3 2.25 3.67157 2.25 4.5V15C2.25 15.8284 2.92157 16.5 3.75 16.5H14.25C15.0784 16.5 15.75 15.8284 15.75 15V4.5C15.75 3.67157 15.0784 3 14.25 3Z"
        stroke="#2399D4"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M2.25 7.5H15.75" stroke="#2399D4" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconSelectChevron12() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M3.13263 5.02888C3.04707 4.92961 3 4.80291 3 4.67185C3 4.36983 3.24483 4.125 3.54685 4.125H8.45315C8.75517 4.125 9 4.36983 9 4.67185C9 4.80291 8.95293 4.92961 8.86737 5.02888L6.5994 7.66017C6.45692 7.82546 6.24952 7.92051 6.0313 7.92051H5.9687C5.75048 7.92051 5.54308 7.82546 5.4006 7.66017L3.13263 5.02888Z"
        fill="#71717A"
      />
    </svg>
  );
}

function IconClock12() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path
        d="M6 11C8.76142 11 11 8.76142 11 6C11 3.23858 8.76142 1 6 1C3.23858 1 1 3.23858 1 6C1 8.76142 3.23858 11 6 11Z"
        stroke="#64748B"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M6 3V6L8 7" stroke="#64748B" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function AdminMatchRing({ score, label }: { score: number; label: string }) {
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
              stroke="#2399D4"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={`${dash} ${c}`}
            />
          ) : null}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="text-lg font-bold text-[#1E293B]">{score}%</span>
        </div>
      </div>
      <span className="text-sm font-medium text-[#64748B]">{label}</span>
    </div>
  );
}

type StatusPillVariant = "success" | "warning" | "danger";

type StatusOption = { value: string; label: string; variant: StatusPillVariant };

/** Design tokens: h 27, 12px medium, lh 160%; width = text; list gap 4px → gap-1; full pill radius. */
const STATUS_PILL_BASE =
  "box-border inline-flex w-fit shrink-0 items-center justify-center rounded-full px-3 py-1.5 text-sm font-semibold leading-tight tracking-normal";

function statusPillVariantClass(variant: StatusPillVariant): string {
  switch (variant) {
    case "success":
      return "bg-[#ECFDF5] text-[#047857]";
    case "warning":
      return "bg-[#FFF1C6] text-[#B74906]";
    case "danger":
      return "bg-[#FFDFDF] text-[#C80D0D]";
  }
}

function statusPillClass(variant: StatusPillVariant): string {
  return `${STATUS_PILL_BASE} ${statusPillVariantClass(variant)}`;
}

function formationOptions(loc: Locale): StatusOption[] {
  if (loc === "en") {
    return [
      { value: "done", label: "Completed", variant: "success" },
      { value: "progress", label: "In progress", variant: "warning" },
      { value: "stopped", label: "Stopped", variant: "danger" },
    ];
  }
  return [
    { value: "done", label: "Complétée", variant: "success" },
    { value: "progress", label: "En cours", variant: "warning" },
    { value: "stopped", label: "Arrêté", variant: "danger" },
  ];
}

function accountOptions(loc: Locale): StatusOption[] {
  if (loc === "en") {
    return [
      { value: "approved", label: "Approved", variant: "success" },
      { value: "pending", label: "In progress", variant: "warning" },
      { value: "rejected", label: "Rejected", variant: "danger" },
    ];
  }
  return [
    { value: "approved", label: "Validé", variant: "success" },
    { value: "pending", label: "En cours", variant: "warning" },
    { value: "rejected", label: "Refusé", variant: "danger" },
  ];
}

function fundingOptions(loc: Locale): StatusOption[] {
  if (loc === "en") {
    return [
      { value: "granted", label: "Granted", variant: "success" },
      { value: "pending", label: "Pending", variant: "warning" },
      { value: "denied", label: "Denied", variant: "danger" },
    ];
  }
  return [
    { value: "granted", label: "Obtenu", variant: "success" },
    { value: "pending", label: "En attente", variant: "warning" },
    { value: "denied", label: "Refusé", variant: "danger" },
  ];
}

function ProfileStatusDropdown({
  label,
  placeholder,
  options,
  fieldId,
  initialValue,
  onPersist,
}: {
  label: string;
  placeholder: string;
  options: StatusOption[];
  fieldId: string;
  initialValue: string | null;
  onPersist?: (next: string) => Promise<void>;
}) {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState<string | null>(initialValue);

  useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    if (open) document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const selected = options.find((o) => o.value === value) ?? null;

  return (
    <div ref={rootRef} className="relative w-full">
      <span className="mb-2 block text-sm font-medium leading-[143%] text-[#18181B]" id={`${fieldId}-label`}>
        {label}
      </span>
      <button
        type="button"
        id={fieldId}
        aria-labelledby={`${fieldId}-label`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onClick={() => setOpen((o) => !o)}
        className="flex h-12 w-full items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-[#F1F5F9] px-3 text-left outline-none transition hover:bg-[#EEF2F6] focus-visible:ring-2 focus-visible:ring-[#2399D4]/35"
      >
        {selected ? (
          <span className={`min-w-0 max-w-full truncate ${statusPillClass(selected.variant)}`}>
            {selected.label}
          </span>
        ) : (
          <span className="truncate text-sm font-normal leading-5 text-[#71717A]">{placeholder}</span>
        )}
        <span
          className={`shrink-0 text-[#71717A] transition ${open ? "rotate-180" : ""}`}
          aria-hidden
        >
          <IconSelectChevron12 />
        </span>
      </button>
      {open ? (
        <ul
          id={listId}
          role="listbox"
          aria-labelledby={`${fieldId}-label`}
          className="absolute left-0 top-[calc(100%+6px)] z-50 flex w-full flex-col items-stretch gap-2 rounded-2xl border border-[#E2E8F0] bg-white p-3 shadow-[0px_2px_8px_0px_rgba(0,0,0,0.06),0px_8px_24px_rgba(15,23,42,0.08)]"
        >
          {options.map((opt) => (
            <li key={opt.value} role="none" className="w-full min-w-0">
              <button
                type="button"
                role="option"
                aria-selected={value === opt.value}
                className={`w-full text-left transition hover:brightness-[0.99] ${statusPillClass(opt.variant)} ${value === opt.value ? "ring-2 ring-[#2399D4]/35" : ""}`}
                onClick={() => {
                  const prev = value;
                  setValue(opt.value);
                  setOpen(false);
                  if (onPersist) {
                    void (async () => {
                      try {
                        await onPersist(opt.value);
                      } catch {
                        setValue(prev);
                      }
                    })();
                  }
                }}
              >
                {opt.label}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

type Props = { locale: string; detail: AdminTalentDetail };

function accountUiToApi(value: string): "validated" | "rejected" | "pending_validation" {
  if (value === "approved") return "validated";
  if (value === "rejected") return "rejected";
  return "pending_validation";
}

export function AdminTalentDetailClient({ locale, detail }: Props) {
  const loc: Locale = locale === "en" ? "en" : "fr";
  const t = copy[loc];
  const base = `/${locale}/parcours/admin/talents`;

  const persistAccountStatus = async (next: string) => {
    const res = await fetch("/api/admin/student-validation", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: detail.id, status: accountUiToApi(next) }),
    });
    if (!res.ok) {
      const body = (await res.json().catch(() => null)) as { error?: string } | null;
      throw new Error(body?.error ?? "save_failed");
    }
  };

  const metaItem = (icon: ReactNode, text: string) => (
    <span className="inline-flex items-center gap-1.5 text-sm font-normal leading-5 text-[#18181B]">
      <span className="shrink-0">{icon}</span>
      <span className="truncate">{text}</span>
    </span>
  );

  return (
    <div className="flex min-h-0 min-w-0 w-full flex-1 flex-col gap-6">
      <Link
        href={base}
        className="inline-flex w-fit items-center gap-2 rounded-lg outline-none ring-[#14415F] focus-visible:ring-2"
      >
        <span
          className="inline-flex size-[38px] shrink-0 items-center justify-center rounded-lg bg-white shadow-[0px_0px_0px_1px_rgba(203,213,225,0.5),0px_1px_3px_0px_rgba(20,65,94,0.08)]"
          aria-hidden
        >
          <IconBack16 />
        </span>
        <span className="text-base font-semibold leading-[150%] text-[#1E293B]">{t.back}</span>
      </Link>

      <section className="flex min-h-[112px] w-full flex-wrap items-center gap-4 rounded-2xl border border-[#E2E8F0] bg-white px-6 pb-4 pt-4 shadow-[0px_1px_5px_0px_rgba(203,213,225,0.5),0px_1px_2px_-1px_rgba(255,255,255,0.1)]">
        <img
          src={detail.avatarUrl}
          alt=""
          width={80}
          height={80}
          className="size-20 shrink-0 rounded-full object-cover"
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 gap-y-2">
            <h1 className="text-2xl font-bold leading-[134%] tracking-normal text-[#18181B]">
              {detail.firstName} {detail.lastName}
            </h1>
            <span className="inline-flex h-[22px] items-center gap-1.5 rounded-full bg-[#F1F5F9] py-0 pl-2 pr-2.5">
              <span className="size-1.5 shrink-0 rounded-full bg-[#047857]" aria-hidden />
              <span className="text-[10px] font-semibold leading-[15px] tracking-normal text-[#18181B]">
                {statusLabel(detail.status, loc)}
              </span>
            </span>
            <span className="inline-flex h-[22px] items-center gap-1.5 rounded-full bg-[#F1F5F9] px-2.5 text-[10px] font-semibold leading-[15px] text-[#18181B]">
              {detail.profileTag}
            </span>
          </div>
          <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
            {metaItem(<IconEnvelope12 />, detail.email)}
            {metaItem(<IconPhone12 />, detail.phone)}
            {metaItem(<IconMapPin13 />, detail.locationLine)}
            {metaItem(<IconCalendar12 />, detail.inscribedAtLabel)}
          </div>
        </div>
      </section>

      <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-[286px_minmax(0,1fr)] xl:gap-4">
        <div className="flex min-w-0 flex-col gap-8">
          <div className="flex w-full flex-col gap-8 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-[0px_1px_5px_0px_rgba(203,213,225,0.5),0px_1px_2px_-1px_rgba(255,255,255,0.1)]">
            <div className="flex items-center gap-2">
              <IconShield18 />
              <h2 className="text-sm font-bold leading-[21px] tracking-normal text-[#18181B]">{t.statusTitle}</h2>
            </div>
            <div className="flex flex-col gap-6">
              <ProfileStatusDropdown
                label={t.formation}
                placeholder={t.selectPlaceholder}
                options={formationOptions(loc)}
                fieldId="adm-tal-formation"
                initialValue="done"
              />
              <ProfileStatusDropdown
                label={t.account}
                placeholder={t.selectPlaceholder}
                options={accountOptions(loc)}
                fieldId="adm-tal-account"
                initialValue={detail.accountStatusValue ?? "pending"}
                onPersist={persistAccountStatus}
              />
              <ProfileStatusDropdown
                label={t.funding}
                placeholder={t.selectPlaceholder}
                options={fundingOptions(loc)}
                fieldId="adm-tal-funding"
                initialValue={null}
              />
            </div>
          </div>

          {detail.appointment ? (
            <div className="flex w-full flex-col gap-2 rounded-3xl border border-[#E2E8F0] bg-white p-4 shadow-sm">
              <div className="flex items-center gap-2">
                <IconCalendar18 />
                <h2 className="text-sm font-bold text-[#18181B]">{t.appointments}</h2>
              </div>
              <div className="flex w-full max-w-[254px] items-stretch gap-3.5 rounded-xl bg-[#F1F5F9] p-3">
                <div className="flex w-[68px] shrink-0 flex-col overflow-hidden rounded-lg bg-white shadow-[0px_0px_0px_1px_#CBD5E1,0px_1px_4px_0px_rgba(20,65,94,0.08)]">
                  <div className="flex flex-1 items-center justify-center py-2 text-xl font-bold leading-[30px] text-[#18181B]">
                    {detail.appointment.day}
                  </div>
                  <div className="bg-[#2399D4] px-1 py-0.5 text-center text-[10px] font-medium leading-[15px] text-white">
                    {detail.appointment.monthYear}
                  </div>
                </div>
                <div className="min-w-0 flex-1 py-0.5">
                  <p className="text-sm font-bold text-[#1E293B]">{detail.appointment.title}</p>
                  <div className="mt-1 flex items-center gap-1 text-xs font-normal leading-[18px] text-[#64748B]">
                    <IconClock12 />
                    {detail.appointment.time}
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="h-[52px] w-full max-w-[254px] rounded-xl border-2 border-[#E2E8F0] bg-white px-5 py-3.5 text-base font-medium leading-[160%] text-[#18181B] shadow-[0px_1px_2px_0px_rgba(15,23,42,0.06),0px_-2px_0px_0px_rgba(15,23,42,0.04)_inset,0px_0px_0px_1px_rgba(255,255,255,0.12)_inset] transition hover:bg-[#F8FAFC]"
              >
                {t.reschedule}
              </button>
            </div>
          ) : null}
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(260px,340px)] lg:items-start">
          <div className="min-w-0 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-[0px_1px_5px_0px_rgba(203,213,225,0.5)] sm:p-6">
          <h2 className="mb-4 text-base font-bold leading-tight text-[#14415F]">{t.infosTitle}</h2>
          <dl className="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">
            <div>
              <dt className="text-base font-medium leading-[160%] text-[#64748B]">{t.firstName}</dt>
              <dd className="mt-0.5 text-base font-medium leading-[160%] text-[#18181B]">{detail.firstName}</dd>
            </div>
            <div>
              <dt className="text-base font-medium leading-[160%] text-[#64748B]">{t.lastName}</dt>
              <dd className="mt-0.5 text-base font-medium leading-[160%] text-[#18181B]">{detail.lastName}</dd>
            </div>
            <div>
              <dt className="text-base font-medium leading-[160%] text-[#64748B]">{t.phone}</dt>
              <dd className="mt-0.5 text-base font-medium leading-[160%] text-[#18181B]">{detail.phone}</dd>
            </div>
            <div>
              <dt className="text-base font-medium leading-[160%] text-[#64748B]">{t.email}</dt>
              <dd className="mt-0.5 break-all text-base font-medium leading-[160%] text-[#18181B]">{detail.email}</dd>
            </div>
            <div>
              <dt className="text-base font-medium leading-[160%] text-[#64748B]">{t.employed}</dt>
              <dd className="mt-0.5 text-base font-medium leading-[160%] text-[#18181B]">
                {detail.employed ? t.yes : t.no}
              </dd>
            </div>
            <div>
              <dt className="text-base font-medium leading-[160%] text-[#64748B]">{t.city}</dt>
              <dd className="mt-0.5 text-base font-medium leading-[160%] text-[#18181B]">{detail.city}</dd>
            </div>
            <div>
              <dt className="text-base font-medium leading-[160%] text-[#64748B]">{t.birth}</dt>
              <dd className="mt-0.5 text-base font-medium leading-[160%] text-[#18181B]">{detail.birthDate}</dd>
            </div>
            <div>
              <dt className="text-base font-medium leading-[160%] text-[#64748B]">{t.sector}</dt>
              <dd className="mt-0.5 text-base font-medium leading-[160%] text-[#18181B]">{detail.preferredSector}</dd>
            </div>
          </dl>
          </div>

          <div className="flex min-w-0 flex-col gap-6 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0px_1px_5px_0px_rgba(203,213,225,0.5)]">
          <AdminMatchRing score={detail.matchScore} label={t.matching} />
          <div>
            <h3 className="text-base font-bold text-[#1E293B]">{t.softTitle}</h3>
            <ul className="mt-3 space-y-3">
              {detail.softSkills.length === 0 ? (
                <li className="text-sm text-[#64748B]">{loc === "en" ? "No soft-skill scores yet." : "Pas encore de scores soft skills."}</li>
              ) : (
                detail.softSkills.map((s) => (
                  <li key={s.label} className="flex items-center gap-2">
                    <span className="w-[100px] shrink-0 text-xs font-medium text-[#64748B]">{s.label}</span>
                    <div className="h-1.5 min-w-0 flex-1 rounded-full bg-[#E2E8F0]">
                      <div className="h-1.5 rounded-full bg-[#0F766E]" style={{ width: `${s.score}%` }} />
                    </div>
                    <span className="w-9 shrink-0 text-right text-xs font-bold leading-none text-[#0F766E]">
                      {s.score}%
                    </span>
                  </li>
                ))
              )}
            </ul>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1E293B]">{t.hardTitle}</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {detail.hardSkills.length === 0 ? (
                <span className="text-sm text-[#64748B]">{loc === "en" ? "No technical skills listed." : "Aucune compétence technique renseignée."}</span>
              ) : (
                detail.hardSkills.map((h) => (
                  <span
                    key={h}
                    className="rounded-full border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs font-medium text-[#334155]"
                  >
                    {h}
                  </span>
                ))
              )}
            </div>
          </div>
          </div>
        </div>
      </div>
    </div>
  );
}
