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
  let dashboardData = null;
  if (admin) {
    try {
      dashboardData = (await loadAdminWorkspace(admin, loc)).home;
    } catch (err) {
      console.error("[parcours/admin] loadAdminWorkspace failed:", err);
    }
  }

  return (
    <AdminHomeDashboard
      locale={locale}
      accountEmail={email}
      dashboardData={dashboardData}
      serviceConfigured={Boolean(admin)}
    />
  );
}
