"use client";

import { useRouter } from "next/navigation";
import { OnboardingSplitLayout } from "@/components/onboarding/onboarding-split-layout";
import {
  ProfileRoleStep,
  type OnboardingProfileKind,
} from "@/components/onboarding/profile-role-step";

type Locale = "fr" | "en";

type Props = {
  locale: Locale;
};

export function RejoindreProfilePicker({ locale }: Props) {
  const router = useRouter();

  function goToSignup(profile: OnboardingProfileKind) {
    router.push(
      `/${locale}/auth/signup?profile=${encodeURIComponent(profile)}`,
    );
  }

  return (
    <OnboardingSplitLayout locale={locale}>
      <ProfileRoleStep
        variant="signup"
        locale={locale}
        onContinue={goToSignup}
      />
    </OnboardingSplitLayout>
  );
}
