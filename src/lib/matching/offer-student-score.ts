import type { CvInsights } from "@/lib/onboarding/types";
import { DEFAULT_CANDIDATE_PROFILE, DEFAULT_STUDENT_STATE, FORMATIONS } from "@/lib/onboarding/data";
import { AUDIT_PROFILE, getSectorLabelById, resolveScenarioPackIds } from "@/lib/assessments/candidate-audit-data";
import { parseStudentProfileExtended } from "@/lib/onboarding/student-profile-extended";
import {
  computePopSkillsMatch,
  studentStateToAuditProfile,
} from "@/lib/matching/popskills-match";
import type { EnterpriseAuditProfile } from "@/lib/matching/popskills-match-types";
import type { Locale, StudentOnboardingState } from "@/lib/onboarding/types";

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
  matchBreakdown?: { global?: number; softSkills?: number } | null;
  matchExplanations?: Array<{ key: string; textFr: string; textEn: string }>;
  referentialSkillScores?: Record<string, number>;
  selfAssessmentScores?: Record<string, number>;
  selectedSectors?: string[];
};

export type MatchingEducationEntry = {
  title: string;
  school: string;
  city?: string;
  period: string;
  summary: string;
};

function educationLevelLabel(id: string, locale: Locale): string {
  const entry = AUDIT_PROFILE.educationLevels.find((level) => level.id === id);
  if (!entry) return id;
  return locale === "en" ? entry.labelEn : entry.labelFr;
}

function extendedProfileFromMetadata(
  userMetadata: Record<string, unknown> | null | undefined,
) {
  return parseStudentProfileExtended(
    userMetadata && typeof userMetadata === "object" ? userMetadata.student_profile : undefined,
  );
}

export function mapStudentEducationForMatching(
  payload: LooseStudentPayload,
  userMetadata: Record<string, unknown> | null | undefined,
  locale: Locale = "fr",
): MatchingEducationEntry[] {
  const ext = extendedProfileFromMetadata(userMetadata);

  const fromProfile = ext.education
    .filter((ed) => ed.degree.trim() || ed.school.trim())
    .map((ed) => ({
      title: ed.degree.trim() || "—",
      school: ed.school.trim() || "—",
      city: ed.location.trim() || undefined,
      period: [ed.startYear, ed.endYear].filter(Boolean).join(" – ") || "—",
      summary: ed.description.trim(),
    }));

  if (fromProfile.length > 0) return fromProfile;

  const state = payload as Partial<StudentOnboardingState>;
  const formationId = state.selectedFormationId?.trim();
  if (formationId) {
    const formation = FORMATIONS.find((entry) => entry.id === formationId);
    if (formation) {
      return [
        {
          title: formation.title,
          school: "PopSkills",
          period: "—",
          summary: formation.description,
        },
      ];
    }
  }

  const levelId = state.candidateProfile?.educationLevel?.trim();
  if (levelId) {
    return [
      {
        title: educationLevelLabel(levelId, locale),
        school: "—",
        period: "—",
        summary: "",
      },
    ];
  }

  return [];
}

export function mapStudentInterestsForMatching(
  payload: LooseStudentPayload,
  userMetadata: Record<string, unknown> | null | undefined,
  locale: Locale = "fr",
): string[] {
  const ext = extendedProfileFromMetadata(userMetadata);
  const fromProfile = ext.interests.filter((interest) => interest.trim().length > 0);
  if (fromProfile.length > 0) return fromProfile;

  const state = payload as Partial<StudentOnboardingState>;
  const sectorIds = state.selectedSectors ?? [];
  if (sectorIds.length > 0) {
    return sectorIds
      .map((id) => {
        if (id === "autre" && state.otherSectorLabel?.trim()) return state.otherSectorLabel.trim();
        return getSectorLabelById(id, locale);
      })
      .filter((label) => label.length > 0);
  }

  return [];
}

export function mapStudentAboutForMatching(
  payload: LooseStudentPayload,
  userMetadata: Record<string, unknown> | null | undefined,
  experienceSummary?: string,
): string {
  const ext = extendedProfileFromMetadata(userMetadata);
  if (ext.professionalSummary.trim()) return ext.professionalSummary.trim();
  return experienceSummary?.trim() ?? "";
}

export function mapStudentContactForMatching(
  payload: LooseStudentPayload,
  userMetadata: Record<string, unknown> | null | undefined,
): { city?: string; email?: string; phone?: string } {
  const ext = extendedProfileFromMetadata(userMetadata);
  const state = payload as Partial<StudentOnboardingState>;
  const profile = state.candidateProfile;

  const city =
    profile?.city?.trim() ||
    ext.location.trim() ||
    (typeof payload.city === "string" ? payload.city.trim() : "") ||
    undefined;

  const email =
    profile?.email?.trim() ||
    (typeof userMetadata?.email === "string" ? userMetadata.email.trim() : "") ||
    (typeof payload.contactEmail === "string" ? payload.contactEmail.trim() : "") ||
    undefined;

  const phone =
    profile?.phone?.trim() ||
    ext.phone.trim() ||
    state.rdvPhone?.trim() ||
    (typeof payload.rdvPhone === "string" ? payload.rdvPhone.trim() : "") ||
    undefined;

  return { city, email, phone };
}

