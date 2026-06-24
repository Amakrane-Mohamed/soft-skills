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
    return `/${locale}/onboarding/entreprise/welcome`;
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

function isNonEmptyTimestamp(value: unknown): boolean {
  return typeof value === "string" && value.trim().length > 0;
}

function readOnboardingBucket(
  meta: Record<string, unknown>,
  key: "student" | "enterprise",
): Record<string, unknown> | null {
  const onboarding = meta.onboarding;
  if (!onboarding || typeof onboarding !== "object") return null;
  const bucket = (onboarding as Record<string, unknown>)[key];
  if (!bucket || typeof bucket !== "object") return null;
  return bucket as Record<string, unknown>;
}

export function isStudentOnboardingCompleted(
  meta: Record<string, unknown> | null | undefined,
): boolean {
  if (!meta) return false;
  const student = readOnboardingBucket(meta, "student");
  return isNonEmptyTimestamp(student?.completedAt);
}

export function isEnterpriseOnboardingCompleted(
  meta: Record<string, unknown> | null | undefined,
): boolean {
  if (!meta) return false;
  const enterprise = readOnboardingBucket(meta, "enterprise");
  return isNonEmptyTimestamp(enterprise?.completedAt);
}

export function dashboardPathForProfile(
  locale: string,
  profile: OnboardingProfileKind,
): string {
  if (profile === "company") return `/${locale}/parcours/entreprise`;
  return `/${locale}/parcours/etudiant`;
}

function resumePathFromMetadata(
  locale: string,
  metadataPath: unknown,
): string | null {
  if (typeof metadataPath !== "string" || !metadataPath.startsWith("/onboarding/")) {
    return null;
  }
  return `/${locale}${metadataPath}`;
}

/**
 * Where to send a returning user after login (password, OAuth, or already-authenticated visit).
 * Resumes in-progress onboarding or opens the dashboard when onboarding is complete.
 */
export function getPostLoginDestination(
  locale: string,
  user: { user_metadata?: Record<string, unknown> | null } | null,
): string {
  const meta = user?.user_metadata ?? {};
  const profile = resolveEffectiveOnboardingProfile(user, null);

  if (profile === null) {
    return `/${locale}/onboarding/profile`;
  }

  if (profile === "company") {
    if (isEnterpriseOnboardingCompleted(meta)) {
      return dashboardPathForProfile(locale, profile);
    }
    const resume = resumePathFromMetadata(locale, meta.onboarding_current_path);
    if (resume?.startsWith(`/${locale}/onboarding/entreprise/`)) {
      return resume;
    }
    return `/${locale}/onboarding/entreprise/welcome`;
  }

  if (isStudentOnboardingCompleted(meta)) {
    return dashboardPathForProfile(locale, profile);
  }

  const resume = resumePathFromMetadata(locale, meta.onboarding_current_path);
  if (resume?.startsWith(`/${locale}/onboarding/etudiant/`)) {
    return resume;
  }

  return `/${locale}/onboarding/etudiant/welcome`;
}
