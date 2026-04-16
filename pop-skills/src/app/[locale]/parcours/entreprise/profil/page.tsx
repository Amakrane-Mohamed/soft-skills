import { EnterpriseCompanyProfileClient } from "@/components/parcours/enterprise-company-profile-client";
import { parseCompanyProfileExtended } from "@/lib/onboarding/company-profile-extended";
import { parseCompanyProfileFromMetadata } from "@/lib/onboarding/company-profile-parser";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function EntrepriseProfilPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/${locale}/auth/login?next=${encodeURIComponent(`/${locale}/parcours/entreprise/profil`)}`);
  }

  const profile = parseCompanyProfileFromMetadata(user.user_metadata?.company_profile);
  const extended = parseCompanyProfileExtended(user.user_metadata?.company_profile_extended);

  return <EnterpriseCompanyProfileClient locale={locale} initialProfile={profile} initialExtended={extended} />;
}
