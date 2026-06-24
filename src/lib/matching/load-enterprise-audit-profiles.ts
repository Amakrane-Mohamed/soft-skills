import type { SupabaseClient } from "@supabase/supabase-js";
import { DEFAULT_ENTERPRISE_STATE } from "@/lib/onboarding/enterprise-data";
import { parseEnterpriseStateFromMetadata } from "@/lib/onboarding/enterprise-storage";
import { enterpriseStateToAuditProfile } from "@/lib/matching/popskills-match";
import type { EnterpriseAuditProfile } from "@/lib/matching/popskills-match-types";
import type { EnterpriseOnboardingState } from "@/lib/onboarding/types";

export async function loadEnterpriseAuditProfiles(
  admin: SupabaseClient,
  enterpriseUserIds: string[],
): Promise<Map<string, EnterpriseAuditProfile>> {
  const map = new Map<string, EnterpriseAuditProfile>();
  const uniqueIds = [...new Set(enterpriseUserIds.filter(Boolean))];
  if (!uniqueIds.length) return map;

  const { data: sessions } = await admin
    .from("onboarding_sessions")
    .select("user_id,payload")
    .eq("profile_type", "enterprise")
    .in("user_id", uniqueIds);

  for (const row of sessions ?? []) {
    const state = {
      ...DEFAULT_ENTERPRISE_STATE,
      ...((row.payload ?? {}) as EnterpriseOnboardingState),
    };
    if (!state.identification.companyName.trim()) continue;
    map.set(row.user_id, enterpriseStateToAuditProfile(row.user_id, state));
  }

  for (const userId of uniqueIds) {
    if (map.has(userId)) continue;
    const { data: userData } = await admin.auth.admin.getUserById(userId);
    const entState = parseEnterpriseStateFromMetadata(userData.user?.user_metadata);
    if (!entState?.identification.companyName.trim()) continue;
    map.set(userId, enterpriseStateToAuditProfile(userId, entState));
  }

  return map;
}
