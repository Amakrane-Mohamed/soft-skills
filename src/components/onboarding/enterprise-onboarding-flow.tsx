"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Onest, Urbanist } from "next/font/google";
import {
  EnterpriseAuditSteps,
  validateEnterpriseStep,
} from "@/components/onboarding/enterprise-audit-steps";
import {
  ENT_PART1,
  ENT_PART2,
  ENT_PART3,
  ENT_PART4,
  ENT_PART5,
  ENT_PART6,
  ENT_PART7,
  ENT_PART8,
} from "@/lib/assessments/enterprise-audit-data";
import {
  ONBOARDING_CONTENT_SHELL,
} from "@/components/onboarding/onboarding-layout";
import {
  DEFAULT_ENTERPRISE_STATE,
  getEnterpriseQuestionCount,
  getEnterpriseQuestionPage,
} from "@/lib/onboarding/enterprise-data";
import {
  persistEnterpriseState,
  readLocalEnterpriseState,
  writeLocalEnterpriseState,
} from "@/lib/onboarding/enterprise-storage";
import {
  computeEnterpriseIntelligence,
  computeEnterpriseScore,
} from "@/lib/matching/enterprise-score";
import type {
  EnterpriseOnboardingState,
  EnterpriseOnboardingStepKey,
  Locale,
} from "@/lib/onboarding/types";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
});

const onest = Onest({
  subsets: ["latin"],
  weight: ["700"],
  display: "swap",
});

type Props = {
  locale: Locale;
  step: EnterpriseOnboardingStepKey;
};

const AUDIT_STEPS: EnterpriseOnboardingStepKey[] = [
  "identification",
  "culture",
  "recrutement",
  "soft-skills",
  "matching",
  "formation",
  "integration",
  "popskills",
];

const NEXT_STEP: Record<EnterpriseOnboardingStepKey, EnterpriseOnboardingStepKey | null> = {
  welcome: "identification",
  identification: "culture",
  culture: "recrutement",
  recrutement: "soft-skills",
  "soft-skills": "matching",
  matching: "formation",
  formation: "integration",
  integration: "popskills",
  popskills: "resultats",
  resultats: null,
};

const PREV_STEP: Record<EnterpriseOnboardingStepKey, EnterpriseOnboardingStepKey | null> = {
  welcome: null,
  identification: "welcome",
  culture: "identification",
  recrutement: "culture",
  "soft-skills": "recrutement",
  matching: "soft-skills",
  formation: "matching",
  integration: "formation",
  popskills: "integration",
  resultats: "popskills",
};

function pathFor(step: EnterpriseOnboardingStepKey) {
  return `/onboarding/entreprise/${step}`;
}

function stepLabel(step: EnterpriseOnboardingStepKey, locale: Locale) {
  const parts: Record<string, { titleFr: string; titleEn: string }> = {
    identification: ENT_PART1,
    culture: ENT_PART2,
    recrutement: ENT_PART3,
    "soft-skills": ENT_PART4,
    matching: ENT_PART5,
    formation: ENT_PART6,
    integration: ENT_PART7,
    popskills: ENT_PART8,
  };
  const part = parts[step];
  if (!part) return step;
  return locale === "en" ? part.titleEn : part.titleFr;
}

