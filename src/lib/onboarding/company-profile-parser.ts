import {
  EMPTY_COMPANY_PROFILE,
  type CompanyProfilePayload,
} from "@/lib/onboarding/company-types";

export function parseCompanyProfileFromMetadata(
  raw: unknown,
): CompanyProfilePayload {
  if (!raw || typeof raw !== "object") return { ...EMPTY_COMPANY_PROFILE };
  const o = raw as Record<string, unknown>;
  return {
    companyName: typeof o.companyName === "string" ? o.companyName : "",
    siret: typeof o.siret === "string" ? o.siret : "",
    city: typeof o.city === "string" ? o.city : "",
    industry: typeof o.industry === "string" ? o.industry : "",
    size: typeof o.size === "string" ? o.size : "",
    website: typeof o.website === "string" ? o.website : "",
    cultureType: typeof o.cultureType === "string" ? o.cultureType : "",
    hiringRoles: typeof o.hiringRoles === "string" ? o.hiringRoles : "",
    hiringSoftSkills: Array.isArray(o.hiringSoftSkills)
      ? o.hiringSoftSkills.filter((v): v is string => typeof v === "string")
      : [],
    hiringUrgency:
      o.hiringUrgency === "low" ||
      o.hiringUrgency === "normal" ||
      o.hiringUrgency === "urgent"
        ? o.hiringUrgency
        : "",
    hiringDescription:
      typeof o.hiringDescription === "string" ? o.hiringDescription : "",
    contactEmail: typeof o.contactEmail === "string" ? o.contactEmail : "",
    phone: typeof o.phone === "string" ? o.phone : "",
    contactFullName: typeof o.contactFullName === "string" ? o.contactFullName : "",
    addressLine: typeof o.addressLine === "string" ? o.addressLine : "",
    logoUrl: typeof o.logoUrl === "string" ? o.logoUrl : "",
  };
}
