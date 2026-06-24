import type { StudentApplicationStatus } from "@/lib/student-applications-types";
import type { StudentOfferSkillKind } from "@/lib/student-offers-types";

export type StudentApplicationTimelineItem = {
  titleFr: string;
  titleEn: string;
  subtitleFr: string;
  subtitleEn: string;
  dateFr: string;
  dateEn: string;
  current?: boolean;
};

export type StudentApplicationDetail = {
  id: string;
  /** Published offer id — open full post on the jobs page. */
  offerId: string;
  jobTitle: string;
  companyName: string;
  companyLogoUrl: string;
  location: string;
  contractLabel: string;
  salaryRange: string;
  status: StudentApplicationStatus;
  /** Ring in hero banner */
  heroMatchScore: number;
  /** Right column global ring */
  globalMatchScore: number;
  matchedSkills: Array<{ labelFr: string; labelEn: string; score: number; kind: StudentOfferSkillKind }>;
  timeline: StudentApplicationTimelineItem[];
  aboutTitleFr: string;
  aboutTitleEn: string;
  aboutDescriptionFr: string;
  aboutDescriptionEn: string;
  aboutTags: string[];
  aiAnalysisFr: string;
  aiAnalysisEn: string;
};
