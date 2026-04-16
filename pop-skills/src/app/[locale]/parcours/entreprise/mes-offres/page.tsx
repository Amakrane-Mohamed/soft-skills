import { MesOffresClient } from "@/components/parcours/mes-offres-client";

export default async function ParcoursEntrepriseMesOffresPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ add?: string }>;
}) {
  const { locale } = await params;
  const sp = await searchParams;
  // TODO: load saved offers count from API / Supabase when available
  const existingOffersCount = 0;

  return (
    <MesOffresClient
      locale={locale}
      existingOffersCount={existingOffersCount}
      openAddOnMount={sp.add === "1"}
    />
  );
}
