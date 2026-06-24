export const SOCIAL_PLATFORM_IDS = [
  "linkedin",
  "behance",
  "instagram",
  "facebook",
  "x",
  "youtube",
  "tiktok",
  "github",
  "web",
] as const;

export type SocialPlatformId = (typeof SOCIAL_PLATFORM_IDS)[number];

export const SOCIAL_PLATFORM_META: Record<
  SocialPlatformId,
  {
    labelFr: string;
    labelEn: string;
    matchers: string[];
    placeholderFr: string;
    placeholderEn: string;
  }
> = {
  linkedin: {
    labelFr: "LinkedIn",
    labelEn: "LinkedIn",
    matchers: ["linkedin.com"],
    placeholderFr: "https://linkedin.com/company/…",
    placeholderEn: "https://linkedin.com/company/…",
  },
  behance: {
    labelFr: "Behance",
    labelEn: "Behance",
    matchers: ["behance.net"],
    placeholderFr: "https://behance.net/…",
    placeholderEn: "https://behance.net/…",
  },
  instagram: {
    labelFr: "Instagram",
    labelEn: "Instagram",
    matchers: ["instagram.com"],
    placeholderFr: "https://instagram.com/…",
    placeholderEn: "https://instagram.com/…",
  },
  facebook: {
    labelFr: "Facebook",
    labelEn: "Facebook",
    matchers: ["facebook.com", "fb.com"],
    placeholderFr: "https://facebook.com/…",
    placeholderEn: "https://facebook.com/…",
  },
  x: {
    labelFr: "X",
    labelEn: "X",
    matchers: ["x.com", "twitter.com"],
    placeholderFr: "https://x.com/…",
    placeholderEn: "https://x.com/…",
  },
  youtube: {
    labelFr: "YouTube",
    labelEn: "YouTube",
    matchers: ["youtube.com", "youtu.be"],
    placeholderFr: "https://youtube.com/@…",
    placeholderEn: "https://youtube.com/@…",
  },
  tiktok: {
    labelFr: "TikTok",
    labelEn: "TikTok",
    matchers: ["tiktok.com"],
    placeholderFr: "https://tiktok.com/@…",
    placeholderEn: "https://tiktok.com/@…",
  },
  github: {
    labelFr: "GitHub",
    labelEn: "GitHub",
    matchers: ["github.com"],
    placeholderFr: "https://github.com/…",
    placeholderEn: "https://github.com/…",
  },
  web: {
    labelFr: "Site web",
    labelEn: "Website",
    matchers: [],
    placeholderFr: "https://www.votre-site.com",
    placeholderEn: "https://www.your-site.com",
  },
};

export function isSocialPlatformId(value: string): value is SocialPlatformId {
  return (SOCIAL_PLATFORM_IDS as readonly string[]).includes(value);
}

export function detectSocialPlatform(url: string): SocialPlatformId {
  const u = url.toLowerCase();
  for (const id of SOCIAL_PLATFORM_IDS) {
    if (id === "web") continue;
    if (SOCIAL_PLATFORM_META[id].matchers.some((matcher) => u.includes(matcher))) {
      return id;
    }
  }
  return "web";
}

export function socialPlatformLabel(platform: SocialPlatformId, isEn: boolean): string {
  const meta = SOCIAL_PLATFORM_META[platform];
  return isEn ? meta.labelEn : meta.labelFr;
}

export function socialPlatformPlaceholder(platform: SocialPlatformId, isEn: boolean): string {
  const meta = SOCIAL_PLATFORM_META[platform];
  return isEn ? meta.placeholderEn : meta.placeholderFr;
}
