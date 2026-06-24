import bilanData from "@/data/assessments/step1-bilan-qcm.json";
import jobRecommendations from "@/data/assessments/step3-job-recommendations.json";
import { SECTOR_SCENARIO_PACKS } from "@/lib/assessments/sector-scenario-packs";
import type { Locale, SoftSkillBand, SoftSkillScore } from "@/lib/onboarding/types";

export type BilanOption = {
  key: string;
  labelFr: string;
  labelEn: string;
  profile: string;
  sectors: Record<string, number>;
};

export type BilanQuestion = {
  id: string;
  textFr: string;
  textEn: string;
  options: BilanOption[];
};

export type ScenarioChoice = {
  key: string;
  labelFr: string;
  labelEn: string;
  score: number;
};

export type SectorScenario = {
  id: string;
  textFr: string;
  textEn: string;
  choices: ScenarioChoice[];
};

export type SectorScenarioPack = {
  sectorId: string;
  labelFr: string;
  labelEn: string;
  softSkills: string[];
  scenarios: SectorScenario[];
};

export type SectorFitResult = {
  sectorId: string;
  label: string;
  scenarioScore: number;
  scenarioMax: number;
  bilanWeight: number;
  fitPercent: number;
};

export type OrientationResult = {
  profileType: string;
  profileSummary: string;
  recommendedSectors: string[];
  sectorFits: SectorFitResult[];
  recommendedJobs: string[];
  dominantSoftSkills: SoftSkillScore[];
};

const BILAN = bilanData as unknown as {
  questionsPerPage: number;
  profiles: Record<
    string,
    { labelFr: string; labelEn: string; summaryFr: string; summaryEn: string }
  >;
  questions: BilanQuestion[];
};

const JOBS = jobRecommendations as Record<string, { jobsFr: string[]; jobsEn: string[] }>;

export const BILAN_QUESTIONS = BILAN.questions;
export const BILAN_QUESTIONS_PER_PAGE = BILAN.questionsPerPage;
export const BILAN_TOTAL_PAGES = Math.ceil(BILAN.questions.length / BILAN.questionsPerPage);

export function getSectorScenarioPack(sectorId: string): SectorScenarioPack | undefined {
  return SECTOR_SCENARIO_PACKS[sectorId];
}

export function getSectorsWithScenarios(): string[] {
  return Object.keys(SECTOR_SCENARIO_PACKS);
}

export function localizeBilanQuestion(question: BilanQuestion, locale: Locale) {
  return {
    id: question.id,
    text: locale === "en" ? question.textEn : question.textFr,
    options: question.options.map((opt) => ({
      key: opt.key,
      label: locale === "en" ? opt.labelEn : opt.labelFr,
    })),
  };
}

export function localizeScenario(scenario: SectorScenario, locale: Locale) {
  return {
    id: scenario.id,
    text: locale === "en" ? scenario.textEn : scenario.textFr,
    choices: scenario.choices.map((c) => ({
      key: c.key,
      label: locale === "en" ? c.labelEn : c.labelFr,
    })),
  };
}

function getBand(scorePercent: number): SoftSkillBand {
  if (scorePercent >= 70) return "acquis";
  if (scorePercent >= 40) return "en_progression";
  return "non_acquis";
}

export function scoreBilan(
  answers: Record<string, string>,
  locale: Locale,
): {
  profileType: string;
  profileSummary: string;
  sectorAffinities: Record<string, number>;
  recommendedSectors: string[];
} {
  const profileScores: Record<string, number> = {};
  const sectorAffinities: Record<string, number> = {};

  for (const question of BILAN.questions) {
    const answerKey = answers[question.id];
    if (!answerKey) continue;
    const option = question.options.find((o) => o.key === answerKey);
    if (!option) continue;

    profileScores[option.profile] = (profileScores[option.profile] ?? 0) + 1;
    for (const [sectorId, weight] of Object.entries(option.sectors)) {
      sectorAffinities[sectorId] = (sectorAffinities[sectorId] ?? 0) + weight;
    }
  }

  const topProfile =
    Object.entries(profileScores).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "stabilite";
  const profile = BILAN.profiles[topProfile] ?? BILAN.profiles.stabilite;

  const recommendedSectors = Object.entries(sectorAffinities)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([id]) => id);

  return {
    profileType: locale === "en" ? profile.labelEn : profile.labelFr,
    profileSummary: locale === "en" ? profile.summaryEn : profile.summaryFr,
    sectorAffinities,
    recommendedSectors: recommendedSectors.length > 0 ? recommendedSectors : ["finance"],
  };
}

