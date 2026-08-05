export type Locale = "fr" | "en";

/** Company (entreprise) onboarding steps currently available in-app. */
export type CompanyOnboardingStepKey = "info" | "culture" | "recrutement";

export type StudentStepKey =
  | "welcome"
  | "profil"
  | "secteurs"
  | "environnement"
  | "valeurs"
  | "auto-evaluation"
  | "confiance"
  | "scenarios"
  | "projet"
  | "disponibilite"
  | "resultats"
  | "personality"
  | "personality-result"
  | "popskills"
  | "popskills-result"
  | "competences"
  | "formations"
  | "rdv"
  | "validation"
  | "preparation";

export type MacroStepKey =
  | "profil"
  | "secteurs"
  | "environnement"
  | "valeurs"
  | "auto-evaluation"
  | "scenarios"
  | "projet"
  | "disponibilite"
  | "resultats"
  | "competences"
  | "formations"
  | "rdv"
  | "validation"
  | "personality"
  | "popskills";

export type CandidateProfileStep = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  city: string;
  educationLevel: string;
  currentSituation: string;
};

export type CareerProjectStep = {
  targetJob: string;
  discoverJob: string;
  expectations: string[];
};

export type AvailabilityStep = {
  contractTypes: string[];
  mobility: string[];
};

export type MatchBreakdown = {
  softSkills: number;
  values: number;
  environment: number;
  sector: number;
  motivation: number;
  culture?: number;
  global: number;
};

export type EnterpriseMatchBreakdown = {
  softSkills: number;
  values: number;
  environment: number;
  sector: number;
  motivation: number;
  culture: number;
  global: number;
};

export type EnterpriseScoreBreakdown = {
  culture: number;
  softSkillsMaturity: number;
  integrationCapacity: number;
  talentOpenness: number;
  trainingEngagement: number;
  global: number;
};

export type CompatibleEnterpriseSummary = {
  enterpriseId: string;
  companyName: string;
  sectorLabel: string;
  city: string;
  matchPercent: number;
  cultureScore: number;
  explanations: MatchExplanation[];
};

export type EnterpriseOnboardingStepKey =
  | "welcome"
  | "identification"
  | "culture"
  | "recrutement"
  | "soft-skills"
  | "matching"
  | "formation"
  | "integration"
  | "popskills"
  | "resultats";

export type EnterpriseIdentification = {
  companyName: string;
  contactFullName: string;
  contactFunction: string;
  contactEmail: string;
  companySize: string;
  sectorId: string;
  siret: string;
  city: string;
  website: string;
  questionPage: number;
};

export type EnterpriseCulture = {
  companyValues: string[];
  environmentType: string;
  managementMode: string;
  questionPage: number;
};

export type EnterpriseRecruitment = {
  currentlyRecruiting: string;
  soughtProfiles: string;
  difficulties: string[];
  failureReasons: string[];
  questionPage: number;
};

export type EnterpriseSoftSkillsPrefs = {
  selectedSoftSkills: string[];
  rankedPrioritySoftSkills: string[];
  softSkillsPage: number;
};

export type EnterpriseMatchingPrefs = {
  recruitmentPriority: string;
  softSkillsHireReadiness: string;
  profileOpenness: string[];
  questionPage: number;
};

export type EnterpriseTrainingPrefs = {
  trainsSoftSkills: string;
  trainingTopics: string[];
  hrPriority: string;
  questionPage: number;
};

export type EnterpriseIntegrationPrefs = {
  welcomeCapacity: string;
  supervisionCapacity: string;
  successOutcomes: string[];
  questionPage: number;
};

export type EnterprisePopskillsPrefs = {
  interests: string[];
  wantsEnterpriseScore: boolean | null;
  questionPage: number;
};

export type EnterpriseIntelligenceSummary = {
  recommendedFormations: string[];
  sourcingSectors: string[];
  turnoverRisks: string[];
  hrPriorityActions: string[];
};

export type EnterpriseOnboardingState = {
  currentPath: string;
  identification: EnterpriseIdentification;
  culture: EnterpriseCulture;
  recruitment: EnterpriseRecruitment;
  softSkills: EnterpriseSoftSkillsPrefs;
  matching: EnterpriseMatchingPrefs;
  training: EnterpriseTrainingPrefs;
  integration: EnterpriseIntegrationPrefs;
  popskills: EnterprisePopskillsPrefs;
  enterpriseScore: EnterpriseScoreBreakdown | null;
  intelligence: EnterpriseIntelligenceSummary | null;
  completedAt: string | null;
};

export type MatchExplanation = {
  key: string;
  textFr: string;
  textEn: string;
};

export type PersonalityAnswerMap = Record<string, string>;
export type PopskillsAnswerMap = Record<string, string>;

export type SectorFitSummary = {
  sectorId: string;
  label: string;
  scenarioScore: number;
  scenarioMax: number;
  bilanWeight: number;
  fitPercent: number;
};

export type SoftSkillBand = "non_acquis" | "en_progression" | "acquis";

export type SoftSkillScore = {
  key: string;
  label: string;
  score: number;
  band: SoftSkillBand;
};

export type CvLanguage = {
  name: string;
  level: string;
  percent: number;
};

export type CvExperience = {
  title: string;
  company: string;
  location: string;
  period: string;
  duration: string;
  summary: string;
  skills: string[];
};

export type CvInsights = {
  technicalSkills: string[];
  languages: CvLanguage[];
  experiences: CvExperience[];
  /** Set by Edge function, e.g. `mock-no-openai-key` or `openai-responses` */
  source?: string;
  hint?: string;
  /** HTTP status when OpenAI returned an error body (mock-openai-* paths) */
  openaiStatus?: number;
};

export type StudentOnboardingState = {
  currentPath: string;
  candidateProfile: CandidateProfileStep;
  selectedSectors: string[];
  environmentAnswers: Record<string, string>;
  environmentPage: number;
  selectedValues: string[];
  rankedTopValues: string[];
  valuesPage: number;
  selfAssessmentScores: Record<string, number>;
  confianceScores: Record<string, number>;
  otherSectorLabel: string;
  referentialSkillScores: Record<string, number>;
  familyScores: Record<string, number>;
  compatibleEnterprises: CompatibleEnterpriseSummary[];
  jobMatchScores: Array<{ job: string; score: number }>;
  careerProject: CareerProjectStep;
  availability: AvailabilityStep;
  matchBreakdown: MatchBreakdown | null;
  matchExplanations: MatchExplanation[];
  personalityPage: number;
  personalityAnswers: PersonalityAnswerMap;
  personalityType: string;
  personalitySummary: string;
  recommendedSectors: string[];
  bilanSectorAffinities: Record<string, number>;
  testedSectors: string[];
  sectorFits: SectorFitSummary[];
  recommendedJobs: string[];
  popskillsThemeIndex: number;
  popskillsScenarioIndex: number;
  popskillsAnswers: PopskillsAnswerMap;
  competencesPage: number;
  cvFilePath: string | null;
  cvFileName: string | null;
  cvPublicUrl: string | null;
  cvInsights: CvInsights | null;
  competencesConfirmed: boolean;
  formationsPage: number;
  rdvPage: number;
  softSkillScores: SoftSkillScore[];
  competences: string[];
  selectedFormationId: string | null;
  rdvDate: string | null;
  rdvTime: string | null;
  rdvPhone: string;
  isQuestionnaireLocked: boolean;
  completedAt: string | null;
};
