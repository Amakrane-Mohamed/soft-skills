import { AdminEnterprisesClient } from "@/components/parcours/admin-enterprises-client";
import { loadAdminWorkspace } from "@/lib/admin/admin-load-workspace";
import { getSupabaseServiceRoleClient } from "@/lib/supabase/service-role";

export default async function AdminEntreprisesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const loc = locale === "en" ? "en" : "fr";
  const admin = getSupabaseServiceRoleClient();
  const rows = admin ? (await loadAdminWorkspace(admin, loc)).enterpriseRows : [];

  return <AdminEnterprisesClient locale={locale} rows={rows} />;
}
