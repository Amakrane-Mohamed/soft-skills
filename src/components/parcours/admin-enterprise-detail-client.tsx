"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import type { AdminEnterpriseDetail, AdminEnterpriseStatus } from "@/lib/admin/admin-enterprise-types";
import { EnterpriseLogo } from "@/components/parcours/admin-enterprises-client";

type Locale = "fr" | "en";

const copy: Record<
  Locale,
  {
    back: string;
    statusTitle: string;
    contract: string;
    account: string;
    selectPlaceholder: string;
    infosTitle: string;
    companyName: string;
    contactRole: string;
    sector: string;
    hqAddress: string;
    vat: string;
    headcount: string;
    siret: string;
    contactEmail: string;
    naf: string;
    kbis: string;
    companyPhone: string;
    mainActivity: string;
  }
> = {
  fr: {
    back: "Retour",
    statusTitle: "Statut",
    contract: "Statut contrat",
    account: "Statut du compte",
    selectPlaceholder: "Choisir le statut",
    infosTitle: "Infos de l'entreprise",
    companyName: "Nom de l'entreprise",
    contactRole: "Fonction du contact",
    sector: "Secteur d'activité",
    hqAddress: "Adresse siège social",
    vat: "N°TVA",
    headcount: "Effectif de l'entreprise",
    siret: "Numéro de SIRET ou SIREN",
    contactEmail: "Email adresse",
    naf: "Code NAF",
    kbis: "K-Bis",
    companyPhone: "Téléphone entreprise",
    mainActivity: "Activité dominante",
  },
  en: {
    back: "Back",
    statusTitle: "Status",
    contract: "Contract status",
    account: "Account status",
    selectPlaceholder: "Choose status",
    infosTitle: "Company information",
    companyName: "Company name",
    contactRole: "Contact role",
    sector: "Industry sector",
    hqAddress: "Registered office address",
    vat: "VAT number",
    headcount: "Company size",
    siret: "SIRET or SIREN number",
    contactEmail: "Email address",
    naf: "NAF code",
    kbis: "K-Bis",
    companyPhone: "Company phone",
    mainActivity: "Main activity",
  },
};

