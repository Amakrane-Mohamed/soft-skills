export type StudentApplicationStatus = "interview" | "in_progress" | "pending";

export type StudentApplication = {
  id: string;
  /** Target job offer (used to mark “already applied” on the offers list). */
  offerId: string;
  jobTitle: string;
  companyName: string;
  companyLogoUrl: string;
  location: string;
  contractLabel: string;
  matchScore: number;
  status: StudentApplicationStatus;
  /** e.g. "il y a 3 jours" */
  updatedAtLabelFr: string;
  /** e.g. "3 days ago" */
  updatedAtLabelEn: string;
};
