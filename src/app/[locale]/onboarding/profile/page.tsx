import { redirect } from "next/navigation";
import { OnboardingFlow } from "@/components/onboarding/onboarding-flow";
import {
  dashboardPathForProfile,
  isEnterpriseOnboardingCompleted,
  isStudentOnboardingCompleted,
  resolveEffectiveOnboardingProfile,
} from "@/lib/onboarding/post-signup";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function OnboardingProfilePage({
  params,
}: {
  params: Promise<{ locale: "fr" | "en" }>;
}) {
  const { locale } = await params;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/${locale}/auth/login`);
  }

  const meta = user.user_metadata ?? {};
  const profile = resolveEffectiveOnboardingProfile(user, null);
  if (profile === "company" && isEnterpriseOnboardingCompleted(meta)) {
    redirect(dashboardPathForProfile(locale, "company"));
  }
  if (profile !== null && profile !== "company" && isStudentOnboardingCompleted(meta)) {
    redirect(dashboardPathForProfile(locale, profile));
  }

  return <OnboardingFlow locale={locale} />;
}