export type OfferMatchResult = {
  score: number;
  cultureScore: number | null;
  explanations: Array<{ key: string; textFr: string; textEn: string }>;
  hardOverlap: number;
  softOverlap: number;
  /** null when offer or student has no sector data to compare */
  sectorAligned: boolean | null;
};

export function loosePayloadToCandidateProfile(payload: LooseStudentPayload) {
  return studentStateToAuditProfile({
    ...DEFAULT_STUDENT_STATE,
    ...(payload as Partial<StudentOnboardingState>),
  });
}

function computeSkillsOverlapScore(
  offerHardSkills: string[] | null | undefined,
  offerSoftSkills: string[] | null | undefined,
  payload: LooseStudentPayload,
): { score: number; hardOverlap: number; softOverlap: number } {
  const studentHard = buildStudentHardSkills(payload);
  const studentSoft = normalizeSkills((payload.softSkillScores ?? []).map((s) => s.label ?? s.key ?? ""));
  const oh = normalizeSkills(offerHardSkills);
  const os = normalizeSkills(offerSoftSkills);
  const hardOverlap = oh.filter((skill) => studentHard.includes(skill)).length;
  const softOverlap = os.filter((skill) => studentSoft.includes(skill)).length;
  const hardRatio = oh.length > 0 ? hardOverlap / oh.length : 0;
  const softRatio = os.length > 0 ? softOverlap / os.length : 0;
  if (oh.length === 0 && os.length === 0) {
    return { score: 0, hardOverlap, softOverlap };
  }
  return {
    score: Math.round((hardRatio * 0.7 + softRatio * 0.3) * 100),
    hardOverlap,
    softOverlap,
  };
}

function scoreOfferSectorAlignment(
  offerSectorId: string | null | undefined,
  payload: LooseStudentPayload,
): boolean | null {
  const sectorId = (offerSectorId ?? "").trim();
  if (!sectorId) return null;

  const selected = (payload as Partial<StudentOnboardingState>).selectedSectors ?? [];
  if (!selected.length) return null;

  if (selected.includes(sectorId)) return true;

  const offerPacks = new Set(resolveScenarioPackIds([sectorId]));
  const studentPacks = resolveScenarioPackIds(selected);
  if (studentPacks.some((pack) => offerPacks.has(pack))) return true;

  return false;
}

function applySectorScoreCap(score: number, sectorAligned: boolean | null): number {
  if (sectorAligned === false) return Math.min(score, 40);
  return score;
}

function blendAuditSkillsScore(
  offerHardSkills: string[] | null | undefined,
  offerSoftSkills: string[] | null | undefined,
  payload: LooseStudentPayload,
  legacy: { score: number; hardOverlap: number; softOverlap: number },
): number {
  const studentHard = buildStudentHardSkills(payload);
  const oh = normalizeSkills(offerHardSkills);
  const os = normalizeSkills(offerSoftSkills);
  const hardOverlap = oh.filter((skill) => studentHard.includes(skill)).length;
  const softOverlap = os.filter((skill) =>
    normalizeSkills((payload.softSkillScores ?? []).map((s) => s.label ?? s.key ?? "")).includes(skill),
  ).length;
  const hardRatio = oh.length > 0 ? hardOverlap / oh.length : 0;
  const softRatio = os.length > 0 ? softOverlap / os.length : 0;
  const hardScore = Math.round(hardRatio * 100);
  const offerSoftScore = Math.round(softRatio * 100);
  const auditSoft = payload.matchBreakdown?.softSkills ?? offerSoftScore;
  const blendedSoft = Math.round(auditSoft * 0.65 + offerSoftScore * 0.35);
  const auditAnchor = payload.matchBreakdown?.global ?? legacy.score;

  if (hardOverlap === 0 && softOverlap === 0 && oh.length + os.length > 0) {
    return Math.min(Math.round(auditAnchor * 0.2), 35);
  }

  return Math.round(hardScore * 0.35 + blendedSoft * 0.35 + auditAnchor * 0.3);
}

