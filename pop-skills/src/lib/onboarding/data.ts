import type { MacroStepKey, StudentOnboardingState, StudentStepKey } from "@/lib/onboarding/types";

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

export const PERSONALITY_QUESTIONS = Array.from({ length: 50 }, (_, idx) => ({
  id: `p_${idx + 1}`,
  text: `Question personnalité ${idx + 1}`,
}));

export const POPSKILLS_QUESTIONS = [
  {
    id: "ps_1",
    theme: 1,
    text: "Avant de commencer, quel secteur d'activité vous intéresse ?",
    options: [
      "Finance",
      "Industrie",
      "Restauration",
      "Éducation",
      "Technologie",
      "Santé",
      "Tourisme",
    ],
  },
  {
    id: "ps_2",
    theme: 2,
    text: "Comment communiquez-vous une idée complexe à votre équipe ? *",
    options: [
      "J'utilise des schémas et des exemples concrets.",
      "Je prépare une présentation détaillée.",
      "J'en discute informellement avec chaque membre.",
      "J'envoie un document écrit détaillé.",
    ],
  },
  {
    id: "ps_3",
    theme: 3,
    text: "Décrivez une situation professionnelle ou personnelle dans laquelle vous avez dû faire face à un défi important. *",
    options: [],
  },
  {
    id: "ps_4",
    theme: 4,
    text: "Comment décririez-vous votre capacité d'analyse face à un problème complexe ? *",
    options: [
      "Je décompose le problème en sous-parties pour mieux l'analyser.",
      "Je fais confiance à mon intuition pour trouver une solution.",
      "Je consulte des experts ou des ressources avant de décider.",
      "Je teste plusieurs solutions rapidement.",
    ],
  },
];

export const FORMATIONS = [
  {
    id: "formation-1",
    title: "Formation 1",
    description: "Fondamentaux marketing digital, SEO, social media et analyse.",
    price: "4 200EUR",
  },
  {
    id: "formation-2",
    title: "Formation 2",
    description: "Applications web modernes avec React, Node.js et bases de donnees.",
    price: "4 500EUR",
  },
  {
    id: "formation-3",
    title: "Formation 3",
    description: "Analyse de donnees, machine learning et IA appliquee.",
    price: "4 700EUR",
  },
  {
    id: "formation-4",
    title: "Formation 4",
    description: "UX/UI et design thinking pour interfaces centrées utilisateur.",
    price: "3 900EUR",
  },
];

export const COMPETENCE_SUGGESTIONS = [
  "React",
  "TypeScript",
  "Communication",
  "Analyse",
  "Teamwork",
  "Node.js",
  "Figma",
  "SQL",
];
