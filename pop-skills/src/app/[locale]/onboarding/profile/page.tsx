import { redirect } from "next/navigation";
import { Urbanist } from "next/font/google";
import { OnboardingFlow } from "@/components/onboarding/onboarding-flow";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

/**
 * “Quel est votre profil ?” — `ProfileRoleStep` (same as the default after login).
 * Use `/onboarding` if you like; it redirects here after sign-in.
 */
export default async function OnboardingProfileChooserPage({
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
    const nextPath = `/${locale}/onboarding/profile`;
    redirect(`/${locale}/auth/login?next=${encodeURIComponent(nextPath)}`);
  }

  return (
    <div className={urbanist.className}>
      <OnboardingFlow locale={locale} />
    </div>
  );
}
