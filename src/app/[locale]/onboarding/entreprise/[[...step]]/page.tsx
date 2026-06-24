import { redirect } from "next/navigation";
import { EnterpriseOnboardingFlow } from "@/components/onboarding/enterprise-onboarding-flow";
import {
  dashboardPathForProfile,
  isEnterpriseOnboardingCompleted,
} from "@/lib/onboarding/post-signup";
import type { EnterpriseOnboardingStepKey } from "@/lib/onboarding/types";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const VALID_STEPS: EnterpriseOnboardingStepKey[] = [
  "welcome",
  "identification",
  "culture",
  "recrutement",
  "soft-skills",
  "matching",
  "formation",
  "integration",
  "popskills",
  "resultats",
];

export default async function EnterpriseOnboardingPage({
  params,
}: {
  params: Promise<{ locale: "fr" | "en"; step?: string[] }>;
}) {
  const { locale, step } = await params;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/${locale}/auth/login`);
  }

  const onboardingProfile = user.user_metadata?.onboarding_profile;
  if (onboardingProfile !== "company") {
    redirect(`/${locale}/onboarding/profile`);
  }

  const meta = user.user_metadata ?? {};
  if (isEnterpriseOnboardingCompleted(meta)) {
    redirect(dashboardPathForProfile(locale, "company"));
  }

  const requestedRaw = step?.[0] ?? "welcome";
  if (requestedRaw === "info") {
    redirect(`/${locale}/onboarding/entreprise/identification`);
  }

  const requested = requestedRaw as EnterpriseOnboardingStepKey;
  const metadataPath =
    typeof user.user_metadata?.onboarding_current_path === "string"
      ? user.user_metadata.onboarding_current_path
      : null;

  if (!step?.length && metadataPath?.startsWith("/onboarding/entreprise/")) {
    redirect(`/${locale}${metadataPath}`);
  }

  const safeStep = VALID_STEPS.includes(requested) ? requested : "welcome";

  return <EnterpriseOnboardingFlow locale={locale} step={safeStep} />;
}
