"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Urbanist } from "next/font/google";
import { CompanyOnboardingSplitLayout } from "@/components/onboarding/company-onboarding-split-layout";
import { COMPANY_JOURNEY_TOTAL_STEPS } from "@/lib/onboarding/company-journey-copy";
import type { CompanyProfilePayload } from "@/lib/onboarding/company-types";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { signupPrimaryButtonClass } from "@/lib/auth-ui";

type Locale = "fr" | "en";

type CultureChoiceKey =
  | "adhocracy"
  | "clan"
  | "customer"
  | "hierarchical"
  | "market"
  | "objectives"
  | "innovation"
  | "creative";

const urbanist = Urbanist({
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
    cancel: string;
    continue: string;
    saving: string;
    options: {
      key: CultureChoiceKey;
      label: string;
      hint: string;
    }[];
  }
> = {
  fr: {
    stepLabel: (n, total) => `ÉTAPE ${n}/${total}`,
    title: "Culture d'entreprise",
    subtitle:
      "Ces informations nous aident à personnaliser votre profil d'entreprise sur PopSkills.",
    cancel: "Annuler",
    continue: "Continuer",
    saving: "Enregistrement…",
    options: [
      {
        key: "adhocracy",
        label: "ADHOCRACY",
        hint: "Accent mis sur l'innovation et l'expérimentation.",
      },
      {
        key: "clan",
        label: "CULTURE DES CLANS",
        hint: "Culture collaborative, centrée sur l'humain et l'entraide.",
      },
      {
        key: "customer",
        label: "AXÉE SUR LE CLIENT",
        hint: "Priorité à la satisfaction et à la fidélisation client.",
      },
      {
        key: "hierarchical",
        label: "HIÉRARCHIQUE",
        hint: "Processus structurés, stabilité et contrôle opérationnel.",
      },
      {
        key: "market",
        label: "AXÉE SUR LE MARCHÉ",
        hint: "Compétition, performance et résultats mesurables.",
      },
      {
        key: "objectives",
        label: "AXÉE SUR LES OBJECTIFS",
        hint: "Pilotage par objectifs, indicateurs et responsabilités claires.",
      },
      {
        key: "innovation",
        label: "INNOVATION",
        hint: "Valorise les idées nouvelles et l'amélioration continue.",
      },
      {
        key: "creative",
        label: "CREATIVE",
        hint: "Encourage la créativité et la prise d'initiative.",
      },
    ],
  },
  en: {
    stepLabel: (n, total) => `STEP ${n}/${total}`,
    title: "Company culture",
    subtitle:
      "This helps personalize your company profile on PopSkills.",
    cancel: "Cancel",
    continue: "Continue",
    saving: "Saving…",
    options: [
      {
        key: "adhocracy",
        label: "ADHOCRACY",
        hint: "Innovation-focused and comfortable with risk-taking.",
      },
      {
        key: "clan",
        label: "CLAN CULTURE",
        hint: "Collaborative and people-centered culture.",
      },
      {
        key: "customer",
        label: "CUSTOMER-ORIENTED",
        hint: "Strong focus on customer satisfaction and loyalty.",
      },
      {
        key: "hierarchical",
        label: "HIERARCHICAL",
        hint: "Structured processes, stability and control.",
      },
      {
        key: "market",
        label: "MARKET-DRIVEN",
        hint: "Competition, performance and measurable outcomes.",
      },
      {
        key: "objectives",
        label: "OBJECTIVES-DRIVEN",
        hint: "Clear goals, metrics and accountability.",
      },
      {
        key: "innovation",
        label: "INNOVATION",
        hint: "Encourages new ideas and continuous improvement.",
      },
      {
        key: "creative",
        label: "CREATIVE",
        hint: "Values creativity and initiative.",
      },
    ],
  },
};

type Props = {
  locale: Locale;
  initialProfile: CompanyProfilePayload;
};

const STEP_INDEX = 1;

export function CompanyCultureFlow({ locale, initialProfile }: Props) {
  const t = copy[locale];
  const router = useRouter();
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const [selected, setSelected] = useState<CultureChoiceKey | null>(
    (initialProfile.cultureType as CultureChoiceKey) || null,
  );
  const [hintKey, setHintKey] = useState<CultureChoiceKey | null>(null);
  const [saving, setSaving] = useState(false);

  async function onContinue() {
    setSaving(true);
    await supabase.auth.updateUser({
      data: {
        company_profile: {
          ...initialProfile,
          cultureType: selected ?? "",
        },
        onboarding_current_path: "/onboarding/entreprise/culture",
      },
    });
    setSaving(false);
    router.push(`/${locale}/onboarding/entreprise/recrutement`);
    router.refresh();
  }

  return (
    <CompanyOnboardingSplitLayout
      locale={locale}
      activeStepIndex={STEP_INDEX}
      completedStepIndices={[0]}
    >
      <div
        className={`${urbanist.className} w-full max-w-[660px] rounded-3xl border border-[#E8E8EA] bg-white p-6 shadow-[0_8px_30px_rgba(0,0,0,0.06)]`}
      >
        <div className="w-full">
          <p className="text-xs font-semibold uppercase leading-[134%] tracking-normal text-[#236EA0]">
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
          <p className="mt-2 text-base leading-[150%] text-[#52525B]">{t.subtitle}</p>

          <div className="mt-6 flex flex-col gap-3">
            {t.options.map((opt) => {
              const checked = selected === opt.key;
              return (
                <label
                  key={opt.key}
                  className="relative flex h-[52px] cursor-pointer items-center gap-4 rounded-[10px] border border-[#B8C8D8] px-4"
                >
                  <input
                    type="radio"
                    name="company-culture"
                    className="sr-only"
                    checked={checked}
                    onChange={() => setSelected(opt.key)}
                  />
                  <span
                    className={`inline-flex size-5 rounded-full border-2 ${checked ? "border-[#14415F]" : "border-[#B8C8D8]"}`}
                  >
                    {checked ? <span className="m-auto size-2 rounded-full bg-[#14415F]" /> : null}
                  </span>
                  <span className="text-base font-normal leading-[150%] text-[#111827]">
                    {opt.label}
                  </span>
                  <button
                    type="button"
                    onMouseEnter={() => setHintKey(opt.key)}
                    onMouseLeave={() => setHintKey(null)}
                    onFocus={() => setHintKey(opt.key)}
                    onBlur={() => setHintKey(null)}
                    className="ml-auto inline-flex size-5 items-center justify-center rounded-full border border-[#9CAFC3] text-xs text-[#6F86A0]"
                    aria-label="info"
                  >
                    i
                  </button>
                  {hintKey === opt.key ? (
                    <div className="absolute right-3 top-[-46px] z-20 rounded-lg bg-[#111827] px-3 py-2 text-xs text-white shadow-lg">
                      {opt.hint}
                    </div>
                  ) : null}
                </label>
              );
            })}
          </div>

          <div className="mt-6 pt-2 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Link
              href={`/${locale}/onboarding/entreprise/info`}
              className="inline-flex h-12 items-center justify-center rounded-full border border-[#E2E8F0] bg-white px-6 text-sm font-semibold text-[#14415F] transition hover:bg-[#F8FAFC]"
            >
              {t.cancel}
            </Link>
            <button
              type="button"
              disabled={!selected || saving}
              onClick={onContinue}
              className={`${signupPrimaryButtonClass} inline-flex !mt-0 h-[52px] !w-[125px] items-center justify-center gap-2 rounded-full px-4 py-[14px]`}
            >
              <span>{saving ? t.saving : t.continue}</span>
              {!saving ? <span aria-hidden className="text-lg leading-none">→</span> : null}
            </button>
          </div>
        </div>
      </div>
    </CompanyOnboardingSplitLayout>
  );
}
