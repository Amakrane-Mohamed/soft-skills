import { redirect } from "next/navigation";
import { StudentOnboardingFlow } from "@/components/onboarding/student-onboarding-flow";
import type { StudentStepKey } from "@/lib/onboarding/types";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const VALID_STEPS: StudentStepKey[] = [
  "welcome",
  "personality",
  "personality-result",
  "popskills",
  "popskills-result",
  "competences",
  "formations",
  "rdv",
  "validation",
  "preparation",
];

export default async function StudentOnboardingPage({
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
  const learnerProfiles = ["student", "remobilization", "reconversion"] as const;
  if (
    typeof onboardingProfile !== "string" ||
    !(learnerProfiles as readonly string[]).includes(onboardingProfile)
  ) {
    redirect(`/${locale}/onboarding/profile`);
  }

  const requested = (step?.[0] as StudentStepKey | undefined) ?? "welcome";
  const metadataPath =
    typeof user.user_metadata?.onboarding_current_path === "string"
      ? user.user_metadata.onboarding_current_path
      : null;

  if (!step?.length && metadataPath?.startsWith("/onboarding/etudiant/")) {
    redirect(`/${locale}${metadataPath}`);
  }

  const safeStep = VALID_STEPS.includes(requested) ? requested : "welcome";

  return <StudentOnboardingFlow locale={locale} step={safeStep} />;
}
