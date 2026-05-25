import { Suspense } from "react";
import { redirect } from "next/navigation";
import { StudentSettingsClient } from "@/components/parcours/student-settings-client";
import { parseStudentProfileExtended } from "@/lib/onboarding/student-profile-extended";
import { parseStudentSettings } from "@/lib/student/student-settings";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function SettingsFallback() {
  return (
    <div className="min-h-[40vh] rounded-2xl border border-[#E2E8F0] bg-white/80 p-8 text-sm text-[#64748B]">
      Chargement…
    </div>
  );
}

export default async function EtudiantParametresPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/${locale}/auth/login?next=${encodeURIComponent(`/${locale}/parcours/etudiant/parametres`)}`);
  }

  const initialFullName =
    typeof user.user_metadata?.full_name === "string" && user.user_metadata.full_name.trim().length > 0
      ? user.user_metadata.full_name.trim()
      : typeof user.user_metadata?.first_name === "string" && user.user_metadata.first_name.trim().length > 0
        ? user.user_metadata.first_name.trim()
        : locale === "en"
          ? "Student"
          : "Étudiant";

  const profile = parseStudentProfileExtended(user.user_metadata?.student_profile);
  const settings = parseStudentSettings(user.user_metadata?.student_settings);
  const email = typeof user.email === "string" ? user.email : "";

  return (
    <Suspense fallback={<SettingsFallback />}>
      <StudentSettingsClient
        locale={locale}
        initialFullName={initialFullName}
        initialProfile={profile}
        initialSettings={settings}
        userEmail={email}
      />
    </Suspense>
  );
}
