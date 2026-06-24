import { MatchingClient } from "@/components/parcours/matching-client";

export default async function ParcoursEntrepriseMatchingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return <MatchingClient locale={locale} />;
}
