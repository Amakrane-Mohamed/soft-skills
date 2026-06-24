import { getSupabaseServiceRoleClient } from "@/lib/supabase/service-role";
import { parseEnterpriseStateFromMetadata } from "@/lib/onboarding/enterprise-storage";
import {
  computePopSkillsMatch,
  enterpriseStateToAuditProfile,
  studentStateToAuditProfile,
  toCompatibleEnterpriseResult,
} from "@/lib/matching/popskills-match";
import { entSectorLabel } from "@/lib/assessments/enterprise-audit-data";
import type { Locale, StudentOnboardingState } from "@/lib/onboarding/types";
import type { CompatibleEnterpriseResult } from "@/lib/matching/popskills-match-types";

export async function listCompatibleEnterprisesForStudent(
  studentState: StudentOnboardingState,
  locale: Locale,
  limit = 10,
): Promise<CompatibleEnterpriseResult[]> {
  const admin = getSupabaseServiceRoleClient();
  if (!admin) return [];

  const { data: sessions } = await admin
    .from("onboarding_sessions")
    .select("user_id,payload,status")
    .eq("profile_type", "enterprise")
    .eq("status", "completed")
    .limit(100);

  if (!sessions?.length) return [];

  const candidate = studentStateToAuditProfile(studentState);
  const results: CompatibleEnterpriseResult[] = [];

  for (const row of sessions) {
    const { data: userData } = await admin.auth.admin.getUserById(row.user_id);
    if (!userData.user) continue;

    const entState =
      parseEnterpriseStateFromMetadata(userData.user.user_metadata) ??
      (row.payload as ReturnType<typeof parseEnterpriseStateFromMetadata>);
    if (!entState?.identification.companyName) continue;

    const enterprise = enterpriseStateToAuditProfile(row.user_id, entState);
    const match = computePopSkillsMatch(candidate, enterprise, locale);
    if (match.global < 40) continue;

    results.push(
      toCompatibleEnterpriseResult(
        enterprise,
        match,
        entSectorLabel(enterprise.sectorId, locale),
      ),
    );
  }

  return results.sort((a, b) => b.matchPercent - a.matchPercent).slice(0, limit);
}