function statusLabel(status: AdminEnterpriseStatus, loc: Locale): string {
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

type StatusPillVariant = "success" | "warning" | "danger";

/** General = contract + legacy; account = Validé / Refusé tones from admin UI spec */
type StatusPillPalette = "general" | "account";

type StatusOption = { value: string; label: string; variant: StatusPillVariant };

const STATUS_PILL_BASE_GENERAL =
  "box-border inline-flex w-fit shrink-0 items-center justify-center rounded-full px-3 py-1.5 text-sm font-semibold leading-tight tracking-normal";

const STATUS_PILL_BASE_ACCOUNT =
  "box-border inline-flex w-fit shrink-0 items-center justify-center rounded-full px-3 py-1.5 text-sm font-semibold leading-tight tracking-normal";

function statusPillVariantClass(variant: StatusPillVariant, palette: StatusPillPalette): string {
  if (palette === "account") {
    switch (variant) {
      case "success":
        return "bg-[#ECFDF5] text-[#064E3B]";
      case "warning":
        return "bg-[#FFF1C6] text-[#B74906]";
      case "danger":
        return "bg-[#FEF2F2] text-[#991B1B]";
    }
  }
  switch (variant) {
    case "success":
      return "bg-[#ECFDF5] text-[#047857]";
    case "warning":
      return "bg-[#FFF1C6] text-[#B74906]";
    case "danger":
      return "bg-[#FFDFDF] text-[#C80D0D]";
  }
}

function statusPillClass(variant: StatusPillVariant, palette: StatusPillPalette): string {
  const base = palette === "account" ? STATUS_PILL_BASE_ACCOUNT : STATUS_PILL_BASE_GENERAL;
  return `${base} ${statusPillVariantClass(variant, palette)}`;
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

function contractOptions(loc: Locale): StatusOption[] {
  if (loc === "en") {
    return [
      { value: "signed", label: "Signed", variant: "success" },
      { value: "review", label: "Under review", variant: "warning" },
      { value: "none", label: "No contract", variant: "danger" },
    ];
  }
  return [
    { value: "signed", label: "Signé", variant: "success" },
    { value: "review", label: "En révision", variant: "warning" },
    { value: "none", label: "Sans contrat", variant: "danger" },
  ];
}

function ProfileStatusDropdown({
  label,
  placeholder,
  options,
  fieldId,
  initialValue,
  pillPalette = "general",
  onPersist,
}: {
  label: string;
  placeholder: string;
  options: StatusOption[];
  fieldId: string;
  initialValue: string | null;
  pillPalette?: StatusPillPalette;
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
          <span className={`min-w-0 max-w-full truncate ${statusPillClass(selected.variant, pillPalette)}`}>
            {selected.label}
          </span>
        ) : (
          <span className="truncate text-sm font-normal leading-5 text-[#71717A]">{placeholder}</span>
        )}
        <span className={`shrink-0 text-[#71717A] transition ${open ? "rotate-180" : ""}`} aria-hidden>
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
                className={`w-full text-left transition hover:opacity-95 ${statusPillClass(opt.variant, pillPalette)} ${
                  value === opt.value ? "ring-2 ring-[#2399D4]/30 ring-offset-1 ring-offset-white" : ""
                }`}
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

type Props = { locale: string; detail: AdminEnterpriseDetail };

function contractUiToApi(value: string): "validated" | "rejected" | "pending_validation" {
  if (value === "signed") return "validated";
  if (value === "none") return "rejected";
  return "pending_validation";
}

function accountUiToApi(value: string): "validated" | "rejected" | "pending_validation" {
  if (value === "approved") return "validated";
  if (value === "rejected") return "rejected";
  return "pending_validation";
}

export function AdminEnterpriseDetailClient({ locale, detail }: Props) {
  const loc: Locale = locale === "en" ? "en" : "fr";
  const t = copy[loc];
  const base = `/${locale}/parcours/admin/entreprises`;

  const persistValidation = async (status: "validated" | "rejected" | "pending_validation") => {
    const res = await fetch("/api/admin/enterprise-validation", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: detail.id, status }),
    });
    if (!res.ok) {
      const body = (await res.json().catch(() => null)) as { error?: string } | null;
      throw new Error(body?.error ?? "save_failed");
    }
  };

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
        <EnterpriseLogo name={detail.name} domain={detail.domain} logoUrl={detail.logoUrl} pixelSize={80} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 gap-y-2">
            <h1 className="text-2xl font-bold leading-[134%] tracking-normal text-[#18181B]">{detail.name}</h1>
            <span className="inline-flex h-[22px] items-center gap-1.5 rounded-full bg-[#F1F5F9] py-0 pl-2 pr-2.5">
              <span className="size-1.5 shrink-0 rounded-full bg-[#047857]" aria-hidden />
              <span className="text-[10px] font-semibold leading-[15px] tracking-normal text-[#18181B]">
                {statusLabel(detail.status, loc)}
              </span>
            </span>
          </div>
          <div className="mt-3">
            <span className="inline-flex items-center gap-1.5 text-sm font-normal leading-5 text-[#18181B]">
              <span className="shrink-0">
                <IconCalendar12 />
              </span>
              <span className="truncate">{detail.inscribedAtLabel}</span>
            </span>
          </div>
        </div>
      </section>

      <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-[286px_minmax(0,805px)] xl:gap-4">
        <div className="box-border flex w-full max-w-[286px] shrink-0 flex-col gap-2.5 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-[0px_1px_5px_0px_rgba(203,213,225,0.5),0px_1px_2px_-1px_rgba(255,255,255,0.1)] max-xl:max-w-full max-xl:min-h-0 xl:min-h-[221px] xl:w-[286px]">
          <div className="flex shrink-0 items-center gap-2">
            <IconShield18 />
            <h2 className="text-sm font-bold leading-[21px] tracking-normal text-[#18181B]">{t.statusTitle}</h2>
          </div>
          <div className="flex flex-1 flex-col gap-2.5">
            <ProfileStatusDropdown
              label={t.contract}
              placeholder={t.selectPlaceholder}
              options={contractOptions(loc)}
              fieldId="adm-ent-contract"
              initialValue={detail.contractStatusValue ?? "review"}
              pillPalette="general"
              onPersist={async (next) => {
                await persistValidation(contractUiToApi(next));
              }}
            />
            <ProfileStatusDropdown
              label={t.account}
              placeholder={t.selectPlaceholder}
              options={accountOptions(loc)}
              fieldId="adm-ent-account"
              initialValue={detail.accountStatusValue ?? "pending"}
              pillPalette="account"
              onPersist={async (next) => {
                await persistValidation(accountUiToApi(next));
              }}
            />
          </div>
        </div>

        <div className="box-border flex w-full max-w-[805px] flex-col gap-4 rounded-2xl border border-[#E2E8F0] bg-white pt-6 pr-4 pb-4 pl-4 shadow-[0px_1px_5px_0px_rgba(203,213,225,0.5)] max-xl:min-h-0 xl:min-h-[581px]">
          <h2 className="shrink-0 text-base font-bold leading-tight text-[#14415F]">{t.infosTitle}</h2>
          <div className="box-border flex w-full max-w-[773px] flex-1 flex-col gap-4 rounded-2xl border border-[#E2E8F0] bg-white py-4 pl-6 pr-6 max-xl:min-h-0 xl:min-h-[512px]">
            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-base font-medium leading-[160%] text-[#64748B]">{t.companyName}</dt>
                <dd className="mt-1 align-middle text-base font-medium leading-[160%] text-[#18181B]">{detail.name}</dd>
              </div>
              <div>
                <dt className="text-base font-medium leading-[160%] text-[#64748B]">{t.siret}</dt>
                <dd className="mt-1 align-middle text-base font-medium leading-[160%] text-[#18181B]">{detail.siret}</dd>
              </div>
              <div>
                <dt className="text-base font-medium leading-[160%] text-[#64748B]">{t.contactRole}</dt>
                <dd className="mt-1 align-middle text-base font-medium leading-[160%] text-[#18181B]">{detail.contactRole}</dd>
              </div>
              <div>
                <dt className="text-base font-medium leading-[160%] text-[#64748B]">{t.contactEmail}</dt>
                <dd className="mt-1 break-all align-middle text-base font-medium leading-[160%] text-[#18181B]">
                  {detail.contactEmail}
                </dd>
              </div>
              <div>
                <dt className="text-base font-medium leading-[160%] text-[#64748B]">{t.sector}</dt>
                <dd className="mt-1 align-middle text-base font-medium leading-[160%] text-[#18181B]">{detail.sector}</dd>
              </div>
              <div>
                <dt className="text-base font-medium leading-[160%] text-[#64748B]">{t.naf}</dt>
                <dd className="mt-1 align-middle text-base font-medium leading-[160%] text-[#18181B]">{detail.nafCode}</dd>
              </div>
              <div>
                <dt className="text-base font-medium leading-[160%] text-[#64748B]">{t.hqAddress}</dt>
                <dd className="mt-1 align-middle text-base font-medium leading-[160%] text-[#18181B]">{detail.headquartersAddress}</dd>
              </div>
              <div>
                <dt className="text-base font-medium leading-[160%] text-[#64748B]">{t.kbis}</dt>
                <dd className="mt-1 align-middle text-base font-medium leading-[160%] text-[#18181B]">{detail.kbis}</dd>
              </div>
              <div>
                <dt className="text-base font-medium leading-[160%] text-[#64748B]">{t.vat}</dt>
                <dd className="mt-1 align-middle text-base font-medium leading-[160%] text-[#18181B]">{detail.vatNumber}</dd>
              </div>
              <div>
                <dt className="text-base font-medium leading-[160%] text-[#64748B]">{t.companyPhone}</dt>
                <dd className="mt-1 align-middle text-base font-medium leading-[160%] text-[#18181B]">{detail.companyPhone}</dd>
              </div>
              <div>
                <dt className="text-base font-medium leading-[160%] text-[#64748B]">{t.headcount}</dt>
                <dd className="mt-1 align-middle text-base font-medium leading-[160%] text-[#18181B]">{detail.headcountRange}</dd>
              </div>
              <div>
                <dt className="text-base font-medium leading-[160%] text-[#64748B]">{t.mainActivity}</dt>
                <dd className="mt-1 align-middle text-base font-medium leading-[160%] text-[#18181B]">{detail.mainActivity}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
