import { StudentApplicationsClient } from "@/components/parcours/student-applications-client";

export default async function EtudiantCandidaturesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return <StudentApplicationsClient locale={locale} />;
}
