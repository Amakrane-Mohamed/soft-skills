import referentialFamilies from "@/data/assessments/candidate-audit/referential-families.json";
import mappings from "@/data/assessments/referential-mappings.json";
import { AUDIT_SOFT_SKILLS } from "@/lib/assessments/candidate-audit-data";
import CONFIDENCE from "@/data/assessments/candidate-audit/step5-confiance.json";
import { scoreSectorScenarios } from "@/lib/assessments/scoring";
import type { Locale, SoftSkillBand, StudentOnboardingState } from "@/lib/onboarding/types";

const MAP = mappings as {
  audit13ToReferential: Record<string, string[]>;
};

function getBand(score: number): SoftSkillBand {
  if (score >= 70) return "acquis";
  if (score >= 40) return "en_progression";
  return "non_acquis";
}

export function buildReferentialSkillScores(state: StudentOnboardingState): Record<string, number> {
  const scores: Record<string, number> = {};

  for (const skill of AUDIT_SOFT_SKILLS.skills) {
    const raw = state.selfAssessmentScores[skill.id];
    if (typeof raw !== "number") continue;
    const pct = Math.round((raw / 5) * 100);
    const refs = MAP.audit13ToReferential[skill.id] ?? [skill.id];
    for (const refId of refs) {
      scores[refId] = Math.max(scores[refId] ?? 0, pct);
    }
  }

  for (const skill of CONFIDENCE.skills) {
    const raw = state.confianceScores[skill.id];
    if (typeof raw !== "number") continue;
    scores[skill.id] = Math.round((raw / 5) * 100);
  }

  for (const sectorId of state.testedSectors) {
    const result = scoreSectorScenarios(sectorId, state.popskillsAnswers, "fr");
    for (const s of result.softSkillScores) {
      const normalized = s.label.toLowerCase();
      for (const family of referentialFamilies.families) {
        for (const refId of family.skills) {
          if (normalized.includes(refId.replace(/-/g, " ")) || refId.includes(normalized.slice(0, 5))) {
            scores[refId] = Math.max(scores[refId] ?? 0, s.score);
          }
        }
      }
    }
  }

  return scores;
}

export function buildFamilyScores(
  referentialSkillScores: Record<string, number>,
): Record<string, number> {
  const families: Record<string, number> = {};
  for (const family of referentialFamilies.families) {
    const vals = family.skills
      .map((id) => referentialSkillScores[id])
      .filter((n): n is number => typeof n === "number");
    families[family.id] = vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0;
  }
  return families;
}

export function referentialSkillScoresToSoftSkillList(
  referentialSkillScores: Record<string, number>,
  locale: Locale,
) {
  const skillDefs = referentialFamilies.families.flatMap((f) =>
    f.skills.map((id) => ({
      id,
      labelFr: id.replace(/-/g, " "),
      labelEn: id.replace(/-/g, " "),
      familyId: f.id,
    })),
  );
  return skillDefs
    .map((s) => ({
      key: s.id,
      label: locale === "en" ? s.labelEn : s.labelFr,
      score: referentialSkillScores[s.id] ?? 0,
      band: getBand(referentialSkillScores[s.id] ?? 0),
    }))
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score);
}

export { referentialFamilies };
