import type { ApplicationStatus } from "@/lib/enterprise/application-status";

export type StudentApplicationStatus = ApplicationStatus;

export type StudentApplication = {
  id: string;
  offerId: string;
  jobTitle: string;
  companyName: string;
  companyLogoUrl: string;
  location: string;
  contractLabel: string;
  matchScore: number;
  status: ApplicationStatus;
  updatedAtLabelFr: string;
  updatedAtLabelEn: string;
};
