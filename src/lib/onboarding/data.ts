import type { MacroStepKey, StudentOnboardingState, StudentStepKey } from "@/lib/onboarding/types";
import {
  BILAN_QUESTIONS,
  BILAN_QUESTIONS_PER_PAGE,
  BILAN_TOTAL_PAGES,
} from "@/lib/assessments/scoring";
import competenceSuggestions from "@/data/onboarding/competence-suggestions.json";
import formationsData from "@/data/onboarding/formations.json";

export const PERSONALITY_TOTAL_PAGES = BILAN_QUESTIONS.length;

export const STUDENT_STEP_ORDER: StudentStepKey[] = [
  "welcome",
  "profil",
  "secteurs",
  "environnement",
  "valeurs",
  "auto-evaluation",
  "confiance",
  "scenarios",
  "projet",
  "disponibilite",
  "resultats",
  "competences",
  "formations",
  "rdv",
  "validation",
  "preparation",
];

export const DEFAULT_CANDIDATE_PROFILE = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  city: "",
  educationLevel: "",
  currentSituation: "",
};

export const DEFAULT_CAREER_PROJECT = {
  targetJob: "",
  discoverJob: "",
  expectations: [] as string[],
};

export const DEFAULT_AVAILABILITY = {
  contractTypes: [] as string[],
  mobility: [] as string[],
};

export const DEFAULT_STUDENT_STATE: StudentOnboardingState = {
  currentPath: "/onboarding/etudiant/welcome",
  candidateProfile: { ...DEFAULT_CANDIDATE_PROFILE },
  selectedSectors: [],
  environmentAnswers: {},
  environmentPage: 0,
  selectedValues: [],
  rankedTopValues: [],
  valuesPage: 0,
  selfAssessmentScores: {},
  confianceScores: {},
  otherSectorLabel: "",
  referentialSkillScores: {},
  familyScores: {},
  compatibleEnterprises: [],
  jobMatchScores: [],
  careerProject: { ...DEFAULT_CAREER_PROJECT },
  availability: { ...DEFAULT_AVAILABILITY },
  matchBreakdown: null,
  matchExplanations: [],
  personalityPage: 0,
  personalityAnswers: {},
  personalityType: "",
  personalitySummary: "",
  recommendedSectors: [],
  bilanSectorAffinities: {},
  testedSectors: [],
  sectorFits: [],
  recommendedJobs: [],
  popskillsThemeIndex: 0,
  popskillsScenarioIndex: 0,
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
  welcome: "profil",
  profil: "profil",
  secteurs: "secteurs",
  environnement: "environnement",
  valeurs: "valeurs",
  "auto-evaluation": "auto-evaluation",
  confiance: "auto-evaluation",
  scenarios: "scenarios",
  projet: "projet",
  disponibilite: "disponibilite",
  resultats: "resultats",
  personality: "personality",
  "personality-result": "personality",
  popskills: "scenarios",
  "popskills-result": "resultats",
  competences: "competences",
  formations: "formations",
  rdv: "rdv",
  validation: "validation",
  preparation: "validation",
};

/** Audit steps 1–8 for progress UI */
export const AUDIT_MACRO_STEPS: MacroStepKey[] = [
  "profil",
  "secteurs",
  "environnement",
  "valeurs",
  "auto-evaluation",
  "scenarios",
  "projet",
  "disponibilite",
  "resultats",
];

export const AUDIT_STEP_NUMBER: Partial<Record<StudentStepKey, number>> = {
  profil: 1,
  secteurs: 2,
  environnement: 3,
  valeurs: 4,
  "auto-evaluation": 5,
  confiance: 5,
  scenarios: 6,
  popskills: 6,
  projet: 7,
  disponibilite: 8,
  resultats: 9,
  "popskills-result": 9,
};

/** Étape 1 — Bilan de compétences QCM (legacy). */
export const BILAN_QCM_QUESTIONS = BILAN_QUESTIONS;

export type BilanQuestionEntry = {
  id: string;
  textFr: string;
  textEn: string;
  options: Array<{
    key: string;
    labelFr: string;
    labelEn: string;
    profile: string;
    sectors: Record<string, number>;
  }>;
};

/** @deprecated Use BILAN_QCM_QUESTIONS — kept for legacy imports */
export const PERSONALITY_QUESTIONS = BILAN_QUESTIONS.map((q) => ({
  id: q.id,
  text: q.textFr,
}));

export type PopskillsQuestionStatic = {
  id: string;
  theme: number;
  text: string;
  options: string[];
};

/** Legacy placeholder — sector scenarios loaded dynamically from assessments/scoring */
export const POPSKILLS_QUESTIONS: readonly PopskillsQuestionStatic[] = [];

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
