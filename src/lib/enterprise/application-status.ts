export type ApplicationStatus = "pending" | "in_progress" | "interview" | "accepted" | "rejected";

const VALID: ApplicationStatus[] = [
  "pending",
  "in_progress",
  "interview",
  "accepted",
  "rejected",
];

export function normalizeApplicationStatus(value: string | null | undefined): ApplicationStatus {
  const status = (value ?? "pending").trim().toLowerCase();
  if (VALID.includes(status as ApplicationStatus)) return status as ApplicationStatus;
  return "pending";
}

export function applicationStatusLabel(status: ApplicationStatus, isEn: boolean): string {
  if (isEn) {
    switch (status) {
      case "pending":
        return "New";
      case "in_progress":
        return "Shortlisted";
      case "interview":
        return "Interview";
      case "accepted":
        return "Accepted";
      case "rejected":
        return "Rejected";
    }
  }
  switch (status) {
    case "pending":
      return "Nouveau";
    case "in_progress":
      return "Shortlisté";
    case "interview":
      return "Entretien";
    case "accepted":
      return "Accepté";
    case "rejected":
      return "Refusé";
  }
}

export function applicationStatusBadgeClass(status: ApplicationStatus): string {
  switch (status) {
    case "pending":
      return "bg-[#F1F5F9] text-[#64748B]";
    case "in_progress":
      return "bg-[#E5F3FF] text-[#14415F]";
    case "interview":
      return "bg-[#FFF7ED] text-[#B45309]";
    case "accepted":
      return "bg-[#ECFDF5] text-[#047857]";
    case "rejected":
      return "bg-[#FEE7EF] text-[#C80D0D]";
  }
}

export const APPLICATION_STATUS_OPTIONS: ApplicationStatus[] = [
  "pending",
  "in_progress",
  "interview",
  "accepted",
  "rejected",
];
