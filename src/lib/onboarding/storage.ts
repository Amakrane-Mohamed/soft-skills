"use client";

import { DEFAULT_STUDENT_STATE } from "@/lib/onboarding/data";
import type { StudentOnboardingState } from "@/lib/onboarding/types";
import {
  mergeStudentProfileExtended,
  parseStudentProfileExtended,
} from "@/lib/onboarding/student-profile-extended";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { recordStudentProfileSubmittedForReview } from "@/lib/student/student-profile-validation";
import { AUDIT_AVAILABILITY, AUDIT_SECTORS, localizeLabel } from "@/lib/assessments/candidate-audit-data";
import type { Locale } from "@/lib/onboarding/types";

const STORAGE_KEY = "student_onboarding_state";

type JsonObject = Record<string, unknown>;

function isRecord(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null;
}

export function readLocalStudentState(): StudentOnboardingState {
  if (typeof window === "undefined") return DEFAULT_STUDENT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STUDENT_STATE;
    const parsed = JSON.parse(raw);
    if (!isRecord(parsed)) return DEFAULT_STUDENT_STATE;
    return { ...DEFAULT_STUDENT_STATE, ...parsed } as StudentOnboardingState;
  } catch {
    return DEFAULT_STUDENT_STATE;
  }
}

export function writeLocalStudentState(nextState: StudentOnboardingState) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
}

export function clearLocalStudentState() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
}

export async function persistStudentState(nextState: StudentOnboardingState) {
  const supabase = createSupabaseBrowserClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return;

  const metadata = (user.user_metadata ?? {}) as JsonObject;
  const onboarding = isRecord(metadata.onboarding) ? metadata.onboarding : {};

  const payload = {
    ...metadata,
    onboarding_profile: "student",
    onboarding_current_path: nextState.currentPath,
    onboarding: {
      ...onboarding,
      student: nextState,
    },
  };

  await supabase.auth.updateUser({ data: payload });

  const sessionPayload = {
    user_id: user.id,
    profile_type: "student",
    current_path: nextState.currentPath,
    status: nextState.completedAt ? "completed" : "in_progress",
    payload: nextState,
  };

  await supabase.from("onboarding_sessions").upsert(sessionPayload, {
    onConflict: "user_id,profile_type",
    ignoreDuplicates: false,
  });

  if (nextState.completedAt) {
    const review = await recordStudentProfileSubmittedForReview(supabase, user.id);
    if (!review.ok) {
      console.warn("[persistStudentState] student_profile_validation:", review.message);
    }

    // Restitute key onboarding prefs onto the student profile preferences card.
    const locale: Locale = "fr";
    const sectorLabels = nextState.selectedSectors
      .map((id) => {
        const sector = AUDIT_SECTORS.sectors.find((s) => s.id === id);
        return sector ? localizeLabel(sector, locale) : id;
      })
      .filter(Boolean);
    const contractLabels = nextState.availability.contractTypes
      .map((id) => {
        const ct = AUDIT_AVAILABILITY.contractTypes.find((c) => c.id === id);
        return ct ? localizeLabel(ct, locale) : id;
      })
      .filter(Boolean);
    const mobilityLabels = nextState.availability.mobility
      .map((id) => {
        const m = AUDIT_AVAILABILITY.mobilityOptions.find((c) => c.id === id);
        return m ? localizeLabel(m, locale) : id;
      })
      .filter(Boolean);

    const currentProfile = parseStudentProfileExtended(metadata.student_profile);
    const mergedProfile = mergeStudentProfileExtended(currentProfile, {
      jobTitle: currentProfile.jobTitle || nextState.careerProject.targetJob || "",
      location: currentProfile.location || nextState.candidateProfile.city || "",
      phone:
        currentProfile.phone ||
        nextState.rdvPhone ||
        nextState.candidateProfile.phone ||
        "",
      searchPreferences: {
        ...currentProfile.searchPreferences,
        targetRole:
          currentProfile.searchPreferences.targetRole || nextState.careerProject.targetJob || "",
        targetSector:
          currentProfile.searchPreferences.targetSector || sectorLabels.join(", "),
        contractType:
          currentProfile.searchPreferences.contractType || contractLabels.join(", "),
        availability:
          currentProfile.searchPreferences.availability || mobilityLabels.join(", "),
        desiredLocation:
          currentProfile.searchPreferences.desiredLocation ||
          nextState.candidateProfile.city ||
          "",
      },
    });

    await supabase.auth.updateUser({
      data: {
        ...payload,
        student_profile: mergedProfile,
      },
    });
  }

  if (Object.keys(nextState.personalityAnswers).length) {
    await supabase.from("assessment_responses").upsert(
      Object.entries(nextState.personalityAnswers).map(([questionId, value]) => ({
        session_id: user.id,
        user_id: user.id,
        phase: "personality",
        question_id: questionId,
        answer_value: value,
      })),
      { onConflict: "session_id,phase,question_id", ignoreDuplicates: false },
    );
  }

  if (Object.keys(nextState.popskillsAnswers).length) {
    await supabase.from("assessment_responses").upsert(
      Object.entries(nextState.popskillsAnswers).map(([questionId, value]) => ({
        session_id: user.id,
        user_id: user.id,
        phase: "popskills",
        question_id: questionId,
        answer_value: value,
      })),
      { onConflict: "session_id,phase,question_id", ignoreDuplicates: false },
    );
  }

  if (nextState.softSkillScores.length) {
    await supabase.from("assessment_scores").upsert(
      {
        user_id: user.id,
        session_id: user.id,
        phase: "popskills",
        scores_json: nextState.softSkillScores,
        summary_text: "",
        type_code: null,
      },
      { onConflict: "session_id,phase", ignoreDuplicates: false },
    );
  }
}
