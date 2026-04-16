"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Manrope, Urbanist } from "next/font/google";
import { CompanyOnboardingSplitLayout } from "@/components/onboarding/company-onboarding-split-layout";
import { COMPANY_JOURNEY_TOTAL_STEPS } from "@/lib/onboarding/company-journey-copy";
import type { CompanyProfilePayload } from "@/lib/onboarding/company-types";
import { recordEnterpriseContractSubmitted } from "@/lib/enterprise/contract-validation";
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

const copy: Record<
  Locale,
  {
    stepLabel: (n: number, total: number) => string;
    title: string;
    subtitle: string;
    infoTitle: string;
    infoBody: string;
    agreementA: string;
    agreementAHint: string;
    agreementB: string;
    agreementBHint: string;
    contractTitle: string;
    contractSubtitle: string;
    contractItems: string[];
    back: string;
    continue: string;
    saving: string;
  }
> = {
  fr: {
    stepLabel: (n, total) => `ÉTAPE ${n}/${total}`,
    title: "Contractualisation",
    subtitle:
      "Soumettez votre demande de contractualisation avec PopSkills. Notre équipe examinera votre dossier et vous contactera pour finaliser le partenariat.",
    infoTitle: "Validation par l'équipe PopSkills",
    infoBody:
      "Votre demande de contractualisation sera examinée par notre équipe. Vous recevrez une confirmation sous 48h ouvrées. En attendant, vous pouvez accéder à votre tableau de bord.",
    agreementA: "Je souhaite soumettre une demande de contractualisation avec PopSkills *",
    agreementAHint:
      "Votre demande de partenariat avec PopSkills sera vérifiée par notre équipe avant validation.",
    agreementB: "Consentement au traitement des données *",
    agreementBHint:
      "J'accepte que les données saisies soient utilisées dans le cadre du recrutement et du matching de compétences.",
    contractTitle: "Contrat PopSkills",
    contractSubtitle: "Partenariat formation & recrutement",
    contractItems: [
      "Prise en charge des formations soft skills de vos candidats",
      "Accès au matching candidat-entreprise basé sur les compétences",
      "Suivi des parcours et validation des acquis",
      "Publication d'offres d'emploi dédiées",
    ],
    back: "Précédent",
    continue: "Continuer",
    saving: "Enregistrement…",
  },
  en: {
    stepLabel: (n, total) => `STEP ${n}/${total}`,
    title: "Contracting",
    subtitle:
      "Submit your contracting request with PopSkills. Our team will review your file and contact you to finalize the partnership.",
    infoTitle: "Validation by PopSkills team",
    infoBody:
      "Your request will be reviewed by our team. You will receive confirmation within 48 business hours. In the meantime, you can access your dashboard.",
    agreementA: "I want to submit a contracting request with PopSkills *",
    agreementAHint:
      "Your partnership request will be checked by our team before approval.",
    agreementB: "Data processing consent *",
    agreementBHint:
      "I agree that the entered data may be used for recruitment and skills matching.",
    contractTitle: "PopSkills Contract",
    contractSubtitle: "Training & recruitment partnership",
    contractItems: [
      "Coverage of soft-skills training for your candidates",
      "Access to competency-based candidate-company matching",
      "Journey monitoring and skills validation",
      "Publication of dedicated job offers",
    ],
    back: "Previous",
    continue: "Continue",
    saving: "Saving…",
  },
};

type Props = {
  locale: Locale;
  initialProfile: CompanyProfilePayload;
};

const STEP_INDEX = 3;

