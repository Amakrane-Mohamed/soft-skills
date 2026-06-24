export type StudentExperience = {
  id: string;
  title: string;
  company: string;
  location: string;
  startYear: string;
  endYear: string;
  current: boolean;
  description: string;
  skills: string[];
};

export type StudentEducation = {
  id: string;
  degree: string;
  school: string;
  location: string;
  startYear: string;
  endYear: string;
  description: string;
};

export type StudentLanguage = {
  name: string;
  level: string;
  percent: number;
};

export type StudentSearchPreferences = {
  targetRole: string;
  availability: string;
  contractType: string;
  desiredLocation: string;
  targetSector: string;
  experienceLevel: string;
  salaryExpectation: string;
};

export type StudentProfileExtended = {
  jobTitle: string;
  location: string;
  phone: string;
  portfolioUrl: string;
  /** Public URL for profile photo (e.g. Supabase Storage). */
  profilePhotoUrl: string;
  professionalSummary: string;
  technicalSkills: string[];
  languages: StudentLanguage[];
  interests: string[];
  experiences: StudentExperience[];
  education: StudentEducation[];
  searchPreferences: StudentSearchPreferences;
  /** When true, do not fall back to CV-imported experiences from onboarding. */
  hideCvExperiences?: boolean;
};

const emptySearch: StudentSearchPreferences = {
  targetRole: "",
  availability: "",
  contractType: "",
  desiredLocation: "",
  targetSector: "",
  experienceLevel: "",
  salaryExpectation: "",
};

export const DEFAULT_STUDENT_PROFILE_EXTENDED: StudentProfileExtended = {
  jobTitle: "",
  location: "",
  phone: "",
  portfolioUrl: "",
  profilePhotoUrl: "",
  professionalSummary: "",
  technicalSkills: [],
  languages: [],
  interests: [],
  experiences: [],
  education: [],
  searchPreferences: { ...emptySearch },
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function parseStudentProfileExtended(value: unknown): StudentProfileExtended {
  if (!isRecord(value)) return { ...DEFAULT_STUDENT_PROFILE_EXTENDED };
  const sp = value.searchPreferences;
  const search: StudentSearchPreferences =
    isRecord(sp)
      ? {
          targetRole: typeof sp.targetRole === "string" ? sp.targetRole : "",
          availability: typeof sp.availability === "string" ? sp.availability : "",
          contractType: typeof sp.contractType === "string" ? sp.contractType : "",
          desiredLocation: typeof sp.desiredLocation === "string" ? sp.desiredLocation : "",
          targetSector: typeof sp.targetSector === "string" ? sp.targetSector : "",
          experienceLevel: typeof sp.experienceLevel === "string" ? sp.experienceLevel : "",
          salaryExpectation: typeof sp.salaryExpectation === "string" ? sp.salaryExpectation : "",
        }
      : { ...emptySearch };

  const mapExp = (raw: unknown): StudentExperience[] => {
    if (!Array.isArray(raw)) return [];
    return raw
      .map((row, index) => {
        if (!isRecord(row)) return null;
        return {
          id: typeof row.id === "string" ? row.id : `exp-${index}`,
          title: typeof row.title === "string" ? row.title : "",
          company: typeof row.company === "string" ? row.company : "",
          location: typeof row.location === "string" ? row.location : "",
          startYear: typeof row.startYear === "string" ? row.startYear : "",
          endYear: typeof row.endYear === "string" ? row.endYear : "",
          current: Boolean(row.current),
          description: typeof row.description === "string" ? row.description : "",
          skills: Array.isArray(row.skills) ? row.skills.filter((s): s is string => typeof s === "string") : [],
        };
      })
      .filter((x): x is StudentExperience => x !== null);
  };

  const mapEdu = (raw: unknown): StudentEducation[] => {
    if (!Array.isArray(raw)) return [];
    return raw
      .map((row, index) => {
        if (!isRecord(row)) return null;
        return {
          id: typeof row.id === "string" ? row.id : `edu-${index}`,
          degree: typeof row.degree === "string" ? row.degree : "",
          school: typeof row.school === "string" ? row.school : "",
          location: typeof row.location === "string" ? row.location : "",
          startYear: typeof row.startYear === "string" ? row.startYear : "",
          endYear: typeof row.endYear === "string" ? row.endYear : "",
          description: typeof row.description === "string" ? row.description : "",
        };
      })
      .filter((x): x is StudentEducation => x !== null);
  };

  const mapLang = (raw: unknown): StudentLanguage[] => {
    if (!Array.isArray(raw)) return [];
    return raw
      .map((row) => {
        if (!isRecord(row)) return null;
        return {
          name: typeof row.name === "string" ? row.name : "",
          level: typeof row.level === "string" ? row.level : "",
          percent: typeof row.percent === "number" && Number.isFinite(row.percent) ? row.percent : 0,
        };
      })
      .filter((x): x is StudentLanguage => x !== null && x.name.length > 0);
  };

  return {
    jobTitle: typeof value.jobTitle === "string" ? value.jobTitle : "",
    location: typeof value.location === "string" ? value.location : "",
    phone: typeof value.phone === "string" ? value.phone : "",
    portfolioUrl: typeof value.portfolioUrl === "string" ? value.portfolioUrl : "",
    profilePhotoUrl: typeof value.profilePhotoUrl === "string" ? value.profilePhotoUrl : "",
    professionalSummary: typeof value.professionalSummary === "string" ? value.professionalSummary : "",
    hideCvExperiences: Boolean(value.hideCvExperiences),
    technicalSkills: Array.isArray(value.technicalSkills)
      ? value.technicalSkills.filter((s): s is string => typeof s === "string")
      : [],
    languages: mapLang(value.languages),
    interests: Array.isArray(value.interests) ? value.interests.filter((s): s is string => typeof s === "string") : [],
    experiences: mapExp(value.experiences),
    education: mapEdu(value.education),
    searchPreferences: search,
  };
}

export function mergeStudentProfileExtended(
  current: StudentProfileExtended,
  patch: Partial<StudentProfileExtended>,
): StudentProfileExtended {
  const nextSp = patch.searchPreferences
    ? { ...current.searchPreferences, ...patch.searchPreferences }
    : current.searchPreferences;
  return {
    ...current,
    ...patch,
    technicalSkills: patch.technicalSkills ?? current.technicalSkills,
    languages: patch.languages ?? current.languages,
    interests: patch.interests ?? current.interests,
    experiences: patch.experiences ?? current.experiences,
    education: patch.education ?? current.education,
    searchPreferences: nextSp,
    hideCvExperiences: patch.hideCvExperiences ?? current.hideCvExperiences,
  };
}
