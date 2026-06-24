import type {
  EnterpriseMatchBreakdown,
  EnterpriseOnboardingState,
  EnterpriseScoreBreakdown,
  StudentOnboardingState,
} from "@/lib/onboarding/types";

export type EnterpriseAuditProfile = {
  enterpriseId: string;
  companyName: string;
  sectorId: string;
  city: string;
  companyValues: string[];
  environmentType: string;
  managementMode: string;
  prioritySoftSkills: string[];
  selectedSoftSkills: string[];
  recruitmentPriority: string;
  profileOpenness: string[];
  trainingTopics: string[];
  hrPriority: string;
  welcomeCapacity: string;
  supervisionCapacity: string;
  successOutcomes: string[];
  trainsSoftSkills: string;
  currentlyRecruiting: string;
  recruitmentDifficulties: string[];
  failureReasons: string[];
  wantsEnterpriseScore: boolean;
};

export type CandidateAuditProfile = {
  referentialSkillScores: Record<string, number>;
  familyScores: Record<string, number>;
  selectedValues: string[];
  rankedTopValues: string[];
  environmentAnswers: Record<string, string>;
  selectedSectors: string[];
  sectorPackIds: string[];
  careerExpectations: string[];
  targetJob: string;
  discoverJob: string;
  contractTypes: string[];
  mobility: string[];
  dominantSoftSkillLabels: string[];
};

export type PopSkillsMatchResult = {
  global: number;
  breakdown: EnterpriseMatchBreakdown;
  cultureScore: number;
  explanations: Array<{ key: string; textFr: string; textEn: string }>;
};

export type CompatibleEnterpriseResult = {
  enterpriseId: string;
  companyName: string;
  sectorLabel: string;
  city: string;
  matchPercent: number;
  cultureScore: number;
  explanations: Array<{ key?: string; textFr: string; textEn: string }>;
};

export type EnterpriseIntelligence = {
  recommendedFormations: string[];
  sourcingSectors: string[];
  turnoverRisks: string[];
  hrPriorityActions: string[];
};

export type { EnterpriseMatchBreakdown, EnterpriseScoreBreakdown, EnterpriseOnboardingState, StudentOnboardingState };