export function CompanyContractFlow({ locale, initialProfile }: Props) {
  const t = copy[locale];
  const router = useRouter();
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const [agreementA, setAgreementA] = useState(true);
  const [agreementB, setAgreementB] = useState(true);
  const [saving, setSaving] = useState(false);

  async function onContinue() {
    if (!agreementA || !agreementB) return;
    setSaving(true);
    const { data: sessionData } = await supabase.auth.updateUser({
      data: {
        company_profile: {
          ...initialProfile,
        },
        onboarding_current_path: "/onboarding/entreprise/confirmation",
      },
    });
    const uid = sessionData.user?.id;
    if (uid) {
      await recordEnterpriseContractSubmitted(supabase, uid);
    }
    setSaving(false);
    router.push(`/${locale}/onboarding/entreprise/confirmation`);
    router.refresh();
  }

  const canContinue = agreementA && agreementB && !saving;

  return (
    <CompanyOnboardingSplitLayout
      locale={locale}
      activeStepIndex={STEP_INDEX}
      completedStepIndices={[0, 1, 2]}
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

        <h1 className="mt-6 text-2xl font-bold leading-[134%] text-[#18181B]">{t.title}</h1>
        <p className="mt-2 text-base font-normal leading-[150%] text-[#18181B]">
          {t.subtitle}
        </p>

        <div className="mt-6 h-[89px] w-full max-w-[580px] rounded-[8px] border border-[#F9920740] bg-[#FFF7ED] px-[14px] pt-[14px]">
          <div className="flex items-start gap-[10px]">
            <span aria-hidden className="mt-[2px] inline-flex h-4 w-4 items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                <g clipPath="url(#clip0_contract_warn)">
                  <path
                    d="M7.99992 14.6668C11.6818 14.6668 14.6666 11.6821 14.6666 8.00016C14.6666 4.31826 11.6818 1.3335 7.99992 1.3335C4.31802 1.3335 1.33325 4.31826 1.33325 8.00016C1.33325 11.6821 4.31802 14.6668 7.99992 14.6668Z"
                    stroke="#F99207"
                    strokeWidth="1.33333"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M8 4V8L10.6667 9.33333"
                    stroke="#F99207"
                    strokeWidth="1.33333"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>
                <defs>
                  <clipPath id="clip0_contract_warn">
                    <rect width="16" height="16" fill="white" />
                  </clipPath>
                </defs>
              </svg>
            </span>
            <div>
              <p className={`${manrope.className} text-sm font-semibold leading-[21px] text-[#B74906]`}>
                {t.infoTitle}
              </p>
              <p className={`${manrope.className} mt-0.5 text-xs font-normal leading-[18px] text-[#B74906]`}>
                {t.infoBody}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={agreementA}
              onChange={(e) => setAgreementA(e.target.checked)}
              className="sr-only"
            />
            <span
              className={`mt-0.5 inline-flex h-[22px] w-[22px] items-center justify-center rounded-[4px] border-2 ${
                agreementA ? "border-[#14415E] bg-[#14415E]" : "border-[#94A3B8] bg-white"
              }`}
            >
              {agreementA ? (
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <g clipPath="url(#clip0_check_a)">
                    <path
                      d="M7.00008 12.8332C10.2217 12.8332 12.8334 10.2215 12.8334 6.99984C12.8334 3.77818 10.2217 1.1665 7.00008 1.1665C3.77842 1.1665 1.16675 3.77818 1.16675 6.99984C1.16675 10.2215 3.77842 12.8332 7.00008 12.8332Z"
                      stroke="white"
                      strokeWidth="1.16667"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M5.25 7.00016L6.41667 8.16683L8.75 5.8335"
                      stroke="white"
                      strokeWidth="1.16667"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </g>
                  <defs>
                    <clipPath id="clip0_check_a">
                      <rect width="14" height="14" fill="white" />
                    </clipPath>
                  </defs>
                </svg>
              ) : null}
            </span>
            <span className={manrope.className}>
              <span className="block text-sm font-medium leading-[21px] text-[#18181B]">
                {t.agreementA}
              </span>
              <span className="mt-0.5 block text-xs font-normal leading-[18px] text-[#64748B]">
                {t.agreementAHint}
              </span>
            </span>
          </label>

          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={agreementB}
              onChange={(e) => setAgreementB(e.target.checked)}
              className="sr-only"
            />
            <span
              className={`mt-0.5 inline-flex h-[22px] w-[22px] items-center justify-center rounded-[4px] border-2 ${
                agreementB ? "border-[#14415E] bg-[#14415E]" : "border-[#94A3B8] bg-white"
              }`}
            >
              {agreementB ? (
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <g clipPath="url(#clip0_check_b)">
                    <path
                      d="M7.00008 12.8332C10.2217 12.8332 12.8334 10.2215 12.8334 6.99984C12.8334 3.77818 10.2217 1.1665 7.00008 1.1665C3.77842 1.1665 1.16675 3.77818 1.16675 6.99984C1.16675 10.2215 3.77842 12.8332 7.00008 12.8332Z"
                      stroke="white"
                      strokeWidth="1.16667"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M5.25 7.00016L6.41667 8.16683L8.75 5.8335"
                      stroke="white"
                      strokeWidth="1.16667"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </g>
                  <defs>
                    <clipPath id="clip0_check_b">
                      <rect width="14" height="14" fill="white" />
                    </clipPath>
                  </defs>
                </svg>
              ) : null}
            </span>
            <span className={manrope.className}>
              <span className="block text-sm font-medium leading-[21px] text-[#18181B]">
                {t.agreementB}
              </span>
              <span className="mt-0.5 block text-xs font-normal leading-[18px] text-[#64748B]">
                {t.agreementBHint}
              </span>
            </span>
          </label>
        </div>

        <div className="mt-6 h-[241.59375px] w-full max-w-[580px] rounded-2xl bg-[linear-gradient(135deg,#14415E_0%,#135279_50%,#1A6FA3_100%)] p-6 text-white">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFFFFF1F]">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M15 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V7L15 2Z"
                  stroke="white"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M14 2V6C14 6.53043 14.2107 7.03914 14.5858 7.41421C14.9609 7.78929 15.4696 8 16 8H20"
                  stroke="white"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M9 15L11 17L15 13"
                  stroke="white"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <div className={manrope.className}>
              <p className="text-[18px] font-bold leading-[27px]">{t.contractTitle}</p>
              <p className="text-xs font-normal leading-[18px] text-white/80">{t.contractSubtitle}</p>
            </div>
          </div>

          <ul className={`${manrope.className} mt-5 space-y-2.5`}>
            {t.contractItems.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="mt-[2px] inline-flex h-4 w-4 items-center justify-center">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <g clipPath="url(#clip0_contract_item)">
                      <path
                        d="M7.99992 14.6668C11.6818 14.6668 14.6666 11.6821 14.6666 8.00016C14.6666 4.31826 11.6818 1.3335 7.99992 1.3335C4.31802 1.3335 1.33325 4.31826 1.33325 8.00016C1.33325 11.6821 4.31802 14.6668 7.99992 14.6668Z"
                        stroke="#6EE7B7"
                        strokeWidth="1.33333"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M6 7.99984L7.33333 9.33317L10 6.6665"
                        stroke="#6EE7B7"
                        strokeWidth="1.33333"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </g>
                    <defs>
                      <clipPath id="clip0_contract_item">
                        <rect width="16" height="16" fill="white" />
                      </clipPath>
                    </defs>
                  </svg>
                </span>
                <span className="text-sm font-normal leading-[22.4px]">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Link
            href={`/${locale}/onboarding/entreprise/recrutement`}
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
            disabled={!canContinue}
            onClick={onContinue}
            className={`${signupPrimaryButtonClass} inline-flex !mt-0 h-[52px] !w-[125px] items-center justify-center gap-2 rounded-full bg-[#14415F] px-4 py-[14px] text-base font-medium leading-6`}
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
