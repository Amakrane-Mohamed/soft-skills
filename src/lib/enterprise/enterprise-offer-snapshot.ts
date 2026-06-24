import type { User } from "@supabase/supabase-js";
import { companyInitialsLogoUrl, resolveCompanyLogoUrl } from "@/lib/company-branding";

export type CompanySnapshotColumns = {
  company_display_name: string;
  company_logo_url: string;
  company_industry: string;
  company_city: string;
  company_size: string;
  company_about: string;
};

export function companySnapshotFromUser(user: User | null): CompanySnapshotColumns {
  const cp = user?.user_metadata?.company_profile as Record<string, unknown> | undefined;
  const companyName = typeof cp?.companyName === "string" ? cp.companyName.trim() : "";
  const industry = typeof cp?.industry === "string" ? cp.industry.trim() : "";
  const city = typeof cp?.city === "string" ? cp.city.trim() : "";
  const size = typeof cp?.size === "string" ? cp.size.trim() : "";
  const about =
    typeof cp?.hiringDescription === "string"
      ? cp.hiringDescription.trim()
      : typeof cp?.hiringRoles === "string"
        ? cp.hiringRoles.trim()
        : "";

  const displayName = companyName || "Entreprise";
  const uploadedLogo = resolveCompanyLogoUrl(user?.user_metadata);
  return {
    company_display_name: displayName,
    company_logo_url: uploadedLogo || companyInitialsLogoUrl(displayName),
    company_industry: industry,
    company_city: city,
    company_size: size,
    company_about: about,
  };
}
