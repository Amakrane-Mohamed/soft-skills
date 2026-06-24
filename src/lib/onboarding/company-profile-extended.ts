import type { SocialPlatformId } from "@/lib/onboarding/social-platforms";
import { isSocialPlatformId } from "@/lib/onboarding/social-platforms";

export type SocialLink = { id: string; platform: SocialPlatformId; url: string };
export type TeamMember = { id: string; name: string; role: string; photoUrl?: string };
export type CultureCard = { id: string; title: string; body: string };
export type CompanyMediaItem = { id: string; url: string; type: "image" | "video" };

/** Persisted under `user_metadata.company_profile_extended` */
export type CompanyProfileExtended = {
  profileVisible: boolean;
  socialLinks: SocialLink[];
  teamMembers: TeamMember[];
  cultureCards: CultureCard[];
  benefits: string[];
  mediaItems: CompanyMediaItem[];
};

export const EMPTY_COMPANY_PROFILE_EXTENDED: CompanyProfileExtended = {
  profileVisible: true,
  socialLinks: [],
  teamMembers: [],
  cultureCards: [],
  benefits: [],
  mediaItems: [],
};

function parseMediaItems(raw: unknown): CompanyMediaItem[] {
  if (Array.isArray(raw)) {
    return raw
      .map((item) => {
        if (!item || typeof item !== "object") return null;
        const o = item as Record<string, unknown>;
        const url = typeof o.url === "string" ? o.url.trim() : "";
        if (!url) return null;
        const type = o.type === "video" ? "video" : "image";
        const id = typeof o.id === "string" && o.id.trim().length > 0 ? o.id.trim() : url;
        return { id, url, type } satisfies CompanyMediaItem;
      })
      .filter((item): item is CompanyMediaItem => item !== null);
  }
  return [];
}

export function parseCompanyProfileExtended(raw: unknown): CompanyProfileExtended {
  if (!raw || typeof raw !== "object") return { ...EMPTY_COMPANY_PROFILE_EXTENDED };
  const o = raw as Record<string, unknown>;
  return {
    profileVisible: typeof o.profileVisible === "boolean" ? o.profileVisible : true,
    socialLinks: Array.isArray(o.socialLinks)
      ? (o.socialLinks as SocialLink[])
          .filter((s) => s && typeof s.id === "string" && typeof s.url === "string")
          .map((s) => ({
            id: s.id,
            url: s.url,
            platform: isSocialPlatformId(s.platform) ? s.platform : "web",
          }))
      : [],
    teamMembers: Array.isArray(o.teamMembers)
      ? (o.teamMembers as TeamMember[])
          .filter((t) => t && typeof t.id === "string" && typeof t.name === "string")
          .map((t) => ({
            id: t.id,
            name: t.name,
            role: typeof t.role === "string" ? t.role : "",
            photoUrl:
              typeof t.photoUrl === "string" && t.photoUrl.trim().length > 0 ? t.photoUrl.trim() : undefined,
          }))
      : [],
    cultureCards: Array.isArray(o.cultureCards)
      ? (o.cultureCards as CultureCard[]).filter((c) => c && typeof c.id === "string")
      : [],
    benefits: Array.isArray(o.benefits)
      ? (o.benefits as string[]).filter((b): b is string => typeof b === "string")
      : [],
    mediaItems: (() => {
      const items = parseMediaItems(o.mediaItems);
      if (items.length > 0) return items;
      if (!Array.isArray(o.mediaUrls)) return [];
      return (o.mediaUrls as string[])
        .filter((u): u is string => typeof u === "string" && u.trim().length > 0)
        .map((url, i) => ({ id: `legacy-${i}`, url: url.trim(), type: "image" as const }));
    })(),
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
    mediaItems: patch.mediaItems ?? base.mediaItems,
  };
}
