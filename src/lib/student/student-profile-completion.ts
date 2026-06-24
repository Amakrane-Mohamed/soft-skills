import { buildStudentHardSkills } from "@/lib/matching/offer-student-score";
import type { LooseStudentPayload } from "@/lib/matching/offer-student-score";
import { parseStudentProfileExtended } from "@/lib/onboarding/student-profile-extended";
import type { StudentOnboardingState } from "@/lib/onboarding/types";

export type ProfileCompletionSection =
  | "identity"
  | "about"
  | "hardSkills"
  | "softSkills"
  | "experience"
  | "education"
  | "languages"
  | "careerGoals";

export type StudentProfileCompletion = {
  completedSections: number;
  totalSections: number;
  ratio: number;
  checks: Record<ProfileCompletionSection, boolean>;
};

export function computeStudentProfileCompletion(
  payload: LooseStudentPayload & Partial<StudentOnboardingState>,
  userMetadata: Record<string, unknown> | null | undefined,
): StudentProfileCompletion {
  const ext = parseStudentProfileExtended(
    userMetadata && typeof userMetadata === "object" ? userMetadata.student_profile : undefined,
  );

  const profile = payload.candidateProfile;

  const identityComplete = Boolean(
    (profile?.firstName?.trim() &&
      profile?.lastName?.trim() &&
      profile?.phone?.trim() &&
      profile?.city?.trim()) ||
      (ext.location.trim() && ext.phone.trim() && (ext.jobTitle.trim() || profile?.firstName?.trim())),
  );

  const aboutComplete = Boolean(ext.professionalSummary.trim());

  const hardSkillsComplete = buildStudentHardSkills(payload).length > 0;

  const softSkillsComplete =
    (payload.softSkillScores ?? []).some((skill) => (skill.label ?? skill.key ?? "").trim().length > 0) ||
    Object.keys(payload.selfAssessmentScores ?? {}).length > 0 ||
    Object.keys(payload.confianceScores ?? {}).length > 0 ||
    Object.keys(payload.personalityAnswers ?? {}).length > 0 ||
    Object.keys(payload.referentialSkillScores ?? {}).length > 0 ||
    Object.keys(payload.popskillsAnswers ?? {}).length > 0;

  const cvExperiences =
    !ext.hideCvExperiences &&
    (payload.cvInsights?.experiences ?? []).some(
      (entry) => entry.title?.trim() || entry.company?.trim(),
    );
  const profileExperiences = ext.experiences.some(
    (entry) => entry.title.trim().length > 0 || entry.company.trim().length > 0,
  );
  const experienceComplete = profileExperiences || cvExperiences;

  const profileEducation = ext.education.some(
    (entry) => entry.degree.trim().length > 0 || entry.school.trim().length > 0,
  );
  const educationComplete =
    profileEducation ||
    Boolean(payload.selectedFormationId?.trim()) ||
    Boolean(profile?.educationLevel?.trim());

  const profileLanguages = ext.languages.some((lang) => lang.name.trim().length > 0);
  const cvLanguages = (payload.cvInsights?.languages ?? []).some((lang) => lang.name?.trim());
  const languagesComplete = profileLanguages || cvLanguages;

  const search = ext.searchPreferences;
  const careerGoalsComplete = Boolean(
    (payload.careerProject?.targetJob?.trim() &&
      (payload.careerProject.expectations?.length ?? 0) > 0) ||
      (payload.availability?.contractTypes?.length ?? 0) > 0 ||
      (payload.selectedSectors?.length ?? 0) > 0 ||
      search.targetRole.trim() ||
      search.targetSector.trim() ||
      search.availability.trim(),
  );

  const checks: Record<ProfileCompletionSection, boolean> = {
    identity: identityComplete,
    about: aboutComplete,
    hardSkills: hardSkillsComplete,
    softSkills: softSkillsComplete,
    experience: experienceComplete,
    education: educationComplete,
    languages: languagesComplete,
    careerGoals: careerGoalsComplete,
  };

  const values = Object.values(checks);
  const completedSections = values.filter(Boolean).length;
  const totalSections = values.length;
  const ratio = Math.round((completedSections / totalSections) * 100);

  return { completedSections, totalSections, ratio, checks };
}
