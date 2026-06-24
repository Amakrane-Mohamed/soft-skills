import type { CompanyProfilePayload } from "@/lib/onboarding/company-types";

const sectorsFr: Record<string, string> = {
  tech: "Technologie & numérique",
  rh: "Ressources humaines / Conseil",
  finance: "Finance & assurance",
  industry: "Industrie & production",
  retail: "Commerce & distribution",
  health: "Santé & social",
  other: "Autre",
};

const sectorsEn: Record<string, string> = {
  tech: "Technology & digital",
  rh: "HR & consulting",
  finance: "Finance & insurance",
  industry: "Industry & manufacturing",
  retail: "Retail & distribution",
  health: "Health & social",
  other: "Other",
};

const sizesFr: Record<string, string> = {
  "1-10": "1 à 10 employés",
  "11-50": "11 à 50 employés",
  "51-200": "51 à 200 employés",
  "200+": "Plus de 200 employés",
};

const sizesEn: Record<string, string> = {
  "1-10": "1–10 employees",
  "11-50": "11–50 employees",
  "51-200": "51–200 employees",
  "200+": "200+ employees",
};

export function getIndustryLabel(profile: CompanyProfilePayload, locale: string): string {
  const map = locale === "en" ? sectorsEn : sectorsFr;
  return map[profile.industry] ?? profile.industry ?? "—";
}

export function getCompanySizeLabel(profile: CompanyProfilePayload, locale: string): string {
  const map = locale === "en" ? sizesEn : sizesFr;
  return map[profile.size] ?? profile.size ?? "—";
}
