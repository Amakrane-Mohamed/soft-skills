import { redirect } from "next/navigation";
import { EnterpriseDashboardShell } from "@/components/parcours/enterprise-dashboard-shell";
import { resolveCompanyLogoUrl } from "@/lib/company-branding";
import { parseCompanyProfileFromMetadata } from "@/lib/onboarding/company-profile-parser";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function ParcoursEntrepriseLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/${locale}/auth/login?next=${encodeURIComponent(`/${locale}/parcours/entreprise`)}`);
  }

  const profile = parseCompanyProfileFromMetadata(user.user_metadata?.company_profile);

  const companyName =
    profile.companyName.trim().length > 0
      ? profile.companyName.trim()
      : locale === "en"
        ? "Company"
        : "Entreprise";

  const accountEmail =
    typeof user.email === "string" && user.email.length > 0
      ? user.email
      : locale === "en"
        ? "company@email.com"
        : "entreprise@email.com";

  const collapseSidebarLabel = locale === "en" ? "Toggle sidebar" : "Réduire le menu";
  const logoutAriaLabel = locale === "en" ? "Log out" : "Déconnexion";

  return (
    <EnterpriseDashboardShell
      locale={locale}
      companyName={companyName}
      accountEmail={accountEmail}
      avatarUrl={resolveCompanyLogoUrl(user.user_metadata)}
      collapseSidebarLabel={collapseSidebarLabel}
      logoutAriaLabel={logoutAriaLabel}
    >
      {children}
    </EnterpriseDashboardShell>
  );
}
