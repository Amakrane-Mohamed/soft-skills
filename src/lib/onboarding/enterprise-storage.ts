import { DEFAULT_ENTERPRISE_STATE } from "@/lib/onboarding/enterprise-data";
import type { EnterpriseOnboardingState } from "@/lib/onboarding/types";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

const STORAGE_KEY = "enterprise_onboarding_state";

export function readLocalEnterpriseState(): EnterpriseOnboardingState {
  if (typeof window === "undefined") return DEFAULT_ENTERPRISE_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_ENTERPRISE_STATE;
    const parsed = JSON.parse(raw) as Partial<EnterpriseOnboardingState>;
    return {
      ...DEFAULT_ENTERPRISE_STATE,
      ...parsed,
      identification: { ...DEFAULT_ENTERPRISE_STATE.identification, ...parsed.identification },
      culture: { ...DEFAULT_ENTERPRISE_STATE.culture, ...parsed.culture },
      recruitment: { ...DEFAULT_ENTERPRISE_STATE.recruitment, ...parsed.recruitment },
      softSkills: { ...DEFAULT_ENTERPRISE_STATE.softSkills, ...parsed.softSkills },
      matching: { ...DEFAULT_ENTERPRISE_STATE.matching, ...parsed.matching },
      training: { ...DEFAULT_ENTERPRISE_STATE.training, ...parsed.training },
      integration: { ...DEFAULT_ENTERPRISE_STATE.integration, ...parsed.integration },
      popskills: { ...DEFAULT_ENTERPRISE_STATE.popskills, ...parsed.popskills },
    };
  } catch {
    return DEFAULT_ENTERPRISE_STATE;
  }
}

export function writeLocalEnterpriseState(state: EnterpriseOnboardingState) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function clearLocalEnterpriseState() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
}

export async function persistEnterpriseState(state: EnterpriseOnboardingState) {
  const supabase = createSupabaseBrowserClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const metadata = (user.user_metadata ?? {}) as Record<string, unknown>;
  const onboarding = (metadata.onboarding as Record<string, unknown>) ?? {};

  await supabase.auth.updateUser({
    data: {
      ...metadata,
      onboarding_profile: "company",
      onboarding_current_path: state.currentPath,
      company_profile: {
        companyName: state.identification.companyName,
        siret: state.identification.siret,
        city: state.identification.city,
        industry: state.identification.sectorId,
        size: state.identification.companySize,
        website: state.identification.website,
        cultureType: state.culture.environmentType,
        hiringRoles: state.recruitment.soughtProfiles,
        hiringSoftSkills: state.softSkills.rankedPrioritySoftSkills,
        hiringUrgency: state.recruitment.currentlyRecruiting === "oui" ? "urgent" : "normal",
        hiringDescription: state.recruitment.soughtProfiles,
        contactEmail: state.identification.contactEmail,
        phone: "",
        contactFullName: state.identification.contactFullName,
        addressLine: "",
        logoUrl: "",
      },
      onboarding: {
        ...onboarding,
        enterprise: state,
      },
    },
  });

  await supabase.from("onboarding_sessions").upsert(
    {
      user_id: user.id,
      profile_type: "enterprise",
      current_path: state.currentPath,
      status: state.completedAt ? "completed" : "in_progress",
      payload: state,
    },
    { onConflict: "user_id,profile_type", ignoreDuplicates: false },
  );
}

export function parseEnterpriseStateFromMetadata(meta: unknown): EnterpriseOnboardingState | null {
  if (!meta || typeof meta !== "object") return null;
  const onboarding = (meta as Record<string, unknown>).onboarding;
  if (!onboarding || typeof onboarding !== "object") return null;
  const enterprise = (onboarding as Record<string, unknown>).enterprise;
  if (!enterprise || typeof enterprise !== "object") return null;
  return { ...DEFAULT_ENTERPRISE_STATE, ...(enterprise as EnterpriseOnboardingState) };
}
