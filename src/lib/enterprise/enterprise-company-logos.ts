import type { SupabaseClient } from "@supabase/supabase-js";
import { resolveCompanyLogoUrl } from "@/lib/company-branding";

/** Batch-load uploaded logos from enterprise auth metadata (by user id). */
export async function loadEnterpriseLogoUrlsByUserId(
  admin: SupabaseClient,
  userIds: string[],
): Promise<Map<string, string>> {
  const map = new Map<string, string>();
  const unique = [...new Set(userIds.filter(Boolean))];
  if (!unique.length) return map;

  await Promise.all(
    unique.map(async (userId) => {
      const { data } = await admin.auth.admin.getUserById(userId);
      const logo = resolveCompanyLogoUrl(data.user?.user_metadata);
      if (logo) map.set(userId, logo);
    }),
  );

  return map;
}
