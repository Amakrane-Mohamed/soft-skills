import {
  AUDIT_MATCHING_WEIGHTS,
  AUDIT_CONFIANCE,
  AUDIT_SOFT_SKILLS,
  AUDIT_VALUES,
  getSectorLabelById,
  getValueLabelById,
  resolveScenarioPackIds,
} from "@/lib/assessments/candidate-audit-data";
import { computeOrientation, scoreSectorScenarios } from "@/lib/assessments/scoring";
import type {
  Locale,
  MatchBreakdown,
  MatchExplanation,
  SoftSkillBand,
  SoftSkillScore,
  StudentOnboardingState,
} from "@/lib/onboarding/types";

function getBand(scorePercent: number): SoftSkillBand {
  if (scorePercent >= 70) return "acquis";
  if (scorePercent >= 40) return "en_progression";
  return "non_acquis";
}

export function buildAuditOrientationResult(
  state: StudentOnboardingState,
  testedSectors: string[],
  locale: Locale,
) {
  const affinities: Record<string, number> = {};
  for (const sectorId of testedSectors) {
    affinities[sectorId] = (affinities[sectorId] ?? 0) + 3;
  }

  const scenarioScores: Record<string, { rawScore: number; maxScore: number }> = {};
  let scenarioSoftSkills: SoftSkillScore[] = [];

  for (const sectorId of testedSectors) {
    const result = scoreSectorScenarios(sectorId, state.popskillsAnswers, locale);
    scenarioScores[sectorId] = { rawScore: result.rawScore, maxScore: result.maxScore };
    scenarioSoftSkills = [...scenarioSoftSkills, ...result.softSkillScores];
  }

  const { sectorFits, recommendedJobs } = computeOrientation(
    affinities,
    scenarioScores,
    locale,
  );

  const selfSoftSkills: SoftSkillScore[] = AUDIT_SOFT_SKILLS.skills.map((skill) => {
    const raw = state.selfAssessmentScores[skill.id] ?? 0;
    const score = Math.round((raw / 5) * 100);
    return {
      key: skill.id,
      label: locale === "en" ? skill.labelEn : skill.labelFr,
      score,
      band: getBand(score),
    };
  });

  const merged = new Map<string, SoftSkillScore>();
  for (const s of [...selfSoftSkills, ...scenarioSoftSkills]) {
    const existing = merged.get(s.label);
    if (!existing || s.score > existing.score) merged.set(s.label, s);
  }

  const dominantSoftSkills = [...merged.values()].sort((a, b) => b.score - a.score).slice(0, 5);

  return {
    sectorFits,
    recommendedJobs,
    dominantSoftSkills,
    recommendedSectors: testedSectors,
  };
}

