import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AdminSettingsClient } from "@/components/parcours/admin-settings-client";
import { getAdminSession } from "@/lib/admin-auth";

function AdminSettingsFallback() {
  return (
    <div className="flex min-h-[320px] flex-1 flex-col gap-4">
      <div className="h-10 w-48 animate-pulse rounded-full bg-[#F1F5F9]" aria-hidden />
      <div className="h-64 flex-1 animate-pulse rounded-2xl bg-[#F1F5F9]" aria-hidden />
    </div>
  );
}

export default async function AdminParametresPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const loc: "fr" | "en" = locale === "en" ? "en" : "fr";
  const session = await getAdminSession();
  if (!session) {
    const next = encodeURIComponent(`/${loc}/parcours/admin/parametres`);
    redirect(`/${loc}/auth/admin/login?next=${next}`);
  }

  return (
    <Suspense fallback={<AdminSettingsFallback />}>
      <AdminSettingsClient locale={loc} sessionEmail={session.email} />
    </Suspense>
  );
}
