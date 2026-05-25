import { StudentOffersClient } from "@/components/parcours/student-offers-client";

export default async function EtudiantOffresPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return <StudentOffersClient locale={locale} />;
}
