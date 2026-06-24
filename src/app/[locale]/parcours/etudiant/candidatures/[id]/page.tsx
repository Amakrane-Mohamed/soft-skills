import { StudentApplicationDetailClient } from "@/components/parcours/student-application-detail-client";

export default async function EtudiantCandidatureDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  return <StudentApplicationDetailClient locale={locale} id={id} />;
}