function MacroStepIndicator({
  status,
  number,
}: {
  status: "done" | "current" | "upcoming";
  number: number;
}) {
  if (status === "done") {
    return (
      <span className="inline-flex size-6 items-center justify-center rounded-full border border-white bg-white text-[#14415F]">
        <svg width="11" height="9" viewBox="0 0 11 9" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
          <path
            d="M1 4.5L4 7.5L10 1.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    );
  }
  return (
    <span
      className={`inline-flex size-6 items-center justify-center rounded-full border ${
        status === "current"
          ? "border-white bg-white text-[#14415F]"
          : "border-white/30 bg-transparent text-white/70"
      }`}
    >
      <span
        className={`${urbanist.className} text-[10px] leading-[134%] ${status === "current" ? "font-medium" : "font-normal"}`}
      >
        {number}
      </span>
    </span>
  );
}

const WELCOME_STEPS = [
  { part: ENT_PART1, subtitleFr: "Identité & secteur", subtitleEn: "Identity & sector" },
  { part: ENT_PART2, subtitleFr: "Valeurs & management", subtitleEn: "Values & management" },
  { part: ENT_PART3, subtitleFr: "Besoins RH", subtitleEn: "HR needs" },
  { part: ENT_PART4, subtitleFr: "Compétences clés", subtitleEn: "Key skills" },
  { part: ENT_PART5, subtitleFr: "Ouverture profils", subtitleEn: "Profile openness" },
  { part: ENT_PART6, subtitleFr: "Formation", subtitleEn: "Training" },
  { part: ENT_PART7, subtitleFr: "Intégration", subtitleEn: "Integration" },
  { part: ENT_PART8, subtitleFr: "Pop'Skills", subtitleEn: "Pop'Skills" },
] as const;

export function EnterpriseOnboardingFlow({ locale, step }: Props) {
  const router = useRouter();
  const [state, setState] = useState<EnterpriseOnboardingState>(DEFAULT_ENTERPRISE_STATE);
  const [isHydrated, setHydrated] = useState(false);

  const t = useMemo(
    () => ({
      back: locale === "fr" ? "Retour" : "Back",
      continue: locale === "fr" ? "Continuer" : "Continue",
      finish: locale === "fr" ? "Terminer" : "Finish",
      welcome: {
        title:
          locale === "fr"
            ? "Bienvenue dans l'audit entreprise Pop'Skills"
            : "Welcome to the Pop'Skills company audit",
        subtitle:
          locale === "fr"
            ? "8 étapes pour comprendre votre culture, vos besoins RH et votre maturité soft-skills."
            : "8 steps to understand your culture, HR needs and soft-skills maturity.",
        skip: locale === "fr" ? "Passer" : "Skip",
        letsGo: locale === "fr" ? "C'est parti" : "Let's go",
      },
    }),
    [locale],
  );

  const macroIndex = AUDIT_STEPS.indexOf(step);

  useEffect(() => {
    setState(readLocalEnterpriseState());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    let cancelled = false;
    void (async () => {
      const supabase = createSupabaseBrowserClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (cancelled || !user?.email) return;
      setState((prev) => {
        if (prev.identification.contactEmail.trim()) return prev;
        return {
          ...prev,
          identification: { ...prev.identification, contactEmail: user.email ?? "" },
        };
      });
    })();
    return () => {
      cancelled = true;
    };
  }, [isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    writeLocalEnterpriseState(state);
    const timer = window.setTimeout(() => {
      void persistEnterpriseState(state);
    }, 800);
    return () => window.clearTimeout(timer);
  }, [isHydrated, state]);

  const updateState = useCallback((patch: Partial<EnterpriseOnboardingState>) => {
    setState((prev) => ({ ...prev, ...patch }));
  }, []);

  const canContinue = useMemo(() => {
    if (AUDIT_STEPS.includes(step)) {
      return validateEnterpriseStep(step, state);
    }
    if (step === "resultats") return true;
    return true;
  }, [state, step]);

  function goTo(nextStep: EnterpriseOnboardingStepKey) {
    updateState({ currentPath: pathFor(nextStep) });
    router.push(`/${locale}${pathFor(nextStep)}`);
  }

  function handleBack() {
    const questionPage = getEnterpriseQuestionPage(step, state);
    if (questionPage > 0) {
      if (step === "soft-skills") {
        updateState({
          softSkills: { ...state.softSkills, softSkillsPage: questionPage - 1 },
        });
      } else if (step === "identification") {
        updateState({
          identification: { ...state.identification, questionPage: questionPage - 1 },
        });
      } else if (step === "culture") {
        updateState({ culture: { ...state.culture, questionPage: questionPage - 1 } });
      } else if (step === "recrutement") {
        updateState({
          recruitment: { ...state.recruitment, questionPage: questionPage - 1 },
        });
      } else if (step === "matching") {
        updateState({ matching: { ...state.matching, questionPage: questionPage - 1 } });
      } else if (step === "formation") {
        updateState({ training: { ...state.training, questionPage: questionPage - 1 } });
      } else if (step === "integration") {
        updateState({
          integration: { ...state.integration, questionPage: questionPage - 1 },
        });
      } else if (step === "popskills") {
        updateState({ popskills: { ...state.popskills, questionPage: questionPage - 1 } });
      }
      return;
    }
    const prev = PREV_STEP[step];
    if (prev) goTo(prev);
  }

  function advanceQuestionPage() {
    const questionPage = getEnterpriseQuestionPage(step, state);
    const lastIndex = getEnterpriseQuestionCount(step) - 1;
    if (questionPage >= lastIndex) return false;

    if (step === "soft-skills") {
      updateState({
        softSkills: { ...state.softSkills, softSkillsPage: questionPage + 1 },
      });
    } else if (step === "identification") {
      updateState({
        identification: { ...state.identification, questionPage: questionPage + 1 },
      });
    } else if (step === "culture") {
      updateState({ culture: { ...state.culture, questionPage: questionPage + 1 } });
    } else if (step === "recrutement") {
      updateState({
        recruitment: { ...state.recruitment, questionPage: questionPage + 1 },
      });
    } else if (step === "matching") {
      updateState({ matching: { ...state.matching, questionPage: questionPage + 1 } });
    } else if (step === "formation") {
      updateState({ training: { ...state.training, questionPage: questionPage + 1 } });
    } else if (step === "integration") {
      updateState({
        integration: { ...state.integration, questionPage: questionPage + 1 },
      });
    } else if (step === "popskills") {
      updateState({ popskills: { ...state.popskills, questionPage: questionPage + 1 } });
    }
    return true;
  }

  function handleNext() {
    if (step === "soft-skills") {
      if (state.softSkills.softSkillsPage === 0) {
        updateState({
          softSkills: {
            ...state.softSkills,
            softSkillsPage: 1,
            rankedPrioritySoftSkills: [...state.softSkills.selectedSoftSkills],
          },
        });
        return;
      }
      const next = NEXT_STEP[step];
      if (next) goTo(next);
      return;
    }

    if (AUDIT_STEPS.includes(step)) {
      const questionPage = getEnterpriseQuestionPage(step, state);
      const lastIndex = getEnterpriseQuestionCount(step) - 1;
      if (questionPage < lastIndex) {
        advanceQuestionPage();
        return;
      }
    }

    if (step === "popskills") {
      const enterpriseScore = computeEnterpriseScore(state);
      const intelligence = computeEnterpriseIntelligence(state);
      const nextState: EnterpriseOnboardingState = {
        ...state,
        enterpriseScore,
        intelligence,
        completedAt: new Date().toISOString(),
        currentPath: pathFor("resultats"),
      };
      setState(nextState);
      writeLocalEnterpriseState(nextState);
      void persistEnterpriseState(nextState);
      router.push(`/${locale}${pathFor("resultats")}`);
      return;
    }

    if (step === "resultats") {
      router.push(`/${locale}/parcours/entreprise`);
      return;
    }

    const next = NEXT_STEP[step];
    if (next) goTo(next);
  }

  function content() {
    if (step === "welcome") {
      return (
        <div
          className={`${urbanist.className} flex min-h-screen items-center justify-center bg-[#0f172a]/50 p-6 backdrop-blur-[3px]`}
        >
          <div className="w-[calc(100vw-2rem)] max-w-[743px] max-h-[90vh] overflow-y-auto rounded-3xl bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.18)] sm:p-10">
            <div className="flex flex-col gap-6">
              <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-[#E7F4FB] text-xl">
                🏢
              </div>
              <div className="space-y-2 text-center">
                <h1 className="text-2xl font-bold leading-[134%] text-[#1E293B]">
                  {t.welcome.title}
                </h1>
                <p className="text-base font-medium leading-[150%] text-[#475569]">
                  {t.welcome.subtitle}
                </p>
              </div>
              <div className="mt-1 grid grid-cols-2 gap-4 sm:grid-cols-4">
                {WELCOME_STEPS.map((item, index) => (
                  <div key={item.part.titleFr} className="flex min-w-0 flex-col items-center text-center">
                    <span className="inline-flex size-8 items-center justify-center rounded-full bg-[linear-gradient(135deg,#14415E_0%,#1A6FA3_100%)] text-white">
                      <span className={`${onest.className} text-[10px] leading-[15px]`}>
                        {index + 1}
                      </span>
                    </span>
                    <p className="mt-3 text-sm font-medium leading-[143%] text-[#1E293B]">
                      {locale === "en" ? item.part.titleEn : item.part.titleFr}
                    </p>
                    <p className="mt-1 text-xs leading-[134%] text-[#64748B]">
                      {locale === "en" ? item.subtitleEn : item.subtitleFr}
                    </p>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => goTo("identification")}
                  className="rounded-full border border-[#E2E8F0] px-6 py-3 text-base font-medium leading-6 text-[#334155]"
                >
                  {t.welcome.skip}
                </button>
                <button
                  type="button"
                  onClick={() => goTo("identification")}
                  className="inline-flex h-[52px] items-center gap-2 rounded-full bg-[#14415F] px-4 py-[14px] text-base font-semibold text-white"
                >
                  {t.welcome.letsGo}
                  <span aria-hidden>›</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (AUDIT_STEPS.includes(step) || step === "resultats") {
      return (
        <EnterpriseAuditSteps
          locale={locale}
          step={step}
          state={state}
          onUpdate={updateState}
          enterpriseScore={state.enterpriseScore}
          intelligence={state.intelligence}
        />
      );
    }

    return null;
  }

  if (step === "welcome") {
    return (
      <main className="min-h-screen bg-[#DCE7F1]">
        {content()}
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#DCE7F1] pb-32">
      <div className="relative h-[68px] border border-[#1D4F72] bg-[#14415F] px-5 py-4 text-white">
        <div className="absolute left-5 top-1/2 z-10 flex -translate-y-1/2 items-center">
          <Image
            src="/assets/auth/logos/popskilllogo.svg"
            alt="PopSkills"
            width={110}
            height={29}
            className="h-[29px] w-[110px]"
            priority
          />
        </div>
        <div className="relative mx-auto flex h-full max-w-6xl items-center overflow-x-auto">
          <div className="mx-auto flex items-center">
            {AUDIT_STEPS.map((auditStep, index) => {
              const status =
                step === "resultats"
                  ? "done"
                  : index < macroIndex
                    ? "done"
                    : index === macroIndex
                      ? "current"
                      : "upcoming";
              return (
                <div key={auditStep} className="flex items-center">
                  <div className="flex items-center gap-2">
                    <MacroStepIndicator status={status} number={index + 1} />
                    <span
                      className={`${urbanist.className} whitespace-nowrap text-xs leading-[134%] ${
                        status === "upcoming" ? "font-normal text-white/40" : "font-medium text-white"
                      }`}
                    >
                      {stepLabel(auditStep, locale)}
                    </span>
                  </div>
                  {index < AUDIT_STEPS.length - 1 ? (
                    <span
                      aria-hidden
                      className="mx-1 inline-block w-[20px]"
                      style={{ height: "1.5px", backgroundColor: "#FFFFFF26" }}
                    />
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex min-h-[calc(100vh-150px)] w-full flex-1 flex-col items-center justify-center px-4 py-8">
        <div className="flex w-full flex-1 items-center justify-center">
          <div className={ONBOARDING_CONTENT_SHELL}>
            {content()}
          </div>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 border-t border-[#DEDEE0] bg-white px-4 py-3 sm:px-8">
        <div className="mx-auto flex h-[52px] max-w-[1440px] items-center justify-between">
          <button
            type="button"
            onClick={handleBack}
            className={`${urbanist.className} inline-flex h-[52px] w-[102px] items-center justify-center gap-2 rounded-full border border-[#DEDEE0] bg-white px-4 py-[14px] text-base font-medium leading-6 text-[#18181B]`}
          >
            <svg
              width="6"
              height="11"
              viewBox="0 0 6 11"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden
            >
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M5.78033 0.21967C6.07322 0.512563 6.07322 0.987437 5.78033 1.28033L1.81066 5.25L5.78033 9.21967C6.07322 9.51256 6.07322 9.98744 5.78033 10.2803C5.48744 10.5732 5.01256 10.5732 4.71967 10.2803L0.21967 5.78033C-0.0732234 5.48744 -0.0732233 5.01256 0.21967 4.71967L4.71967 0.21967C5.01256 -0.0732234 5.48744 -0.0732233 5.78033 0.21967Z"
                fill="#18181B"
              />
            </svg>
            {t.back}
          </button>
          <button
            type="button"
            disabled={!canContinue}
            onClick={handleNext}
            className={`${urbanist.className} inline-flex h-[52px] min-w-[125px] items-center justify-center gap-2 rounded-full bg-[#14415F] px-4 py-[14px] text-base font-medium leading-6 text-[#FCFCFC] disabled:opacity-40`}
          >
            {step === "resultats" ? t.finish : t.continue}
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden
            >
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M6.21967 3.21967C5.92678 2.92678 5.45101 2.92678 5.15811 3.21967C4.86522 3.51256 4.86522 3.98744 5.15811 4.28033L8.87776 8L5.15811 11.7197C4.86522 12.0126 4.86522 12.4874 5.15811 12.7803C5.45101 13.0732 5.92678 13.0732 6.21967 12.7803L10.7803 8.21967C11.0732 7.92678 11.0732 7.45101 10.7803 7.15811L6.21967 3.21967Z"
                fill="#FCFCFC"
              />
            </svg>
          </button>
        </div>
      </div>
    </main>
  );
}