function avg(nums: number[]): number {
  if (!nums.length) return 0;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

function scoreSelfAssessment(state: StudentOnboardingState): number {
  const scores = AUDIT_SOFT_SKILLS.skills
    .map((s) => state.selfAssessmentScores[s.id])
    .filter((n): n is number => typeof n === "number" && n >= 1 && n <= 5);
  if (!scores.length) return 0;
  return Math.round((avg(scores) / 5) * 100);
}

function scoreScenarioSoftSkills(state: StudentOnboardingState, locale: Locale): number {
  const tested =
    state.testedSectors.length > 0
      ? state.testedSectors
      : resolveScenarioPackIds(state.selectedSectors);
  if (!tested.length && !Object.keys(state.popskillsAnswers).length) return 0;
  const orientation = buildAuditOrientationResult(state, tested, locale);
  if (!orientation.dominantSoftSkills.length) return 0;
  const vals = orientation.dominantSoftSkills.map((s) => s.score);
  return Math.round(avg(vals));
}

function scoreValues(state: StudentOnboardingState): number {
  const ranked = state.rankedTopValues;
  if (ranked.length < 5) {
    const picked = state.selectedValues.length;
    return Math.round((picked / AUDIT_VALUES.pickCount) * 70);
  }
  return Math.min(100, 72 + ranked.length * 5);
}

function scoreEnvironment(state: StudentOnboardingState): number {
  const answers = Object.values(state.environmentAnswers).filter(Boolean);
  if (!answers.length) return 0;
  return Math.min(100, 60 + answers.length * 10);
}

function scoreSectorFit(state: StudentOnboardingState): number {
  if (state.sectorFits.length) {
    const vals = state.sectorFits.map((s) => s.fitPercent);
    return Math.round(avg(vals));
  }
  const selected = state.selectedSectors.length;
  if (!selected) return 0;
  return Math.min(95, 55 + selected * 8);
}

function scoreMotivation(state: StudentOnboardingState): number {
  const { targetJob, discoverJob, expectations } = state.careerProject;
  let score = 0;
  if (targetJob.trim()) score += 35;
  if (discoverJob.trim()) score += 25;
  score += Math.min(40, expectations.length * 8);
  return Math.min(100, score);
}

function scoreConfiance(state: StudentOnboardingState): number {
  const scores = AUDIT_CONFIANCE.skills
    .map((s) => state.confianceScores[s.id])
    .filter((n): n is number => typeof n === "number" && n >= 1 && n <= 5);
  if (!scores.length) return 0;
  return Math.round((avg(scores) / 5) * 100);
}

export function buildJobMatchScores(
  state: StudentOnboardingState,
  _locale: Locale,
): Array<{ job: string; score: number }> {
  const global = state.matchBreakdown?.global ?? 70;
  const sectorBase = state.sectorFits[0]?.fitPercent ?? global;
  return state.recommendedJobs.slice(0, 8).map((job, index) => ({
    job,
    score: Math.max(
      45,
      Math.min(98, Math.round(sectorBase - index * 4 + (global - sectorBase) * 0.2)),
    ),
  }));
}

export function computeCandidateMatch(
  state: StudentOnboardingState,
  locale: Locale,
): { breakdown: MatchBreakdown; explanations: MatchExplanation[] } {
  const selfPct = scoreSelfAssessment(state);
  const scenarioPct = scoreScenarioSoftSkills(state, locale);
  const softSkillsPct =
    selfPct && scenarioPct
      ? Math.round(selfPct * 0.4 + scenarioPct * 0.6)
      : selfPct || scenarioPct;

  const valuesPct = scoreValues(state);
  const environmentPct = scoreEnvironment(state);
  const sectorPct = scoreSectorFit(state);
  const motivationPct = scoreMotivation(state);
  const culturePct = scoreConfiance(state);

  const w = AUDIT_MATCHING_WEIGHTS;
  const globalScore = Math.round(
    softSkillsPct * w.softSkills +
      valuesPct * w.values +
      environmentPct * w.environment +
      sectorPct * w.sector +
      motivationPct * w.motivation,
  );

  const breakdown: MatchBreakdown = {
    softSkills: softSkillsPct,
    values: valuesPct,
    environment: environmentPct,
    sector: sectorPct,
    motivation: motivationPct,
    culture: culturePct,
    global: globalScore,
  };

  const explanations: MatchExplanation[] = [];

  if (state.rankedTopValues.length >= 3) {
    const topLabels = state.rankedTopValues
      .slice(0, 3)
      .map((id) => getValueLabelById(id, locale));
    explanations.push({
      key: "values",
      textFr: `Vous partagez des valeurs fortes (${topLabels.join(", ")})`,
      textEn: `You share strong values (${topLabels.join(", ")})`,
    });
  }

  const topSoft = state.softSkillScores
    .slice()
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);
  if (topSoft.length) {
    explanations.push({
      key: "soft-skills",
      textFr: `Vos soft-skills dominantes : ${topSoft.map((s) => s.label).join(", ")}`,
      textEn: `Your dominant soft skills: ${topSoft.map((s) => s.label).join(", ")}`,
    });
  }

  if (Object.keys(state.environmentAnswers).length >= 3) {
    explanations.push({
      key: "environment",
      textFr: "Votre environnement idéal est clairement défini",
      textEn: "Your ideal work environment is clearly defined",
    });
  }

  if (state.selectedSectors.length) {
    const labels = state.selectedSectors
      .slice(0, 3)
      .map((id) => getSectorLabelById(id, locale));
    explanations.push({
      key: "sector",
      textFr: `Secteurs compatibles : ${labels.join(", ")}`,
      textEn: `Compatible sectors: ${labels.join(", ")}`,
    });
  }

  return { breakdown, explanations };
}
