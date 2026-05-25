import { AdminHomeDashboard } from "@/components/parcours/admin-home-dashboard";
import { loadAdminWorkspace } from "@/lib/admin/admin-load-workspace";
import { getAdminSession } from "@/lib/admin-auth";
import { getSupabaseServiceRoleClient } from "@/lib/supabase/service-role";

export default async function ParcoursAdminPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const session = await getAdminSession();
  const email = session?.email ?? "admin@gmail.com";
  const loc = locale === "en" ? "en" : "fr";
  const admin = getSupabaseServiceRoleClient();
  const dashboardData = admin ? (await loadAdminWorkspace(admin, loc)).home : null;

  return (
    <AdminHomeDashboard
      locale={locale}
      accountEmail={email}
      dashboardData={dashboardData}
      serviceConfigured={Boolean(admin)}
    />
  );
}
