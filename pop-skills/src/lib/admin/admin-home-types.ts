import type { AdminLocale } from "@/lib/admin-home-copy";

export type AdminHomeActivityIconKey = "cert" | "contract" | "book" | "flag" | "send" | "userCheck";

export type AdminHomeActivity = {
  text: string;
  time: string;
  iconBg: string;
  iconKey: AdminHomeActivityIconKey;
};

export type AdminHomeCandidatePreview = {
  userId: string;
  name: string;
  tag: string;
  date: string;
  avatarUrl: string;
};

export type AdminHomeCompanyPreview = {
  userId: string;
  name: string;
  line: string;
  initials: string;
  brandClass: string;
  logoUrl: string;
};

export type AdminHomeDashboardData = {
  stats: {
    talents: number;
    entreprises: number;
    formationsRecommendations: number;
    matchings: number;
  };
  candidatesPreview: AdminHomeCandidatePreview[];
  companiesPreview: AdminHomeCompanyPreview[];
  activities: AdminHomeActivity[];
};

export function formatAdminNumber(n: number, loc: AdminLocale): string {
  if (loc === "en") return new Intl.NumberFormat("en-US").format(n);
  return new Intl.NumberFormat("fr-FR").format(n);
}
