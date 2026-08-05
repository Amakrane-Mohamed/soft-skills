import { MesOffresClient } from "@/components/parcours/mes-offres-client";
import { getEnterpriseContractStatus } from "@/lib/enterprise/contract-validation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function ParcoursEntrepriseMesOffresPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ add?: string }>;
}) {
  const { locale } = await params;
  const sp = await searchParams;
  const existingOffersCount = 0;

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const contractStatus = user
    ? await getEnterpriseContractStatus(supabase, user.id)
    : "pending_validation";
  const canPublish = contractStatus === "validated";

  return (
    <MesOffresClient
      locale={locale}
      existingOffersCount={existingOffersCount}
      openAddOnMount={sp.add === "1"}
      canPublish={canPublish}
    />
  );
}
