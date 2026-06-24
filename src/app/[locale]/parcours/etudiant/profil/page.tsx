import { StudentProfileClient } from "@/components/parcours/student-profile-client";
import { parseStudentProfileExtended } from "@/lib/onboarding/student-profile-extended";
import type { StudentOnboardingState } from "@/lib/onboarding/types";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function EtudiantProfilPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/${locale}/auth/login?next=${encodeURIComponent(`/${locale}/parcours/etudiant/profil`)}`);
  }

  const { data: sessionRow } = await supabase
    .from("onboarding_sessions")
    .select("payload")
    .eq("user_id", user.id)
    .eq("profile_type", "student")
    .maybeSingle();

  const onboarding = (sessionRow?.payload ?? null) as StudentOnboardingState | null;

  const rawName =
    typeof user.user_metadata?.full_name === "string" && user.user_metadata.full_name.trim().length > 0
      ? user.user_metadata.full_name.trim()
      : typeof user.user_metadata?.first_name === "string" && user.user_metadata.first_name.trim().length > 0
        ? user.user_metadata.first_name.trim()
        : locale === "en"
          ? "Student"
          : "Étudiant";

  const email = typeof user.email === "string" && user.email.length > 0 ? user.email : "";
  const oauthAvatar =
    typeof user.user_metadata?.avatar_url === "string" && user.user_metadata.avatar_url.trim().length > 0
      ? user.user_metadata.avatar_url.trim()
      : null;

  const extended = parseStudentProfileExtended(user.user_metadata?.student_profile);
  const customPhoto = extended.profilePhotoUrl.trim();
  const avatarUrl = customPhoto || oauthAvatar || "";

  return (
    <StudentProfileClient
      locale={locale}
      displayName={rawName}
      email={email}
      avatarUrl={avatarUrl}
      initialExtended={extended}
      onboarding={onboarding}
    />
  );
}