export function scoreSectorScenarios(
  sectorId: string,
  answers: Record<string, string>,
  locale: Locale,
): { rawScore: number; maxScore: number; softSkillScores: SoftSkillScore[] } {
  const pack = getSectorScenarioPack(sectorId);
  if (!pack) {
    return { rawScore: 0, maxScore: 30, softSkillScores: [] };
  }

  let rawScore = 0;
  const maxScore = pack.scenarios.length * 3;

  for (const scenario of pack.scenarios) {
    const answerKey = answers[scenario.id];
    const choice = scenario.choices.find((c) => c.key === answerKey);
    if (choice) rawScore += choice.score;
  }

  const percent = maxScore > 0 ? Math.round((rawScore / maxScore) * 100) : 0;
  const softSkillScores: SoftSkillScore[] = pack.softSkills.map((skill, index) => {
    const slice = pack.scenarios[index];
    const answerKey = slice ? answers[slice.id] : undefined;
    const choice = slice?.choices.find((c) => c.key === answerKey);
    const itemScore = choice ? Math.round((choice.score / 3) * 100) : 0;
    return {
      key: `sector_${sectorId}_${index}`,
      label: skill,
      score: itemScore,
      band: getBand(itemScore),
    };
  });

  void locale;
  return { rawScore, maxScore, softSkillScores };
}

export function computeOrientation(
  bilanAffinities: Record<string, number>,
  scenarioScores: Record<string, { rawScore: number; maxScore: number }>,
  locale: Locale,
): { sectorFits: SectorFitResult[]; recommendedJobs: string[] } {
  const allSectorIds = new Set([
    ...Object.keys(bilanAffinities),
    ...Object.keys(scenarioScores),
  ]);

  const maxBilan = Math.max(1, ...Object.values(bilanAffinities));
  const sectorFits: SectorFitResult[] = [];

  for (const sectorId of allSectorIds) {
    const bilanWeight = (bilanAffinities[sectorId] ?? 0) / maxBilan;
    const scenario = scenarioScores[sectorId];
    const scenarioScore = scenario?.rawScore ?? 0;
    const scenarioMax = scenario?.maxScore ?? 30;
    const scenarioRatio = scenarioMax > 0 ? scenarioScore / scenarioMax : 0;

    const combined = scenario
      ? scenarioRatio * 0.6 + bilanWeight * 0.4
      : bilanWeight;
    const fitPercent = Math.round(combined * 100);

    const pack = getSectorScenarioPack(sectorId);
    const label =
      pack != null
        ? locale === "en"
          ? pack.labelEn
          : pack.labelFr
        : sectorId;

    sectorFits.push({
      sectorId,
      label,
      scenarioScore,
      scenarioMax,
      bilanWeight: Math.round(bilanWeight * 100),
      fitPercent,
    });
  }

  sectorFits.sort((a, b) => b.fitPercent - a.fitPercent);

  const topSector = sectorFits[0]?.sectorId;
  const jobs = topSector ? (JOBS[topSector] ?? JOBS.finance) : JOBS.finance;
  const recommendedJobs = locale === "en" ? jobs.jobsEn : jobs.jobsFr;

  return { sectorFits, recommendedJobs };
}

export function buildOrientationResult(
  bilanAnswers: Record<string, string>,
  scenarioAnswers: Record<string, string>,
  testedSectors: string[],
  locale: Locale,
): OrientationResult {
  const bilan = scoreBilan(bilanAnswers, locale);

  const scenarioScores: Record<string, { rawScore: number; maxScore: number }> = {};
  let allSoftSkills: SoftSkillScore[] = [];

  for (const sectorId of testedSectors) {
    const result = scoreSectorScenarios(sectorId, scenarioAnswers, locale);
    scenarioScores[sectorId] = { rawScore: result.rawScore, maxScore: result.maxScore };
    allSoftSkills = [...allSoftSkills, ...result.softSkillScores];
  }

  const { sectorFits, recommendedJobs } = computeOrientation(
    bilan.sectorAffinities,
    scenarioScores,
    locale,
  );

  const dominantSoftSkills = [...allSoftSkills]
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  return {
    profileType: bilan.profileType,
    profileSummary: bilan.profileSummary,
    recommendedSectors: bilan.recommendedSectors,
    sectorFits,
    recommendedJobs,
    dominantSoftSkills,
  };
}
