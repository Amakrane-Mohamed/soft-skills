/** Dicebear initials logo for a company name (same pattern as existing mocks). */
export function companyInitialsLogoUrl(companyName: string): string {
  const seed = companyName.trim() || "Company";
  const q = new URLSearchParams({
    seed,
    backgroundType: "gradientLinear",
  });
  return `https://api.dicebear.com/9.x/initials/svg?${q.toString()}`;
}

/** Uploaded company logo only — empty when none was set in onboarding / profile. */
export function resolveCompanyLogoUrl(userMetadata: unknown): string {
  if (!userMetadata || typeof userMetadata !== "object") return "";
  const cp = (userMetadata as Record<string, unknown>).company_profile;
  if (!cp || typeof cp !== "object") return "";
  const logoUrl = (cp as Record<string, unknown>).logoUrl;
  return typeof logoUrl === "string" ? logoUrl.trim() : "";
}
