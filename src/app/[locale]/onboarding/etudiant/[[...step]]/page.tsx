import { redirect } from "next/navigation";
import { StudentOnboardingFlow } from "@/components/onboarding/student-onboarding-flow";
import {
  dashboardPathForProfile,
  isStudentOnboardingCompleted,
  parseSignupProfileQuery,
} from "@/lib/onboarding/post-signup";
import type { StudentStepKey } from "@/lib/onboarding/types";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const VALID_STEPS: StudentStepKey[] = [
  "welcome",
  "profil",
  "secteurs",
  "environnement",
  "valeurs",
  "auto-evaluation",
  "confiance",
  "scenarios",
  "projet",
  "disponibilite",
  "resultats",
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

const LEGACY_STEP_REDIRECT: Partial<Record<StudentStepKey, StudentStepKey>> = {
  personality: "profil",
  "personality-result": "secteurs",
  popskills: "scenarios",
  "popskills-result": "resultats",
};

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

  const meta = user.user_metadata ?? {};
  if (isStudentOnboardingCompleted(meta)) {
    const profile = parseSignupProfileQuery(onboardingProfile);
    if (profile) {
      redirect(dashboardPathForProfile(locale, profile));
    }
    redirect(`/${locale}/parcours/etudiant`);
  }

  const requested = (step?.[0] as StudentStepKey | undefined) ?? "welcome";
  const metadataPath =
    typeof user.user_metadata?.onboarding_current_path === "string"
      ? user.user_metadata.onboarding_current_path
      : null;

  if (!step?.length && metadataPath?.startsWith("/onboarding/etudiant/")) {
    redirect(`/${locale}${metadataPath}`);
  }

  const legacyRedirect = LEGACY_STEP_REDIRECT[requested];
  if (legacyRedirect) {
    redirect(`/${locale}/onboarding/etudiant/${legacyRedirect}`);
  }

  const safeStep = VALID_STEPS.includes(requested) ? requested : "welcome";

  return <StudentOnboardingFlow locale={locale} step={safeStep} />;
}
