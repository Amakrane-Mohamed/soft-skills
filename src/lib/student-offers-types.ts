/** Shared shape for GET /api/student/offers — keep in sync with route response */
export type StudentOfferSkillKind = "communication" | "creativity" | "adaptability";

export type StudentOfferFaqItem = {
  question: string;
  answer: string;
};

export type StudentOffer = {
  id: string;
  jobTitle: string;
  /** Full job title shown in detail modal (e.g. UX Design / Graphiste) */
  displayTitle: string;
  companyName: string;
  companyLogoUrl: string;
  location: string;
  contractLabel: string;
  salaryRange: string;
  startDateLabel: string;
  workStyle: string;
  experienceLabel: string;
  educationLabel: string;
  postedAtLabel: string;
  activelyRecruiting: boolean;
  topMatch: boolean;
  matchScore: number;
  aiAnalysis: string;
  matchedSkills: Array<{ label: string; score: number; kind: StudentOfferSkillKind }>;
  hardSkills: string[];
  descriptionPoste: string;
  aboutPoste: string;
  interviewProcess: string;
  faq: StudentOfferFaqItem[];
};
