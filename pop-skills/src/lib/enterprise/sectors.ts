import profileOptions from "@/data/company/profile-options.json";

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

export function sectorLabel(lang: SectorLocale, value: string): string {
  return companySectorOptions[lang].find((s) => s.value === value)?.label ?? value;
}

export function sizeLabel(lang: SectorLocale, value: string): string {
  return companySizeOptions[lang].find((s) => s.value === value)?.label ?? value;
}
