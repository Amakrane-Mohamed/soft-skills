"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Manrope, Urbanist } from "next/font/google";
import { CompanyOnboardingSplitLayout } from "@/components/onboarding/company-onboarding-split-layout";
import { COMPANY_JOURNEY_TOTAL_STEPS } from "@/lib/onboarding/company-journey-copy";
import type { CompanyProfilePayload } from "@/lib/onboarding/company-types";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { signupPrimaryButtonClass } from "@/lib/auth-ui";

type Locale = "fr" | "en";

const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});
const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const copy = {
  fr: {
    stepLabel: (n: number, total: number) => `ÉTAPE ${n}/${total}`,
    title: "Tout est prêt !",
    subtitle: "Vérifiez vos informations avant de continuer",
    company: "Entreprise",
    recruiting: "Recrutement",
    contract: "Contrat",
    name: "Nom",
    siret: "SIRET",
    industry: "Secteur",
    size: "Taille",
    city: "Ville",
    roles: "Postes",
    skills: "Compétences",
    submitted: "Demande soumise — En attente de validation PopSkills",
    submittedHint: "Notre équipe examinera votre dossier et vous contactera sous 48h ouvrées.",
    back: "Précédent",
    continue: "Accéder au tableau de bord",
    saving: "Ouverture…",
  },
  en: {
    stepLabel: (n: number, total: number) => `STEP ${n}/${total}`,
    title: "All set!",
    subtitle: "Review your information before continuing",
    company: "Company",
    recruiting: "Recruitment",
    contract: "Contract",
    name: "Name",
    siret: "SIRET",
    industry: "Industry",
    size: "Size",
    city: "City",
    roles: "Roles",
    skills: "Skills",
    submitted: "Request submitted - Waiting for PopSkills validation",
    submittedHint: "Our team will review your file and contact you within 48 business hours.",
    back: "Previous",
    continue: "Go to dashboard",
    saving: "Opening…",
  },
} as const;

type Props = {
  locale: Locale;
  initialProfile: CompanyProfilePayload;
};

const STEP_INDEX = 4;