/** Pop'Skills offer score: role skills + enterprise culture match when audit data exists. */
export function scoreOfferForStudent(
  offerHardSkills: string[] | null | undefined,
  offerSoftSkills: string[] | null | undefined,
  payload: LooseStudentPayload,
  enterprise?: EnterpriseAuditProfile | null,
  locale: Locale = "fr",
  offerSectorId?: string | null,
): OfferMatchResult {
  const overlap = computeSkillsOverlapScore(offerHardSkills, offerSoftSkills, payload);
  const sectorAligned = scoreOfferSectorAlignment(offerSectorId, payload);
  const hasAuditData =
    typeof payload.matchBreakdown?.global === "number" ||
    Object.keys(payload.referentialSkillScores ?? {}).length > 0 ||
    Object.keys(payload.selfAssessmentScores ?? {}).length > 0;

  let skillsScore = hasAuditData
    ? blendAuditSkillsScore(offerHardSkills, offerSoftSkills, payload, overlap)
    : overlap.score;

  skillsScore = applySectorScoreCap(skillsScore, sectorAligned);

  if (!enterprise) {
    return {
      score: skillsScore,
      cultureScore: null,
      explanations: payload.matchExplanations ?? [],
      hardOverlap: overlap.hardOverlap,
      softOverlap: overlap.softOverlap,
      sectorAligned,
    };
  }

  const candidate = loosePayloadToCandidateProfile(payload);
  const cultureMatch = computePopSkillsMatch(candidate, enterprise, locale);
  let score = Math.round(skillsScore * 0.55 + cultureMatch.global * 0.45);
  score = applySectorScoreCap(score, sectorAligned);
  const explanations =
    cultureMatch.explanations.length > 0
      ? cultureMatch.explanations
      : (payload.matchExplanations ?? []);

  return {
    score,
    cultureScore: cultureMatch.cultureScore,
    explanations,
    hardOverlap: overlap.hardOverlap,
    softOverlap: overlap.softOverlap,
    sectorAligned,
  };
}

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
  "communication professionnelle": "communication",
  "travail en équipe": "teamwork",
  "esprit d'équipe": "teamwork",
  "esprit d'analyse": "analysis",
  "sens de l'analyse": "analysis",
  "créativité": "creativity",
  creativite: "creativity",
  "adaptabilité": "adaptability",
  adaptabilite: "adaptability",
  empathie: "empathy",
  rigueur: "rigor",
  "gestion du stress": "stress management",
  organisation: "organization",
  "prise de décision": "decision making",
  "sens des responsabilités": "responsibility",
  réactivité: "reactivity",
  reactivite: "reactivity",
  leadership: "leadership",
  négociation: "negotiation",
  negociation: "negotiation",
  performance: "performance",
  résilience: "resilience",
  resilience: "resilience",
  "sens du service": "customer service",
  "sens du détail": "attention to detail",
  "sens du detail": "attention to detail",
  "éthique & discrétion": "ethics",
  "ethique & discretion": "ethics",
  éthique: "ethics",
  ethique: "ethics",
  discrétion: "discretion",
  discretion: "discretion",
  "culture sécurité": "safety culture",
  "culture securite": "safety culture",
  autonomie: "autonomy",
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
  const merged = { ...(fromMeta ?? {}), ...fromSession } as LooseStudentPayload &
    Partial<StudentOnboardingState>;

  const metaState = fromMeta as Partial<StudentOnboardingState> | null;
  const sessionState = fromSession as Partial<StudentOnboardingState>;
  if (metaState?.candidateProfile || sessionState.candidateProfile) {
    merged.candidateProfile = {
      ...DEFAULT_CANDIDATE_PROFILE,
      ...(metaState?.candidateProfile ?? {}),
      ...(sessionState.candidateProfile ?? {}),
    };
  }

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
  enterprise?: EnterpriseAuditProfile | null,
  locale: Locale = "fr",
  offerSectorId?: string | null,
): number {
  return scoreOfferForStudent(
    offerHardSkills,
    offerSoftSkills,
    payload,
    enterprise,
    locale,
    offerSectorId,
  ).score;
}

export function formatMatchExplanations(
  explanations: Array<{ textFr: string; textEn: string }>,
  locale: Locale,
  fallback: string,
): string {
  if (!explanations.length) return fallback;
  const texts = explanations
    .slice(0, 3)
    .map((e) => (locale === "en" ? e.textEn : e.textFr))
    .filter(Boolean);
  return texts.length > 0 ? texts.join(" ") : fallback;
}

export function studentDisplayName(
  payload: LooseStudentPayload,
  fallbackIndex: number,
  userMetadata?: Record<string, unknown> | null,
): string {
  const full = typeof payload.fullName === "string" ? payload.fullName.trim() : "";
  if (full) return full;

  const state = payload as Partial<StudentOnboardingState>;
  const profile = state.candidateProfile;
  if (profile) {
    const fromProfile = [profile.firstName, profile.lastName]
      .filter((value) => typeof value === "string" && value.trim().length > 0)
      .map((value) => value.trim())
      .join(" ");
    if (fromProfile) return fromProfile;
  }

  const joined = [payload.firstName, payload.lastName]
    .filter((v): v is string => typeof v === "string" && v.trim().length > 0)
    .map((v) => v.trim())
    .join(" ");
  if (joined) return joined;

  if (userMetadata) {
    const metaFull =
      typeof userMetadata.full_name === "string" ? userMetadata.full_name.trim() : "";
    if (metaFull) return metaFull;
    const metaJoined = [
      typeof userMetadata.first_name === "string" ? userMetadata.first_name.trim() : "",
      typeof userMetadata.last_name === "string" ? userMetadata.last_name.trim() : "",
    ]
      .filter(Boolean)
      .join(" ");
    if (metaJoined) return metaJoined;
    const email = typeof userMetadata.email === "string" ? userMetadata.email.split("@")[0]?.trim() : "";
    if (email) return email;
  }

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
