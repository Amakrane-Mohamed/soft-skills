import { StudentDashboardShell } from "@/components/parcours/student-dashboard-shell";
import {
  getStudentProfileValidationStatus,
  studentProfileNeedsAdminReview,
} from "@/lib/student/student-profile-validation";
import { resolveCustomStudentAvatarUrl } from "@/lib/student-avatar-url";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function ParcoursEtudiantLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const rawName =
    typeof user?.user_metadata?.full_name === "string" && user.user_metadata.full_name.trim().length > 0
      ? user.user_metadata.full_name.trim()
      : typeof user?.user_metadata?.first_name === "string" && user.user_metadata.first_name.trim().length > 0
        ? user.user_metadata.first_name.trim()
        : locale === "en"
          ? "Student"
          : "Etudiant";

  const accountEmail =
    typeof user?.email === "string" && user.email.length > 0
      ? user.email
      : locale === "en"
        ? "student@email.com"
        : "etudiant@email.com";

  const validationStatus = user?.id
    ? await getStudentProfileValidationStatus(supabase, user.id)
    : "validated";
  const showPendingBadge = studentProfileNeedsAdminReview(validationStatus);
  const statusLabel = showPendingBadge
    ? locale === "en"
      ? "Under admin review"
      : "Validation en cours"
    : undefined;

  return (
    <StudentDashboardShell
      locale={locale}
      userName={rawName}
      accountEmail={accountEmail}
      avatarUrl={resolveCustomStudentAvatarUrl(user?.user_metadata)}
      collapseSidebarLabel={locale === "en" ? "Toggle sidebar" : "Réduire le menu"}
      logoutAriaLabel={locale === "en" ? "Log out" : "Déconnexion"}
      statusLabel={statusLabel}
    >
      {children}
    </StudentDashboardShell>
  );
}
