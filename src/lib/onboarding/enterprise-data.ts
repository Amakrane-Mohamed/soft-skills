import type { EnterpriseOnboardingState, EnterpriseOnboardingStepKey } from "@/lib/onboarding/types";

export const ENTERPRISE_STEP_ORDER: EnterpriseOnboardingStepKey[] = [
  "welcome",
  "identification",
  "culture",
  "recrutement",
  "soft-skills",
  "matching",
  "formation",
  "integration",
  "popskills",
  "resultats",
];

export const DEFAULT_ENTERPRISE_IDENTIFICATION = {
  companyName: "",
  contactFullName: "",
  contactFunction: "",
  contactEmail: "",
  companySize: "",
  sectorId: "",
  siret: "",
  city: "",
  website: "",
  questionPage: 0,
};

export const ENTERPRISE_IDENTIFICATION_QUESTION_COUNT = 8;
export const ENTERPRISE_CULTURE_QUESTION_COUNT = 3;
export const ENTERPRISE_RECRUITMENT_QUESTION_COUNT = 4;
export const ENTERPRISE_MATCHING_QUESTION_COUNT = 3;
export const ENTERPRISE_TRAINING_QUESTION_COUNT = 3;
export const ENTERPRISE_INTEGRATION_QUESTION_COUNT = 3;
export const ENTERPRISE_POPSKILLS_QUESTION_COUNT = 2;

export const DEFAULT_ENTERPRISE_STATE: EnterpriseOnboardingState = {
  currentPath: "/onboarding/entreprise/welcome",
  identification: { ...DEFAULT_ENTERPRISE_IDENTIFICATION },
  culture: { companyValues: [], environmentType: "", managementMode: "", questionPage: 0 },
  recruitment: {
    currentlyRecruiting: "",
    soughtProfiles: "",
    difficulties: [],
    failureReasons: [],
    questionPage: 0,
  },
  softSkills: { selectedSoftSkills: [], rankedPrioritySoftSkills: [], softSkillsPage: 0 },
  matching: {
    recruitmentPriority: "",
    softSkillsHireReadiness: "",
    profileOpenness: [],
    questionPage: 0,
  },
  training: { trainsSoftSkills: "", trainingTopics: [], hrPriority: "", questionPage: 0 },
  integration: {
    welcomeCapacity: "",
    supervisionCapacity: "",
    successOutcomes: [],
    questionPage: 0,
  },
  popskills: { interests: [], wantsEnterpriseScore: true, questionPage: 0 },
  enterpriseScore: null,
  intelligence: null,
  completedAt: null,
};

export const ENTERPRISE_STEP_NUMBER: Partial<Record<EnterpriseOnboardingStepKey, number>> = {
  identification: 1,
  culture: 2,
  recrutement: 3,
  "soft-skills": 4,
  matching: 5,
  formation: 6,
  integration: 7,
  popskills: 8,
  resultats: 9,
};

export const ENTERPRISE_TOTAL_PARTS = 8;

export function getEnterpriseQuestionPage(
  step: EnterpriseOnboardingStepKey,
  state: EnterpriseOnboardingState,
): number {
  switch (step) {
    case "identification":
      return state.identification.questionPage ?? 0;
    case "culture":
      return state.culture.questionPage ?? 0;
    case "recrutement":
      return state.recruitment.questionPage ?? 0;
    case "soft-skills":
      return state.softSkills.softSkillsPage ?? 0;
    case "matching":
      return state.matching.questionPage ?? 0;
    case "formation":
      return state.training.questionPage ?? 0;
    case "integration":
      return state.integration.questionPage ?? 0;
    case "popskills":
      return state.popskills.questionPage ?? 0;
    default:
      return 0;
  }
}

export function getEnterpriseQuestionCount(step: EnterpriseOnboardingStepKey): number {
  switch (step) {
    case "identification":
      return ENTERPRISE_IDENTIFICATION_QUESTION_COUNT;
    case "culture":
      return ENTERPRISE_CULTURE_QUESTION_COUNT;
    case "recrutement":
      return ENTERPRISE_RECRUITMENT_QUESTION_COUNT;
    case "soft-skills":
      return 2;
    case "matching":
      return ENTERPRISE_MATCHING_QUESTION_COUNT;
    case "formation":
      return ENTERPRISE_TRAINING_QUESTION_COUNT;
    case "integration":
      return ENTERPRISE_INTEGRATION_QUESTION_COUNT;
    case "popskills":
      return ENTERPRISE_POPSKILLS_QUESTION_COUNT;
    default:
      return 1;
  }
}
