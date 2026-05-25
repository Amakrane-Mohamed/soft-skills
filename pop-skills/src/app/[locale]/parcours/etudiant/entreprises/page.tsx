import { StudentEnterprisesClient } from "@/components/parcours/student-enterprises-client";

export default async function EtudiantEntreprisesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return <StudentEnterprisesClient locale={locale} />;
}

