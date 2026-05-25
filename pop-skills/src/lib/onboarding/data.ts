import type { MacroStepKey, StudentOnboardingState, StudentStepKey } from "@/lib/onboarding/types";
import competenceSuggestions from "@/data/onboarding/competence-suggestions.json";
import formationsData from "@/data/onboarding/formations.json";
import personalityConfig from "@/data/onboarding/personality-config.json";
import popskillsQuestionsData from "@/data/onboarding/popskills-questions.json";

export const PERSONALITY_TOTAL_PAGES = 10;
export const POPSKILLS_THEME_COUNT = 5;

export const STUDENT_STEP_ORDER: StudentStepKey[] = [
  "welcome",
  "personality",
  "personality-result",
  "popskills",
  "popskills-result",
  "competences",
  "formations",
  "rdv",
  "validation",
  "preparation",
];

export const DEFAULT_STUDENT_STATE: StudentOnboardingState = {
  currentPath: "/onboarding/etudiant/welcome",
  personalityPage: 0,
  personalityAnswers: {},
  personalityType: "",
  personalitySummary: "",
  popskillsThemeIndex: 0,
  popskillsAnswers: {},
  competencesPage: 0,
  cvFilePath: null,
  cvFileName: null,
  cvPublicUrl: null,
  cvInsights: null,
  competencesConfirmed: false,
  formationsPage: 0,
  rdvPage: 0,
  softSkillScores: [],
  competences: [],
  selectedFormationId: null,
  rdvDate: null,
  rdvTime: null,
  rdvPhone: "",
  isQuestionnaireLocked: false,
  completedAt: null,
};

export const STEP_TO_MACRO: Record<StudentStepKey, MacroStepKey> = {
  welcome: "personality",
  personality: "personality",
  "personality-result": "personality",
  popskills: "popskills",
  "popskills-result": "popskills",
  competences: "competences",
  formations: "formations",
  rdv: "rdv",
  validation: "validation",
  preparation: "validation",
};

/** Generated labels from `src/data/onboarding/personality-config.json` (swap for CMS later). */
export const PERSONALITY_QUESTIONS = Array.from(
  { length: personalityConfig.questionCount },
  (_, idx) => ({
    id: `${personalityConfig.idPrefix}${idx + 1}`,
    text: personalityConfig.textTemplate.replace("{index}", String(idx + 1)),
  }),
);

export type PopskillsQuestionStatic = {
  id: string;
  theme: number;
  text: string;
  options: string[];
};

/** Source: `src/data/onboarding/popskills-questions.json` */
export const POPSKILLS_QUESTIONS =
  popskillsQuestionsData as readonly PopskillsQuestionStatic[];

export type FormationCatalogEntry = {
  id: string;
  title: string;
  description: string;
  price: string;
};

/** Source: `src/data/onboarding/formations.json` */
export const FORMATIONS = formationsData as readonly FormationCatalogEntry[];

/** Source: `src/data/onboarding/competence-suggestions.json` */
export const COMPETENCE_SUGGESTIONS = competenceSuggestions as readonly string[];
