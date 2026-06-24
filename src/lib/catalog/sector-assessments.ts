import sectorAssessmentsData from "@/data/catalog/sector-assessments.json";

export type SectorAssessment = {
  id: string;
  emoji: string;
  labelFr: string;
  labelEn: string;
  experienceFr: string;
  experienceEn: string;
  softSkills: string[];
};

export const SECTOR_ASSESSMENTS = sectorAssessmentsData as SectorAssessment[];

export function getSectorById(id: string | null | undefined): SectorAssessment | undefined {
  if (!id) return undefined;
  return SECTOR_ASSESSMENTS.find((sector) => sector.id === id);
}

export function getSectorLabel(sector: SectorAssessment, locale: "fr" | "en"): string {
  return locale === "en" ? sector.labelEn : sector.labelFr;
}

export function getSectorExperienceLabel(sector: SectorAssessment, locale: "fr" | "en"): string {
  return locale === "en" ? sector.experienceEn : sector.experienceFr;
}

export function getAllSoftSkillLabels(): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const sector of SECTOR_ASSESSMENTS) {
    for (const skill of sector.softSkills) {
      const key = skill.trim().toLowerCase();
      if (!key || seen.has(key)) continue;
      seen.add(key);
      result.push(skill);
    }
  }
  return result.sort((a, b) => a.localeCompare(b, "fr"));
}
