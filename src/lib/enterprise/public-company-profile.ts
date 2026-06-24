import type { CompanyProfilePayload } from "@/lib/onboarding/company-types";
import { parseCompanyProfileExtended, type CompanyProfileExtended } from "@/lib/onboarding/company-profile-extended";
import { parseCompanyProfileFromMetadata } from "@/lib/onboarding/company-profile-parser";
import { getSupabaseServiceRoleClient } from "@/lib/supabase/service-role";

export type EnterprisePublicProfile = {
  profile: CompanyProfilePayload;
  extended: CompanyProfileExtended;
};

export async function loadEnterprisePublicProfile(
  enterpriseUserId: string,
): Promise<EnterprisePublicProfile | null> {
  const admin = getSupabaseServiceRoleClient();
  if (!admin) return null;

  const { data, error } = await admin.auth.admin.getUserById(enterpriseUserId);
  if (error || !data.user) return null;

  const meta = data.user.user_metadata as Record<string, unknown> | undefined;
  const profile = parseCompanyProfileFromMetadata(meta?.company_profile);
  const extended = parseCompanyProfileExtended(meta?.company_profile_extended);

  if (!extended.profileVisible) return null;

  return { profile, extended };
}
