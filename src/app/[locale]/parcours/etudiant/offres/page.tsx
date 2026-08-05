import { StudentOffersClient } from "@/components/parcours/student-offers-client";
import { getStudentProfileValidationStatus } from "@/lib/student/student-profile-validation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function EtudiantOffresPage({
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

  return <StudentOffersClient locale={locale} validationStatus={validationStatus} />;
}
