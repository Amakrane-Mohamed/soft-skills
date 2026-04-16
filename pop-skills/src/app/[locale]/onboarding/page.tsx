import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Canonical “choose your profile” lives at `/onboarding/profile` (same `OnboardingFlow`
 * + `ProfileRoleStep` as before). This route only ensures auth and sends everyone there.
 */
export default async function OnboardingPage({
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
    redirect(`/${locale}/auth/login?next=${encodeURIComponent(`/${locale}/onboarding/profile`)}`);
  }

  redirect(`/${locale}/onboarding/profile`);
}
