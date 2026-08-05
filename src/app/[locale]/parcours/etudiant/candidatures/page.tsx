import { StudentApplicationsClient } from "@/components/parcours/student-applications-client";
import { getStudentProfileValidationStatus } from "@/lib/student/student-profile-validation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function EtudiantCandidaturesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const validationStatus = user
    ? await getStudentProfileValidationStatus(supabase, user.id)
    : "pending_validation";

  return <StudentApplicationsClient locale={locale} validationStatus={validationStatus} />;
}
