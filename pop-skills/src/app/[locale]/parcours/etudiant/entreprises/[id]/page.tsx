import { StudentEnterpriseDetailClient } from "@/components/parcours/student-enterprise-detail-client";

export default async function EtudiantEntrepriseDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  return <StudentEnterpriseDetailClient locale={locale} id={id} />;
}
