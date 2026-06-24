/** Dicebear initials logo for a company name (same pattern as existing mocks). */
export function companyInitialsLogoUrl(companyName: string): string {
  const seed = companyName.trim() || "Company";
  const q = new URLSearchParams({
    seed,
    backgroundType: "gradientLinear",
  });
  return `https://api.dicebear.com/9.x/initials/svg?${q.toString()}`;
}

export function isDicebearInitialsLogoUrl(url: string): boolean {
  const value = url.trim();
  return value.includes("api.dicebear.com") && value.includes("/initials/");
}

/** Prefer uploaded logo; ignore stored Dicebear placeholders from old offer snapshots. */
export function resolveCompanyLogoUrlForDisplay(
  companyName: string,
  storedLogoUrl?: string | null,
  uploadedLogoUrl?: string | null,
): string {
  const uploaded = (uploadedLogoUrl ?? "").trim();
  if (uploaded) return uploaded;

  const stored = (storedLogoUrl ?? "").trim();
  if (stored && !isDicebearInitialsLogoUrl(stored)) return stored;

  return companyInitialsLogoUrl(companyName.trim() || "Entreprise");
}

/** Uploaded company logo only — empty when none was set in onboarding / profile. */
export function resolveCompanyLogoUrl(userMetadata: unknown): string {
  if (!userMetadata || typeof userMetadata !== "object") return "";
  const cp = (userMetadata as Record<string, unknown>).company_profile;
  if (!cp || typeof cp !== "object") return "";
  const logoUrl = (cp as Record<string, unknown>).logoUrl;
  return typeof logoUrl === "string" ? logoUrl.trim() : "";
}
