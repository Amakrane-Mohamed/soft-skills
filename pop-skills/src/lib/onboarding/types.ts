export type Locale = "fr" | "en";

/** Company (entreprise) onboarding steps currently available in-app. */
export type CompanyOnboardingStepKey = "info" | "culture" | "recrutement";

export type StudentStepKey =
  | "welcome"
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
  | "personality"
  | "popskills"
  | "competences"
  | "formations"
  | "rdv"
  | "validation";

export type PersonalityAnswerMap = Record<string, number>;
export type PopskillsAnswerMap = Record<string, string>;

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
  personalityPage: number;
  personalityAnswers: PersonalityAnswerMap;
  personalityType: string;
  personalitySummary: string;
  popskillsThemeIndex: number;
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
