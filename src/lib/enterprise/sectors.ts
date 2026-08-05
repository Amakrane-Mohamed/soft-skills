import profileOptions from "@/data/company/profile-options.json";
import part1Identification from "@/data/assessments/enterprise-audit/part1-identification.json";

export type SectorLocale = "fr" | "en";

type SectorOpt = { value: string; label: string };
type SizeOpt = { value: string; label: string };

/** Source: `src/data/company/profile-options.json` */
export const companySectorOptions: Record<SectorLocale, SectorOpt[]> = {
  fr: profileOptions.sectors.fr,
  en: profileOptions.sectors.en,
};

/** Source: `src/data/company/profile-options.json` */
export const companySizeOptions: Record<SectorLocale, SizeOpt[]> = {
  fr: profileOptions.sizes.fr,
  en: profileOptions.sizes.en,
};

const auditSectorLabels = new Map(
  part1Identification.sectors.map((s) => [
    s.id,
    { fr: s.labelFr, en: s.labelEn } as const,
  ]),
);

export function sectorLabel(lang: SectorLocale, value: string): string {
  const fromSettings = companySectorOptions[lang].find((s) => s.value === value)?.label;
  if (fromSettings) return fromSettings;
  const fromAudit = auditSectorLabels.get(value);
  if (fromAudit) return fromAudit[lang];
  // Humanize leftover slugs like "cybersecurite"
  return value
    .split(/[-_]/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function sizeLabel(lang: SectorLocale, value: string): string {
  return companySizeOptions[lang].find((s) => s.value === value)?.label ?? value;
}
