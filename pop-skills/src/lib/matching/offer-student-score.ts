import type { CvInsights } from "@/lib/onboarding/types";
import { parseStudentProfileExtended } from "@/lib/onboarding/student-profile-extended";

export type LooseStudentPayload = {
  competences?: string[];
  /** Extra hard skills (e.g. from `student_profile.technicalSkills` in Auth metadata). */
  technicalSkills?: string[];
  softSkillScores?: Array<{ key?: string; label?: string; score?: number }>;
  cvInsights?: CvInsights | null;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  completedAt?: string | null;
  availabilityLabel?: string;
  jobSearchTitle?: string;
  city?: string;
  country?: string;
  contactEmail?: string;
  rdvPhone?: string;
  experienceLabel?: string;
};

/**
 * Canonical aliases for skill labels.
 * Maps common variants/abbreviations to a single canonical lowercase form
 * so that "JS" and "javascript" count as the same skill.
 */
const SKILL_SYNONYMS: Record<string, string> = {
  // JavaScript ecosystem
  js: "javascript",
  "vanilla js": "javascript",
  es6: "javascript",
  ts: "typescript",
  "react.js": "react",
  reactjs: "react",
  "react js": "react",
  "node.js": "nodejs",
  "node js": "nodejs",
  "next.js": "nextjs",
  "next js": "nextjs",
  "nuxt.js": "nuxtjs",
  "nuxt js": "nuxtjs",
  "vue.js": "vue",
  vuejs: "vue",
  "vue js": "vue",
  "angular.js": "angular",
  angularjs: "angular",
  "express.js": "express",
  expressjs: "express",
  "nest.js": "nestjs",
  nestjs: "nestjs",
  // Databases
  postgres: "postgresql",
  psql: "postgresql",
  mongo: "mongodb",
  // Cloud / DevOps
  k8s: "kubernetes",
  "ci/cd": "cicd",
  "ci cd": "cicd",
  "google cloud platform": "google cloud",
  gcp: "google cloud",
  "microsoft azure": "azure",
  "amazon web services": "aws",
  // Languages
  python3: "python",
  py: "python",
  golang: "go",
  "c#": "csharp",
  "c++": "cpp",
  // Design
  "adobe xd": "xd",
  "ui/ux": "ux design",
  "ui ux": "ux design",
  // Mobile / iOS (offer titles often say "iOS", profiles say "Swift")
  ios: "swift",
  "ios developer": "swift",
  iphone: "swift",
  ipad: "swift",
  swiftui: "swift",
  "swift ui": "swift",
  // French soft skill label variants (from onboarding scoring)
  "communication orale": "communication",
  "communication écrite": "communication",
  "travail en équipe": "teamwork",
  "esprit d'équipe": "teamwork",
  "esprit d'analyse": "analysis",
};

function canonicalize(skill: string): string {
  const lower = skill.trim().toLowerCase();
  return SKILL_SYNONYMS[lower] ?? lower;
}

export function normalizeSkills(values: unknown): string[] {
  if (!Array.isArray(values)) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const value of values) {
    if (typeof value !== "string") continue;
    const c = canonicalize(value);
    if (c.length === 0 || seen.has(c)) continue;
    seen.add(c);
    result.push(c);
  }
  return result;
}

/**
 * Builds the full set of hard skills for a student by merging
 * their declared competences with skills extracted from their CV.
 */
export function buildStudentHardSkills(payload: LooseStudentPayload): string[] {
  const declared = Array.isArray(payload.competences) ? payload.competences : [];
  const fromProfileEditor = Array.isArray(payload.technicalSkills) ? payload.technicalSkills : [];
  const fromCv = payload.cvInsights?.technicalSkills ?? [];
  // Also pick up skills embedded in CV experience entries
  const fromExperiences = (payload.cvInsights?.experiences ?? []).flatMap((e) =>
    Array.isArray(e.skills) ? e.skills : [],
  );
  return normalizeSkills([...declared, ...fromProfileEditor, ...fromCv, ...fromExperiences]);
}

