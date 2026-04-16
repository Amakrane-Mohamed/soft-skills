import { redirect } from "next/navigation";
import { CompanyOnboardingFlow } from "@/components/onboarding/company-onboarding-flow";
import { CompanyCultureFlow } from "@/components/onboarding/company-culture-flow";
import { CompanyHiringFlow } from "@/components/onboarding/company-hiring-flow";
import { CompanyContractFlow } from "@/components/onboarding/company-contract-flow";
import { CompanyConfirmationFlow } from "@/components/onboarding/company-confirmation-flow";
import { parseCompanyProfileFromMetadata } from "@/lib/onboarding/company-profile-parser";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/** `info`, `culture`, and `recrutement` are implemented; legacy URLs like `/entreprise/parcours` redirect out. */
export default async function CompanyOnboardingPage({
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
    const next = `/${locale}/onboarding/entreprise`;
    redirect(`/${locale}/auth/login?next=${encodeURIComponent(next)}`);
  }

  const onboardingProfile = user.user_metadata?.onboarding_profile;
  if (onboardingProfile && onboardingProfile !== "company") {
    if (onboardingProfile === "student") {
      redirect(`/${locale}/onboarding/etudiant`);
    }
    redirect(`/${locale}/onboarding`);
  }

  const metadataPath =
    typeof user.user_metadata?.onboarding_current_path === "string"
      ? user.user_metadata.onboarding_current_path
      : null;

  const firstSegment = step?.[0];

  if (firstSegment === "parcours") {
    redirect(`/${locale}/parcours/entreprise`);
  }

  if (!step?.length) {
    if (
      metadataPath?.endsWith("/parcours") ||
      metadataPath?.includes("/entreprise/parcours")
    ) {
      redirect(`/${locale}/parcours/entreprise`);
    }
    if (metadataPath?.startsWith("/onboarding/entreprise/")) {
      redirect(`/${locale}${metadataPath}`);
    }
    redirect(`/${locale}/onboarding/entreprise/info`);
  }

  if (
    firstSegment &&
    firstSegment !== "info" &&
    firstSegment !== "culture" &&
    firstSegment !== "recrutement" &&
    firstSegment !== "contrat" &&
    firstSegment !== "confirmation"
  ) {
    redirect(`/${locale}/onboarding/entreprise/info`);
  }

  let initialProfile = parseCompanyProfileFromMetadata(
    user.user_metadata?.company_profile,
  );
  if (!initialProfile.contactEmail && user.email) {
    initialProfile = { ...initialProfile, contactEmail: user.email };
  }

  if (firstSegment === "culture") {
    return (
      <CompanyCultureFlow
        locale={locale}
        initialProfile={initialProfile}
      />
    );
  }

  if (firstSegment === "recrutement") {
    return (
      <CompanyHiringFlow locale={locale} initialProfile={initialProfile} />
    );
  }

  if (firstSegment === "contrat") {
    return (
      <CompanyContractFlow locale={locale} initialProfile={initialProfile} />
    );
  }

  if (firstSegment === "confirmation") {
    return (
      <CompanyConfirmationFlow locale={locale} initialProfile={initialProfile} />
    );
  }

  return <CompanyOnboardingFlow locale={locale} initialProfile={initialProfile} />;
}
