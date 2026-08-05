import { Suspense } from "react";
import { redirect } from "next/navigation";
import { EnterpriseSettingsClient } from "@/components/parcours/enterprise-settings-client";
import { getEnterpriseContractStatus } from "@/lib/enterprise/contract-validation";
import { parseEnterpriseSettings } from "@/lib/enterprise/enterprise-settings";
import { parseCompanyProfileFromMetadata } from "@/lib/onboarding/company-profile-parser";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function SettingsFallback() {
  return (
    <div className="min-h-[40vh] rounded-2xl border border-[#E2E8F0] bg-white/80 p-8 text-sm text-[#64748B]">
      Chargement…
    </div>
  );
}

export default async function EntrepriseParametresPage({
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
    redirect(`/${locale}/auth/login?next=${encodeURIComponent(`/${locale}/parcours/entreprise/parametres`)}`);
  }

  const profile = parseCompanyProfileFromMetadata(user.user_metadata?.company_profile);
  const settings = parseEnterpriseSettings(user.user_metadata?.enterprise_settings);
  const email = typeof user.email === "string" ? user.email : "";
  const contractStatus = await getEnterpriseContractStatus(supabase, user.id);
  const canPublish = contractStatus === "validated";

  return (
    <Suspense fallback={<SettingsFallback />}>
      <EnterpriseSettingsClient
        locale={locale}
        initialProfile={profile}
        initialSettings={settings}
        userEmail={email}
        canPublish={canPublish}
      />
    </Suspense>
  );
}