/** Same shape as onboarding `payload`, read from `user_metadata.onboarding.student`. */
export function extractStudentPayloadFromUserMetadata(meta: unknown): LooseStudentPayload | null {
  if (!meta || typeof meta !== "object") return null;
  const m = meta as Record<string, unknown>;
  const onboarding = m.onboarding;
  if (!onboarding || typeof onboarding !== "object") return null;
  const student = (onboarding as Record<string, unknown>).student;
  if (!student || typeof student !== "object") return null;
  return student as LooseStudentPayload;
}

/**
 * Merges onboarding session payload, auth `onboarding.student`, and profile editor skills
 * so scoring matches what students see on their profile / marketplace.
 */
export function mergeStudentPayloadForScoring(
  userMetadata: Record<string, unknown> | null | undefined,
  sessionPayload: unknown,
): LooseStudentPayload {
  const fromMeta = extractStudentPayloadFromUserMetadata(userMetadata ?? null);
  const fromSession =
    sessionPayload && typeof sessionPayload === "object" && sessionPayload !== null
      ? (sessionPayload as LooseStudentPayload)
      : {};
  const merged: LooseStudentPayload = { ...(fromMeta ?? {}), ...fromSession };

  const ext = parseStudentProfileExtended(
    userMetadata && typeof userMetadata === "object"
      ? (userMetadata as Record<string, unknown>).student_profile
      : undefined,
  );
  const fromExtendedProfile = ext.technicalSkills
    .map((s) => (typeof s === "string" ? s.trim() : ""))
    .filter((s) => s.length > 0);
  if (fromExtendedProfile.length === 0) return merged;

  const combined = normalizeSkills([
    ...(Array.isArray(merged.technicalSkills) ? merged.technicalSkills : []),
    ...fromExtendedProfile,
  ]);
  return { ...merged, technicalSkills: combined };
}

/** Rule-based score 0–100 from hard/soft overlap (aligned with parcours étudiant). */
export function scoreOfferAgainstStudent(
  offerHardSkills: string[] | null | undefined,
  offerSoftSkills: string[] | null | undefined,
  payload: LooseStudentPayload,
): number {
  const studentHard = buildStudentHardSkills(payload);
  const studentSoft = normalizeSkills((payload.softSkillScores ?? []).map((s) => s.label ?? s.key ?? ""));
  const oh = normalizeSkills(offerHardSkills);
  const os = normalizeSkills(offerSoftSkills);
  const hardOverlap = oh.filter((skill) => studentHard.includes(skill)).length;
  const softOverlap = os.filter((skill) => studentSoft.includes(skill)).length;
  const hardRatio = oh.length > 0 ? hardOverlap / oh.length : 0.5;
  const softRatio = os.length > 0 ? softOverlap / os.length : 0.5;
  return Math.round((hardRatio * 0.7 + softRatio * 0.3) * 100);
}

export function studentDisplayName(payload: LooseStudentPayload, fallbackIndex: number): string {
  const full = typeof payload.fullName === "string" ? payload.fullName.trim() : "";
  if (full) return full;
  const joined = [payload.firstName, payload.lastName]
    .filter((v): v is string => typeof v === "string" && v.trim().length > 0)
    .map((v) => v.trim())
    .join(" ");
  if (joined) return joined;
  return `Candidat ${fallbackIndex + 1}`;
}

export function topMatchedSoftSkills(
  payload: LooseStudentPayload,
  limit: number,
): Array<{ label: string; score: number }> {
  const list = [...(payload.softSkillScores ?? [])]
    .filter((s) => typeof s.score === "number" && (s.label || s.key))
    .map((s) => ({ label: String(s.label ?? s.key ?? "").trim() || "Skill", score: Math.round(Number(s.score)) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
  return list;
}
