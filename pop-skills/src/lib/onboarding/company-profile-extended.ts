export type SocialLink = { id: string; platform: "linkedin" | "behance" | "instagram" | "web"; url: string };
export type TeamMember = { id: string; name: string; role: string };
export type CultureCard = { id: string; title: string; body: string };

/** Persisted under `user_metadata.company_profile_extended` */
export type CompanyProfileExtended = {
  profileVisible: boolean;
  socialLinks: SocialLink[];
  teamMembers: TeamMember[];
  cultureCards: CultureCard[];
  benefits: string[];
  /** Extra image URLs for gallery (placeholders ok) */
  mediaUrls: string[];
};

export const EMPTY_COMPANY_PROFILE_EXTENDED: CompanyProfileExtended = {
  profileVisible: true,
  socialLinks: [],
  teamMembers: [],
  cultureCards: [],
  benefits: [],
  mediaUrls: [],
};

export function parseCompanyProfileExtended(raw: unknown): CompanyProfileExtended {
  if (!raw || typeof raw !== "object") return { ...EMPTY_COMPANY_PROFILE_EXTENDED };
  const o = raw as Record<string, unknown>;
  return {
    profileVisible: typeof o.profileVisible === "boolean" ? o.profileVisible : true,
    socialLinks: Array.isArray(o.socialLinks)
      ? (o.socialLinks as SocialLink[]).filter((s) => s && typeof s.id === "string")
      : [],
    teamMembers: Array.isArray(o.teamMembers)
      ? (o.teamMembers as TeamMember[]).filter((t) => t && typeof t.id === "string")
      : [],
    cultureCards: Array.isArray(o.cultureCards)
      ? (o.cultureCards as CultureCard[]).filter((c) => c && typeof c.id === "string")
      : [],
    benefits: Array.isArray(o.benefits)
      ? (o.benefits as string[]).filter((b): b is string => typeof b === "string")
      : [],
    mediaUrls: Array.isArray(o.mediaUrls)
      ? (o.mediaUrls as string[]).filter((u): u is string => typeof u === "string")
      : [],
  };
}

export function mergeCompanyProfileExtended(
  base: CompanyProfileExtended,
  patch: Partial<CompanyProfileExtended>,
): CompanyProfileExtended {
  return {
    profileVisible: patch.profileVisible ?? base.profileVisible,
    socialLinks: patch.socialLinks ?? base.socialLinks,
    teamMembers: patch.teamMembers ?? base.teamMembers,
    cultureCards: patch.cultureCards ?? base.cultureCards,
    benefits: patch.benefits ?? base.benefits,
    mediaUrls: patch.mediaUrls ?? base.mediaUrls,
  };
}
