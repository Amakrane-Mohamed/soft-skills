export type AdminTalentStatus = "en_cours" | "valide" | "refuse" | "actif";

export type AdminTalentRow = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  city: string;
  profile: string;
  status: AdminTalentStatus;
  /** Stable seed for avatar URLs */
  seed: string;
  avatarUrl: string;
};

export type AdminTalentDetail = AdminTalentRow & {
  phone: string;
  locationLine: string;
  inscribedAtLabel: string;
  birthDate: string;
  preferredSector: string;
  employed: boolean;
  profileTag: string;
  matchScore: number;
  softSkills: { label: string; score: number }[];
  hardSkills: string[];
  appointment: { day: string; monthYear: string; title: string; time: string } | null;
  avatarUrl: string;
  /** Maps to account dropdown: approved | pending | rejected */
  accountStatusValue: "approved" | "pending" | "rejected" | null;
};

export function adminTalentInitials(firstName: string, lastName: string): string {
  const a = firstName.trim().charAt(0).toUpperCase();
  const b = lastName.trim().charAt(0).toUpperCase();
  return `${a}${b}` || "—";
}

export function adminTalentTabCounts(rows: AdminTalentRow[]) {
  return {
    pending: rows.filter((r) => r.status === "en_cours").length,
    approved: rows.filter((r) => r.status === "valide").length,
    rejected: rows.filter((r) => r.status === "refuse").length,
  };
}
