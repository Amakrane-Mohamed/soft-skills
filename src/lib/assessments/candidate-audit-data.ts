import step1Profile from "@/data/assessments/candidate-audit/step1-profile.json";
import step2Sectors from "@/data/assessments/candidate-audit/step2-sectors.json";
import step3Environment from "@/data/assessments/candidate-audit/step3-environment.json";
import step4Values from "@/data/assessments/candidate-audit/step4-values.json";
import step5SoftSkills from "@/data/assessments/candidate-audit/step5-soft-skills.json";
import step5Confiance from "@/data/assessments/candidate-audit/step5-confiance.json";
import step7Career from "@/data/assessments/candidate-audit/step7-career-project.json";
import step8Availability from "@/data/assessments/candidate-audit/step8-availability.json";
import matchingWeights from "@/data/assessments/candidate-audit/matching-weights.json";
import referentialFamilies from "@/data/assessments/candidate-audit/referential-families.json";
import type { Locale } from "@/lib/onboarding/types";

export type AuditOption = {
  key?: string;
  id?: string;
  labelFr: string;
  labelEn: string;
  scenarioPackId?: string | null;
};

export const AUDIT_PROFILE = step1Profile;
export const AUDIT_SECTORS = step2Sectors;
export const AUDIT_ENVIRONMENT = step3Environment;
export const AUDIT_VALUES = step4Values;
export const AUDIT_SOFT_SKILLS = step5SoftSkills;
export const AUDIT_CONFIANCE = step5Confiance;
export const AUDIT_CAREER = step7Career;
export const AUDIT_AVAILABILITY = step8Availability;
export const AUDIT_MATCHING_WEIGHTS = matchingWeights;
export const AUDIT_REFERENTIAL = referentialFamilies;

export const AUDIT_TOTAL_STEPS = 8;

export function localizeLabel(item: { labelFr: string; labelEn: string }, locale: Locale) {
  return locale === "en" ? item.labelEn : item.labelFr;
}

export function resolveScenarioPackIds(selectedSectorIds: string[]): string[] {
  const packs = new Set<string>();
  for (const sectorId of selectedSectorIds) {
    const entry = AUDIT_SECTORS.sectors.find((s) => s.id === sectorId);
    if (entry?.scenarioPackId) packs.add(entry.scenarioPackId);
  }
  return [...packs];
}

export function getSectorLabelById(sectorId: string, locale: Locale): string {
  const entry = AUDIT_SECTORS.sectors.find((s) => s.id === sectorId);
  if (!entry) return sectorId;
  return localizeLabel(entry, locale);
}

export function getValueLabelById(valueId: string, locale: Locale): string {
  const entry = AUDIT_VALUES.values.find((v) => v.id === valueId);
  if (!entry) return valueId;
  return localizeLabel(entry, locale);
}
