import { AdminTalentsClient } from "@/components/parcours/admin-talents-client";
import { loadAdminWorkspace } from "@/lib/admin/admin-load-workspace";
import { getSupabaseServiceRoleClient } from "@/lib/supabase/service-role";

export default async function AdminTalentsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const loc = locale === "en" ? "en" : "fr";
  const admin = getSupabaseServiceRoleClient();
  const rows = admin ? (await loadAdminWorkspace(admin, loc)).talentRows : [];

  return <AdminTalentsClient locale={locale} rows={rows} />;
}
