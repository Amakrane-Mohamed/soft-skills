import { notFound } from "next/navigation";
import { AdminTalentDetailClient } from "@/components/parcours/admin-talent-detail-client";
import { loadAdminTalentDetail } from "@/lib/admin/admin-load-workspace";
import { getSupabaseServiceRoleClient } from "@/lib/supabase/service-role";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export default async function AdminTalentDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  if (!UUID_RE.test(id)) notFound();
  const loc = locale === "en" ? "en" : "fr";
  const admin = getSupabaseServiceRoleClient();
  if (!admin) notFound();
  const detail = await loadAdminTalentDetail(admin, id, loc);
  if (!detail) notFound();

  return <AdminTalentDetailClient locale={locale} detail={detail} />;
}
