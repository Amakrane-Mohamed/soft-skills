import { redirect } from "next/navigation";
import { RejoindreProfilePicker } from "@/components/onboarding/rejoindre-profile-picker";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function RejoindrePage({
  params,
}: {
  params: Promise<{ locale: "fr" | "en" }>;
}) {
  const { locale } = await params;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect(`/${locale}/onboarding/profile`);
  }

  return <RejoindreProfilePicker locale={locale} />;
}
