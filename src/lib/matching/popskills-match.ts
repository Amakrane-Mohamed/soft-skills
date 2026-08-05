import matchingWeights from "@/data/assessments/candidate-audit/matching-weights.json";
import mappings from "@/data/assessments/referential-mappings.json";
import part4SoftSkills from "@/data/assessments/enterprise-audit/part4-soft-skills.json";
import part1 from "@/data/assessments/enterprise-audit/part1-identification.json";
import { resolveScenarioPackIds } from "@/lib/assessments/candidate-audit-data";
import { buildReferentialSkillScores } from "@/lib/assessments/referential-scoring";
import type {
  EnterpriseOnboardingState,
  Locale,
  StudentOnboardingState,
} from "@/lib/onboarding/types";
import type {
  CandidateAuditProfile,
  CompatibleEnterpriseResult,
  EnterpriseAuditProfile,
  PopSkillsMatchResult,
} from "@/lib/matching/popskills-match-types";

const ENV_MAP = (mappings as { environmentCompatibility: Record<string, Record<string, string[]>> })
  .environmentCompatibility;
const SECTOR_ALIASES = (mappings as { sectorAliases: Record<string, string> }).sectorAliases;
const JOB_KEYWORDS = (mappings as { jobKeywords: Record<string, string[]> }).jobKeywords;

function overlapRatio(a: string[], b: string[]): number {
  if (!a.length || !b.length) return 0;
  const setB = new Set(b);
  const hits = a.filter((x) => setB.has(x)).length;
  return hits / Math.max(a.length, b.length);
}

function avg(nums: number[]): number {
  return nums.length ? nums.reduce((x, y) => x + y, 0) / nums.length : 0;
}

export function studentStateToAuditProfile(state: StudentOnboardingState): CandidateAuditProfile {
  const referentialSkillScores =
    Object.keys(state.referentialSkillScores).length > 0
      ? state.referentialSkillScores
      : buildReferentialSkillScores(state);

  return {
    referentialSkillScores,
    familyScores: state.familyScores,
    selectedValues: state.selectedValues,
    rankedTopValues: state.rankedTopValues.length ? state.rankedTopValues : state.selectedValues.slice(0, 5),
    environmentAnswers: state.environmentAnswers,
    selectedSectors: state.selectedSectors,
    sectorPackIds: resolveScenarioPackIds(state.selectedSectors),
    careerExpectations: state.careerProject.expectations,
    targetJob: state.careerProject.targetJob,
    discoverJob: state.careerProject.discoverJob,
    contractTypes: state.availability.contractTypes,
    mobility: state.availability.mobility,
    dominantSoftSkillLabels: state.softSkillScores.map((s) => s.label),
  };
}

export function enterpriseStateToAuditProfile(
  enterpriseId: string,
  state: EnterpriseOnboardingState,
): EnterpriseAuditProfile {
  const sector = part1.sectors.find((s) => s.id === state.identification.sectorId);
  return {
    enterpriseId,
    companyName: state.identification.companyName,
    sectorId: state.identification.sectorId,
    city: state.identification.city,
    companyValues: state.culture.companyValues,
    environmentType: state.culture.environmentType,
    managementMode: state.culture.managementMode,
    prioritySoftSkills: state.softSkills.rankedPrioritySoftSkills,
    selectedSoftSkills: state.softSkills.selectedSoftSkills,
    recruitmentPriority: state.matching.recruitmentPriority,
    profileOpenness: state.matching.profileOpenness,
    trainingTopics: state.training.trainingTopics,
    hrPriority: state.training.hrPriority,
    welcomeCapacity: state.integration.welcomeCapacity,
    supervisionCapacity: state.integration.supervisionCapacity,
    successOutcomes: state.integration.successOutcomes,
    trainsSoftSkills: state.training.trainsSoftSkills,
    currentlyRecruiting: state.recruitment.currentlyRecruiting,
    recruitmentDifficulties: state.recruitment.difficulties,
    failureReasons: state.recruitment.failureReasons,
    wantsEnterpriseScore: state.popskills.wantsEnterpriseScore === true,
  };
}

function enterpriseSkillReferentialIds(skillIds: string[]): string[] {
  const ids = new Set<string>();
  for (const id of skillIds) {
    const entry = part4SoftSkills.skills.find((s) => s.id === id);
    if (entry) {
      for (const ref of entry.referentialIds) ids.add(ref);
    }
  }
  return [...ids];
}

function scoreSoftSkillsMatch(candidate: CandidateAuditProfile, enterprise: EnterpriseAuditProfile): number {
  const enterpriseRefs = enterpriseSkillReferentialIds(
    enterprise.prioritySoftSkills.length
      ? enterprise.prioritySoftSkills
      : enterprise.selectedSoftSkills.slice(0, 5),
  );
  if (!enterpriseRefs.length) return 50;
  const vals = enterpriseRefs.map((ref) => candidate.referentialSkillScores[ref] ?? 0);
  return Math.round(avg(vals));
}

function scoreValuesMatch(candidate: CandidateAuditProfile, enterprise: EnterpriseAuditProfile): number {
  const candidateTop = candidate.rankedTopValues.length ? candidate.rankedTopValues : candidate.selectedValues;
  return Math.round(overlapRatio(candidateTop, enterprise.companyValues) * 100);
}

