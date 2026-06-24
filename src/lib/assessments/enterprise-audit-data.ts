import part1 from "@/data/assessments/enterprise-audit/part1-identification.json";
import part2 from "@/data/assessments/enterprise-audit/part2-culture.json";
import part3 from "@/data/assessments/enterprise-audit/part3-recruitment.json";
import part4 from "@/data/assessments/enterprise-audit/part4-soft-skills.json";
import part5 from "@/data/assessments/enterprise-audit/part5-matching.json";
import part6 from "@/data/assessments/enterprise-audit/part6-training.json";
import part7 from "@/data/assessments/enterprise-audit/part7-integration.json";
import part8 from "@/data/assessments/enterprise-audit/part8-popskills.json";
import type { Locale } from "@/lib/onboarding/types";

export const ENT_PART1 = part1;
export const ENT_PART2 = part2;
export const ENT_PART3 = part3;
export const ENT_PART4 = part4;
export const ENT_PART5 = part5;
export const ENT_PART6 = part6;
export const ENT_PART7 = part7;
export const ENT_PART8 = part8;

export function entLabel(item: { labelFr: string; labelEn: string }, locale: Locale) {
  return locale === "en" ? item.labelEn : item.labelFr;
}

export function entSectorLabel(sectorId: string, locale: Locale) {
  const s = part1.sectors.find((x) => x.id === sectorId);
  return s ? entLabel(s, locale) : sectorId;
}
