"use client";

import { useRouter } from "next/navigation";
import { OnboardingSplitLayout } from "@/components/onboarding/onboarding-split-layout";
import {
  ProfileRoleStep,
  type OnboardingProfileKind,
} from "@/components/onboarding/profile-role-step";

type Locale = "fr" | "en";

type OnboardingFlowProps = {
  locale: Locale;
};

function getProfileTarget(locale: Locale, profile: OnboardingProfileKind) {
  if (profile === "company") {
    return `/${locale}/onboarding/entreprise/welcome`;
  }
  if (profile === "student" || profile === "remobilization" || profile === "reconversion") {
    return `/${locale}/onboarding/etudiant/welcome`;
  }
  return `/${locale}/onboarding/profile`;
}

export function OnboardingFlow({ locale }: OnboardingFlowProps) {
  const router = useRouter();

  function handleContinue(profile: OnboardingProfileKind) {
    router.push(getProfileTarget(locale, profile));
    router.refresh();
  }

  return (
    <OnboardingSplitLayout locale={locale}>
      <ProfileRoleStep locale={locale} onContinue={handleContinue} />
    </OnboardingSplitLayout>
  );
}