function scoreEnvironmentMatch(candidate: CandidateAuditProfile, enterprise: EnterpriseAuditProfile): number {
  let hits = 0;
  let checks = 0;
  for (const [questionId, answer] of Object.entries(candidate.environmentAnswers)) {
    const compatList = ENV_MAP[questionId]?.[answer];
    if (!compatList) continue;
    checks += 1;
    if (questionId === "autonomy" && compatList.includes(enterprise.managementMode)) hits += 1;
    else if (compatList.includes(enterprise.environmentType)) hits += 1;
  }
  if (!checks) return 50;
  return Math.round((hits / checks) * 100);
}

function scoreSectorMatch(candidate: CandidateAuditProfile, enterprise: EnterpriseAuditProfile): number {
  const entPack =
    part1.sectors.find((s) => s.id === enterprise.sectorId)?.scenarioPackId ??
    SECTOR_ALIASES[enterprise.sectorId] ??
    enterprise.sectorId;
  if (candidate.sectorPackIds.includes(entPack)) return 95;
  const related = candidate.selectedSectors.some((id) => {
    const pack = resolveScenarioPackIds([id])[0];
    return pack === entPack;
  });
  return related ? 75 : 40;
}

function scoreMotivationMatch(candidate: CandidateAuditProfile, enterprise: EnterpriseAuditProfile): number {
  let score = 0;
  if (candidate.targetJob.trim()) score += 30;
  score += Math.min(40, candidate.careerExpectations.length * 8);
  const contractOverlap = overlapRatio(candidate.contractTypes, enterprise.successOutcomes);
  score += Math.round(contractOverlap * 30);
  return Math.min(100, score);
}

function scoreCultureMatch(valuesPct: number, environmentPct: number): number {
  return Math.round(valuesPct * 0.55 + environmentPct * 0.45);
}

export function computePopSkillsMatch(
  candidate: CandidateAuditProfile,
  enterprise: EnterpriseAuditProfile,
  locale: Locale,
): PopSkillsMatchResult {
  const softSkills = scoreSoftSkillsMatch(candidate, enterprise);
  const values = scoreValuesMatch(candidate, enterprise);
  const environment = scoreEnvironmentMatch(candidate, enterprise);
  const sector = scoreSectorMatch(candidate, enterprise);
  const motivation = scoreMotivationMatch(candidate, enterprise);
  const culture = scoreCultureMatch(values, environment);

  const w = matchingWeights;
  const global = Math.round(
    softSkills * w.softSkills +
      values * w.values +
      environment * w.environment +
      sector * w.sector +
      motivation * w.motivation,
  );

  const sharedValues = candidate.rankedTopValues.filter((v) => enterprise.companyValues.includes(v));
  const explanations: PopSkillsMatchResult["explanations"] = [];

  if (sharedValues.length) {
    explanations.push({
      key: "values",
      textFr: `Vous partagez les mêmes valeurs (${sharedValues.slice(0, 3).join(", ")})`,
      textEn: `You share the same values (${sharedValues.slice(0, 3).join(", ")})`,
    });
  }

  const topEnterpriseSkills = enterprise.prioritySoftSkills.slice(0, 3);
  if (topEnterpriseSkills.length) {
    explanations.push({
      key: "soft-skills",
      textFr: `Vos soft-skills clés correspondent aux critères recherchés (${topEnterpriseSkills.join(", ")})`,
      textEn: `Your key soft skills match sought criteria (${topEnterpriseSkills.join(", ")})`,
    });
  }

  if (environment >= 70) {
    explanations.push({
      key: "environment",
      textFr: "Votre environnement idéal correspond à celui de l'entreprise",
      textEn: "Your ideal work environment matches the company's",
    });
  }

  if (sector >= 80) {
    explanations.push({
      key: "sector",
      textFr: "Votre secteur d'intérêt est aligné avec l'activité de l'entreprise",
      textEn: "Your sector interest aligns with the company's activity",
    });
  }

  void locale;
  return {
    global,
    cultureScore: culture,
    breakdown: { softSkills, values, environment, sector, motivation, culture, global },
    explanations,
  };
}

export function computeJobMatchScores(
  candidate: CandidateAuditProfile,
  jobs: string[],
): Array<{ job: string; score: number }> {
  const target = `${candidate.targetJob} ${candidate.discoverJob}`.toLowerCase();
  return jobs.map((job) => {
    const jobLower = job.toLowerCase();
    let score = 50;
    if (target.includes(jobLower) || jobLower.includes(target.trim())) score = 92;
    for (const [keyword, sectors] of Object.entries(JOB_KEYWORDS)) {
      if (jobLower.includes(keyword) && sectors.some((s) => candidate.sectorPackIds.includes(s))) {
        score = Math.max(score, 88);
      }
    }
    const skillAvg = avg(Object.values(candidate.referentialSkillScores));
    score = Math.round(score * 0.6 + skillAvg * 0.4);
    return { job, score: Math.min(100, score) };
  });
}

export function toCompatibleEnterpriseResult(
  enterprise: EnterpriseAuditProfile,
  match: PopSkillsMatchResult,
  sectorLabel: string,
): CompatibleEnterpriseResult {
  return {
    enterpriseId: enterprise.enterpriseId,
    companyName: enterprise.companyName,
    sectorLabel,
    city: enterprise.city,
    matchPercent: match.global,
    cultureScore: match.cultureScore,
    explanations: match.explanations.map((e, index) => ({
      key: e.key ?? `match-${index}`,
      textFr: e.textFr,
      textEn: e.textEn,
    })),
  };
}
