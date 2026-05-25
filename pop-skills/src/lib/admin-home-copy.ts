export type AdminLocale = "fr" | "en";

/** Shown when `getSupabaseServiceRoleClient()` is null (same text for both locales). */
const SERVICE_ROLE_HELP =
  "Add SUPABASE_SERVICE_ROLE_KEY to .env.local (Supabase → Project Settings → API → service_role secret), save the file, then restart `npm run dev`. Never expose this key in the browser or in git.";

export function greetingFirstNameFromEmail(email: string): string {
  const local = email.split("@")[0]?.trim() ?? "";
  if (!local) return "Jean";
  return local.charAt(0).toUpperCase() + local.slice(1).toLowerCase();
}

export const adminHomeCopy: Record<
  AdminLocale,
  {
    greeting: (name: string) => string;
    stats: { talents: string; entreprises: string; formations: string; matchings: string };
    pendingCandidates: string;
    pendingCompanies: string;
    voir: string;
    enAttente: string;
    recentActivity: string;
    emptyPreview: string;
    emptyActivity: string;
    serviceMissing: string;
  }
> = {
  fr: {
    greeting: (name) => `Bonjour, ${name} 👋`,
    stats: {
      talents: "Talents",
      entreprises: "Entreprises",
      formations: "Recommandations formations",
      matchings: "Candidatures (matchings)",
    },
    pendingCandidates: "Candidats en attente",
    pendingCompanies: "Entreprises en attente",
    voir: "Voir",
    enAttente: "En attente",
    recentActivity: "Activité récente",
    emptyPreview: "Aucun élément en attente pour le moment.",
    emptyActivity: "Aucune activité récente.",
    serviceMissing: SERVICE_ROLE_HELP,
  },
  en: {
    greeting: (name) => `Hello, ${name} 👋`,
    stats: {
      talents: "Talents",
      entreprises: "Companies",
      formations: "Training recommendations",
      matchings: "Applications (matchings)",
    },
    pendingCandidates: "Candidates awaiting review",
    pendingCompanies: "Companies awaiting review",
    voir: "View",
    enAttente: "Pending",
    recentActivity: "Recent activity",
    emptyPreview: "Nothing awaiting review right now.",
    emptyActivity: "No recent activity.",
    serviceMissing: SERVICE_ROLE_HELP,
  },
};