export function CompanyConfirmationFlow({ locale, initialProfile }: Props) {
  const t = copy[locale];
  const router = useRouter();
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const [saving, setSaving] = useState(false);

  async function onContinue() {
    setSaving(true);
    await supabase.auth.updateUser({
      data: {
        onboarding_current_path: "/parcours/entreprise",
      },
    });
    router.push(`/${locale}/parcours/entreprise`);
    router.refresh();
  }

  const roles = initialProfile.hiringRoles
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);

  return (
    <CompanyOnboardingSplitLayout
      locale={locale}
      activeStepIndex={STEP_INDEX}
      completedStepIndices={[0, 1, 2, 3]}
    >
      <div
        className={`${urbanist.className} w-full max-w-[660px] rounded-3xl border border-[#E8E8EA] bg-white p-6 shadow-[0_8px_30px_rgba(0,0,0,0.06)]`}
      >
        <p className="text-xs font-semibold uppercase leading-[134%] text-[#236EA0]">
          {t.stepLabel(STEP_INDEX + 1, COMPANY_JOURNEY_TOTAL_STEPS)}
        </p>
        <div className="mt-3 h-[4px] w-full overflow-hidden rounded-full bg-[#E2E8F0]" aria-hidden>
          <div
            className="h-full rounded-full"
            style={{
              width: `${((STEP_INDEX + 1) / COMPANY_JOURNEY_TOTAL_STEPS) * 100}%`,
              background: "linear-gradient(90deg, #14415E 0%, #1A6FA3 100%)",
            }}
          />
        </div>

        <div className="mt-6 flex items-start gap-3">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[linear-gradient(135deg,#047857_0%,#059669_100%)]">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M9.93694 15.4998C9.84766 15.1537 9.66728 14.8379 9.41456 14.5851C9.16184 14.3324 8.84601 14.152 8.49994 14.0628L2.36494 12.4808C2.26027 12.4511 2.16815 12.388 2.10255 12.3012C2.03696 12.2144 2.00146 12.1086 2.00146 11.9998C2.00146 11.891 2.03696 11.7851 2.10255 11.6983C2.16815 11.6115 2.26027 11.5485 2.36494 11.5188L8.49994 9.93576C8.84589 9.84657 9.16163 9.66633 9.41434 9.4138C9.66705 9.16127 9.84751 8.84565 9.93694 8.49976L11.5189 2.36476C11.5483 2.25968 11.6113 2.1671 11.6983 2.10116C11.7852 2.03521 11.8913 1.99951 12.0004 1.99951C12.1096 1.99951 12.2157 2.03521 12.3026 2.10116C12.3896 2.1671 12.4525 2.25968 12.4819 2.36476L14.0629 8.49976C14.1522 8.84583 14.3326 9.16166 14.5853 9.41438C14.838 9.6671 15.1539 9.84748 15.4999 9.93676L21.6349 11.5178C21.7404 11.5469 21.8335 11.6098 21.8998 11.6968C21.9661 11.7839 22.002 11.8903 22.002 11.9998C22.002 12.1092 21.9661 12.2156 21.8998 12.3027C21.8335 12.3898 21.7404 12.4527 21.6349 12.4818L15.4999 14.0628C15.1539 14.152 14.838 14.3324 14.5853 14.5851C14.3326 14.8379 14.1522 15.1537 14.0629 15.4998L12.4809 21.6348C12.4515 21.7398 12.3886 21.8324 12.3016 21.8984C12.2147 21.9643 12.1086 22 11.9994 22C11.8903 22 11.7842 21.9643 11.6973 21.8984C11.6103 21.8324 11.5473 21.7398 11.5179 21.6348L9.93694 15.4998Z"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path d="M20 3V7" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M22 5H18" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M4 17V19" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M5 18H3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <div>
            <h1 className={`${manrope.className} text-2xl font-bold leading-9 text-[#1E293B]`}>
              {t.title}
            </h1>
            <p className={`${manrope.className} mt-0.5 text-sm font-normal leading-[21px] text-[#64748B]`}>
              {t.subtitle}
            </p>
          </div>
        </div>

        <div className={`${manrope.className} mt-6 space-y-3`}>
          <section className="rounded-2xl bg-[#F8FAFC] p-5">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#E5F3FF]">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M4 14.6668V2.66683C4 2.31321 4.14048 1.97407 4.39052 1.72402C4.64057 1.47397 4.97971 1.3335 5.33333 1.3335H10.6667C11.0203 1.3335 11.3594 1.47397 11.6095 1.72402C11.8595 1.97407 12 2.31321 12 2.66683V14.6668H4Z" stroke="#2399D4" strokeWidth="1.33333" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M4.00016 8H2.66683C2.31321 8 1.97407 8.14048 1.72402 8.39052C1.47397 8.64057 1.3335 8.97971 1.3335 9.33333V13.3333C1.3335 13.687 1.47397 14.0261 1.72402 14.2761C1.97407 14.5262 2.31321 14.6667 2.66683 14.6667H4.00016" stroke="#2399D4" strokeWidth="1.33333" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M12 6H13.3333C13.687 6 14.0261 6.14048 14.2761 6.39052C14.5262 6.64057 14.6667 6.97971 14.6667 7.33333V13.3333C14.6667 13.687 14.5262 14.0261 14.2761 14.2761C14.0261 14.5262 13.687 14.6667 13.3333 14.6667H12" stroke="#2399D4" strokeWidth="1.33333" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M6.6665 4H9.33317" stroke="#2399D4" strokeWidth="1.33333" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M6.6665 6.6665H9.33317" stroke="#2399D4" strokeWidth="1.33333" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M6.6665 9.3335H9.33317" stroke="#2399D4" strokeWidth="1.33333" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M6.6665 12H9.33317" stroke="#2399D4" strokeWidth="1.33333" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </span>
              <p className={`${urbanist.className} text-sm font-bold leading-5 text-[#1E293B]`}>{t.company}</p>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-2 md:grid-cols-2">
              <p className="text-xs font-normal leading-[18px] text-[#64748B]"><span>{t.name}</span><br /><span className="text-sm font-medium leading-[21px] text-[#1E293B]">{initialProfile.companyName || "-"}</span></p>
              <p className="text-xs font-normal leading-[18px] text-[#64748B]"><span>{t.siret}</span><br /><span className="text-sm font-medium leading-[21px] text-[#1E293B]">{initialProfile.siret || "-"}</span></p>
              <p className="text-xs font-normal leading-[18px] text-[#64748B]"><span>{t.industry}</span><br /><span className="text-sm font-medium leading-[21px] text-[#1E293B]">{initialProfile.industry || "-"}</span></p>
              <p className="text-xs font-normal leading-[18px] text-[#64748B]"><span>{t.size}</span><br /><span className="text-sm font-medium leading-[21px] text-[#1E293B]">{initialProfile.size || "-"}</span></p>
              <p className="text-xs font-normal leading-[18px] text-[#64748B]"><span>{t.city}</span><br /><span className="text-sm font-medium leading-[21px] text-[#1E293B]">{initialProfile.city || "-"}</span></p>
            </div>
          </section>

          <section className="rounded-2xl bg-[#F8FAFC] p-5">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#ECFDF5]">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M8.00016 14.6668C11.6821 14.6668 14.6668 11.6821 14.6668 8.00016C14.6668 4.31826 11.6821 1.3335 8.00016 1.3335C4.31826 1.3335 1.3335 4.31826 1.3335 8.00016C1.3335 11.6821 4.31826 14.6668 8.00016 14.6668Z" stroke="#047857" strokeWidth="1.33333" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M8 12C10.2091 12 12 10.2091 12 8C12 5.79086 10.2091 4 8 4C5.79086 4 4 5.79086 4 8C4 10.2091 5.79086 12 8 12Z" stroke="#047857" strokeWidth="1.33333" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M7.99984 9.33317C8.73622 9.33317 9.33317 8.73622 9.33317 7.99984C9.33317 7.26346 8.73622 6.6665 7.99984 6.6665C7.26346 6.6665 6.6665 7.26346 6.6665 7.99984C6.6665 8.73622 7.26346 9.33317 7.99984 9.33317Z" stroke="#047857" strokeWidth="1.33333" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </span>
              <p className={`${urbanist.className} text-sm font-bold leading-5 text-[#1E293B]`}>{t.recruiting}</p>
            </div>
            <p className="mt-4 text-xs font-normal leading-[18px] text-[#64748B]"><span>{t.roles}</span><br /><span className="text-sm font-medium leading-[21px] text-[#1E293B]">{roles.join(", ") || "-"}</span></p>
            <div className="mt-3">
              <p className="text-xs font-normal leading-[18px] text-[#64748B]">{t.skills}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {initialProfile.hiringSoftSkills.length ? (
                  initialProfile.hiringSoftSkills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex h-[21px] items-center rounded-[888px] bg-[#ECFDF5] px-[10px] pt-[3px] text-[10px] font-semibold leading-[15px] text-[#047857]"
                    >
                      {skill}
                    </span>
                  ))
                ) : (
                  <span className="text-sm text-[#1E293B]">-</span>
                )}
              </div>
            </div>
          </section>

          <section className="rounded-2xl bg-[#F8FAFC] p-5">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFEDD1]">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M9.99984 1.3335H3.99984C3.64622 1.3335 3.30708 1.47397 3.05703 1.72402C2.80698 1.97407 2.6665 2.31321 2.6665 2.66683V13.3335C2.6665 13.6871 2.80698 14.0263 3.05703 14.2763C3.30708 14.5264 3.64622 14.6668 3.99984 14.6668H11.9998C12.3535 14.6668 12.6926 14.5264 12.9426 14.2763C13.1927 14.0263 13.3332 13.6871 13.3332 13.3335V4.66683L9.99984 1.3335Z" stroke="#CB8605" strokeWidth="1.33333" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M9.3335 1.3335V4.00016C9.3335 4.35378 9.47397 4.69292 9.72402 4.94297C9.97407 5.19302 10.3132 5.3335 10.6668 5.3335H13.3335" stroke="#CB8605" strokeWidth="1.33333" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M6 9.99984L7.33333 11.3332L10 8.6665" stroke="#CB8605" strokeWidth="1.33333" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </span>
              <p className={`${urbanist.className} text-sm font-bold leading-5 text-[#1E293B]`}>{t.contract}</p>
            </div>
            <div className="mt-4 flex items-center gap-2 text-[#9C6906]">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M8.47955 12.65C8.50171 12.7052 8.54023 12.7524 8.58995 12.7851C8.63968 12.8178 8.69821 12.8345 8.7577 12.833C8.81719 12.8314 8.8748 12.8117 8.92278 12.7765C8.97076 12.7413 9.00682 12.6923 9.02613 12.636L12.8178 1.55266C12.8365 1.50098 12.84 1.44504 12.8281 1.3914C12.8161 1.33776 12.7891 1.28864 12.7503 1.24978C12.7114 1.21092 12.6623 1.18393 12.6086 1.17197C12.555 1.16001 12.4991 1.16358 12.4474 1.18225L1.36405 4.97391C1.30775 4.99322 1.25871 5.02928 1.2235 5.07726C1.1883 5.12524 1.16861 5.18285 1.16709 5.24234C1.16556 5.30183 1.18228 5.36037 1.21498 5.41009C1.24768 5.45981 1.29481 5.49833 1.35005 5.5205L5.97588 7.3755C6.12211 7.43404 6.25498 7.5216 6.36646 7.63288C6.47794 7.74416 6.56573 7.87687 6.62455 8.023L8.47955 12.65Z" stroke="#CB8605" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M12.7484 1.25244L6.3667 7.63352" stroke="#CB8605" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <p className="text-sm font-medium leading-[21px]">{t.submitted}</p>
            </div>
            <p className="mt-1 text-xs font-normal leading-[18px] text-[#64748B]">{t.submittedHint}</p>
          </section>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Link
            href={`/${locale}/onboarding/entreprise/contrat`}
            className="inline-flex h-[52px] w-[125px] items-center justify-center gap-2 rounded-full border border-[#DEDEE0] bg-white px-4 py-[14px] text-base font-medium leading-6 text-[#18181B] transition hover:bg-[#F8FAFC]"
          >
            <span aria-hidden className="inline-flex h-4 w-4 items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M10.5303 2.96967C10.8232 3.26256 10.8232 3.73744 10.5303 4.03033L6.56066 8L10.5303 11.9697C10.8232 12.2626 10.8232 12.7374 10.5303 13.0303C10.2374 13.3232 9.76256 13.3232 9.46967 13.0303L4.96967 8.53033C4.67678 8.23744 4.67678 7.76256 4.96967 7.46967L9.46967 2.96967C9.76256 2.67678 10.2374 2.67678 10.5303 2.96967Z"
                  fill="#18181B"
                />
              </svg>
            </span>
            {t.back}
          </Link>
          <button
            type="button"
            disabled={saving}
            onClick={onContinue}
            className={`${signupPrimaryButtonClass} inline-flex !mt-0 h-[52px] !w-auto items-center justify-center gap-2 rounded-full bg-[#14415F] px-6 py-[14px] text-base font-medium leading-6`}
          >
            <span>{saving ? t.saving : t.continue}</span>
            {!saving ? (
              <span aria-hidden className="inline-flex h-4 w-4 items-center justify-center">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M5.46967 2.96967C5.76256 2.67678 6.23744 2.67678 6.53033 2.96967L11.0303 7.46967C11.3232 7.76256 11.3232 8.23744 11.0303 8.53033L6.53033 13.0303C6.23744 13.3232 5.76256 13.3232 5.46967 13.0303C5.17678 12.7374 5.17678 12.2626 5.46967 11.9697L9.43934 8L5.46967 4.03033C5.17678 3.73744 5.17678 3.26256 5.46967 2.96967Z"
                    fill="white"
                  />
                </svg>
              </span>
            ) : null}
          </button>
        </div>
      </div>
    </CompanyOnboardingSplitLayout>
  );
}
