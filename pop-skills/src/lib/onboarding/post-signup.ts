import type { OnboardingProfileKind } from "@/components/onboarding/profile-role-step";

const CHOICES: OnboardingProfileKind[] = [
  "student",
  "remobilization",
  "reconversion",
  "company",
];

export function parseSignupProfileQuery(
  raw: string | null | undefined,
): OnboardingProfileKind | null {
  if (!raw || typeof raw !== "string") return null;
  const v = raw.trim().toLowerCase();
  return CHOICES.includes(v as OnboardingProfileKind)
    ? (v as OnboardingProfileKind)
    : null;
}

/**
 * After email confirmation, Supabase often redirects without `?profile=…` (allowlist strips query).
 * Use JWT metadata + role to recover the intended path.
 */
export function resolveEffectiveOnboardingProfile(
  user: { user_metadata?: Record<string, unknown> | null } | null,
  profileFromQuery: OnboardingProfileKind | null,
): OnboardingProfileKind | null {
  if (profileFromQuery !== null) return profileFromQuery;
  const meta = user?.user_metadata;
  if (!meta) return null;

  const fromMeta = parseSignupProfileQuery(
    typeof meta.onboarding_profile === "string" ? meta.onboarding_profile : null,
  );
  if (fromMeta !== null) return fromMeta;

  if (meta.role === "company") return "company";

  return null;
}

/** Where to send the user right after account creation (email or OAuth callback). */
export function getPostSignupDestination(
  locale: string,
  profile: OnboardingProfileKind | null,
): string {
  if (profile === "company") {
    return `/${locale}/onboarding/entreprise/info`;
  }
  if (
    profile === "student" ||
    profile === "remobilization" ||
    profile === "reconversion"
  ) {
    return `/${locale}/onboarding/etudiant/welcome`;
  }
  return `/${locale}/onboarding/profile`;
}

/** Metadata.role for Supabase user at signup / profile selection. */
export function roleForProfile(profile: OnboardingProfileKind): "company" | "student" {
  return profile === "company" ? "company" : "student";
}
