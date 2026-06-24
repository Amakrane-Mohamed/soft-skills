import part3 from "@/data/assessments/enterprise-audit/part3-recruitment.json";
import part6 from "@/data/assessments/enterprise-audit/part6-training.json";
import part1 from "@/data/assessments/enterprise-audit/part1-identification.json";
import type {
  EnterpriseIntelligenceSummary,
  EnterpriseOnboardingState,
  EnterpriseScoreBreakdown,
} from "@/lib/onboarding/types";

export function computeEnterpriseScore(state: EnterpriseOnboardingState): EnterpriseScoreBreakdown {
  const culture =
    (state.culture.companyValues.length >= 5 ? 40 : state.culture.companyValues.length * 8) +
    (state.culture.environmentType ? 30 : 0) +
    (state.culture.managementMode ? 30 : 0);

  const softSkillsMaturity =
    (state.softSkills.selectedSoftSkills.length >= 10 ? 50 : state.softSkills.selectedSoftSkills.length * 5) +
    (state.softSkills.rankedPrioritySoftSkills.length >= 5 ? 50 : state.softSkills.rankedPrioritySoftSkills.length * 10);

  const integrationCapacity =
    (state.integration.welcomeCapacity ? 40 : 0) +
    (state.integration.supervisionCapacity === "forte"
      ? 40
      : state.integration.supervisionCapacity === "moyenne"
        ? 25
        : 10) +
    (state.integration.successOutcomes.length > 0 ? 20 : 0);

  const talentOpenness =
    (state.matching.profileOpenness.length >= 3 ? 50 : state.matching.profileOpenness.length * 15) +
    (state.matching.softSkillsHireReadiness === "oui"
      ? 50
      : state.matching.softSkillsHireReadiness === "sous-conditions"
        ? 30
        : 10);

  const trainingEngagement =
    state.training.trainsSoftSkills === "oui-regulier"
      ? 90
      : state.training.trainsSoftSkills === "oui-ponctuel"
        ? 65
        : state.training.trainsSoftSkills === "reflexion"
          ? 40
          : 20;

  const global = Math.round(
    culture * 0.25 +
      softSkillsMaturity * 0.2 +
      integrationCapacity * 0.2 +
      talentOpenness * 0.2 +
      trainingEngagement * 0.15,
  );

  return {
    culture: Math.min(100, culture),
    softSkillsMaturity: Math.min(100, softSkillsMaturity),
    integrationCapacity: Math.min(100, integrationCapacity),
    talentOpenness: Math.min(100, talentOpenness),
    trainingEngagement: Math.min(100, trainingEngagement),
    global: Math.min(100, global),
  };
}

export function computeEnterpriseIntelligence(
  state: EnterpriseOnboardingState,
): EnterpriseIntelligenceSummary {
  const recommendedFormations = state.training.trainingTopics.map((id) => {
    const topic = part6.trainingTopics.find((t) => t.id === id);
    return topic?.labelFr ?? id;
  });

  const sourcingSectors: string[] = [];
  if (state.recruitment.difficulties.includes("manque-candidats")) {
    const sector = part1.sectors.find((s) => s.id === state.identification.sectorId);
    if (sector) sourcingSectors.push(sector.labelFr);
    sourcingSectors.push("Jeunes diplômés", "Alternants", "Reconversion");
  }

  const turnoverRisks: string[] = [];
  for (const reasonId of state.recruitment.failureReasons) {
    const r = part3.failureReasons.find((f) => f.id === reasonId);
    if (r) turnoverRisks.push(r.labelFr);
  }
  if (state.recruitment.difficulties.includes("turnover")) {
    turnoverRisks.push("Turn-over important");
  }

  const hrPriorityActions: string[] = [];
  const priority = part6.hrPriorities.find((p) => p.id === state.training.hrPriority);
  if (priority) hrPriorityActions.push(priority.labelFr);
  if (state.recruitment.difficulties.includes("manque-soft-skills")) {
    hrPriorityActions.push("Renforcer l'évaluation des soft-skills au recrutement");
  }
  if (state.training.trainsSoftSkills === "non" || state.training.trainsSoftSkills === "reflexion") {
    hrPriorityActions.push("Mettre en place des formations comportementales");
  }
  if (state.matching.profileOpenness.includes("qpv") || state.matching.profileOpenness.includes("reconversion")) {
    hrPriorityActions.push("Élargir les sources de recrutement (QPV, reconversion)");
  }

  return {
    recommendedFormations,
    sourcingSectors: [...new Set(sourcingSectors)],
    turnoverRisks: [...new Set(turnoverRisks)],
    hrPriorityActions: [...new Set(hrPriorityActions)],
  };
}
