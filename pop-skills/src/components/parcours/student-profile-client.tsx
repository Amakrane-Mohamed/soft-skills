"use client";

import Image from "next/image";
import { Inter, Urbanist } from "next/font/google";
import { useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { CatalogAutocomplete } from "@/components/ui/catalog-autocomplete";
import { GrayCameraIcon } from "@/components/ui/profile-avatar-circle";
import { dialogFieldClassName } from "@/lib/form-field-styles";
import {
  normalizeWebsiteUrl,
  urlErrorMessage,
  validateOptionalUrl,
} from "@/lib/url-validation";
import type { CvExperience, StudentOnboardingState } from "@/lib/onboarding/types";
import {
  mergeStudentProfileExtended,
  type StudentEducation,
  type StudentExperience,
  type StudentProfileExtended,
} from "@/lib/onboarding/student-profile-extended";

const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

type Props = {
  locale: string;
  displayName: string;
  email: string;
  avatarUrl: string;
  initialExtended: StudentProfileExtended;
  onboarding: StudentOnboardingState | null;
};

function uniqStrings(values: string[]) {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const v of values) {
    const t = v.trim();
    if (!t || seen.has(t.toLowerCase())) continue;
    seen.add(t.toLowerCase());
    out.push(t);
  }
  return out;
}

function mapCvToExperiences(rows: CvExperience[]): StudentExperience[] {
  return rows.map((e, i) => ({
    id: `cv-${i}`,
    title: e.title,
    company: e.company,
    location: e.location,
    startYear: "",
    endYear: "",
    current: false,
    description: [e.summary, e.period ? `(${e.period})` : "", e.duration].filter(Boolean).join("\n"),
    skills: e.skills ?? [],
  }));
}

function skillTheme(label: string) {
  const n = label.trim().toLowerCase();
  if (n.includes("communication")) return { bar: "#2399D4", stroke: "#2399D4" };
  if (n.includes("créativ") || n.includes("creativ")) return { bar: "#7C3AED", stroke: "#7C3AED" };
  if (n.includes("adapt")) return { bar: "#047857", stroke: "#047857" };
  if (n.includes("équipe") || n.includes("team")) return { bar: "#F99207", stroke: "#F99207" };
  if (n.includes("émotion") || n.includes("emotion")) return { bar: "#EC4899", stroke: "#EC4899" };
  if (n.includes("résolution") || n.includes("problem")) return { bar: "#0891B2", stroke: "#0891B2" };
  return { bar: "#64748B", stroke: "#64748B" };
}

/** Cards: 24px radius, subtle shadow per spec */
const cardClass = "rounded-3xl bg-white p-4 shadow-[0px_1px_2px_0px_#0000000D]";

/** Main column cards (about, experience, education, prefs): slightly more padding */
const cardMainClass = "rounded-3xl bg-white p-6 shadow-[0px_1px_2px_0px_#0000000D]";

/** Empty row CTA: matches “Ajouter un résumé” (775×63, 8px radius, Urbanist 14/21) */
const addSectionEmptyButtonClass = `${urbanist.className} mx-auto flex h-[63px] w-full max-w-[775px] items-center justify-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-transparent text-center text-sm font-normal leading-[21px] text-[#64748B] transition hover:bg-[#F8FAFC]`;

function AddSectionPlusIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      <path
        d="M2.9165 7H11.0832"
        stroke="#64748B"
        strokeWidth="1.16667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7 2.91675V11.0834"
        stroke="#64748B"
        strokeWidth="1.16667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** 10×10 pin — design spec */
function LocationPinMicro() {
  const rid = useId().replace(/:/g, "");
  const clipId = `clip-pin-${rid}`;
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden className="shrink-0">
      <g clipPath={`url(#${clipId})`}>
        <path
          d="M8.33341 4.16659C8.33341 6.247 6.0255 8.41367 5.2505 9.08284C5.1783 9.13712 5.09041 9.16648 5.00008 9.16648C4.90975 9.16648 4.82186 9.13712 4.74966 9.08284C3.97466 8.41367 1.66675 6.247 1.66675 4.16659C1.66675 3.28253 2.01794 2.43468 2.64306 1.80956C3.26818 1.18444 4.11603 0.833252 5.00008 0.833252C5.88414 0.833252 6.73198 1.18444 7.3571 1.80956C7.98223 2.43468 8.33341 3.28253 8.33341 4.16659Z"
          stroke="#64748B"
          strokeWidth="0.833333"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M5 5.41675C5.69036 5.41675 6.25 4.8571 6.25 4.16675C6.25 3.47639 5.69036 2.91675 5 2.91675C4.30964 2.91675 3.75 3.47639 3.75 4.16675C3.75 4.8571 4.30964 5.41675 5 5.41675Z"
          stroke="#64748B"
          strokeWidth="0.833333"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <defs>
        <clipPath id={clipId}>
          <rect width="10" height="10" fill="white" />
        </clipPath>
      </defs>
    </svg>
  );
}

function formatExperienceDateRange(ex: StudentExperience, isEn: boolean): string {
  const start = ex.startYear.trim();
  const endPart = ex.current ? (isEn ? "Present" : "Présent") : ex.endYear.trim();
  if (!start && !endPart) return "—";
  if (!start) return endPart;
  if (!endPart) return start;
  return `${start} – ${endPart}`;
}

function formatExperienceDurationYears(ex: StudentExperience, isEn: boolean): string | null {
  const sy = parseInt(ex.startYear.trim(), 10);
  const ey = ex.current ? new Date().getFullYear() : parseInt(ex.endYear.trim(), 10);
  if (!Number.isFinite(sy) || !Number.isFinite(ey) || ey < sy) return null;
  const years = ey - sy;
  if (years <= 0) return isEn ? "<1 year" : "<1 an";
  if (years === 1) return isEn ? "1 year" : "1 an";
  return isEn ? `${years} years` : `${years} ans`;
}

function formatEducationDateBadge(ed: StudentEducation): string {
  const ys = ed.startYear.trim();
  const ye = ed.endYear.trim();
  if (ys && ye) return `${ys} – ${ye}`;
  return ys || ye || "—";
}

/** Expérience / Formation card: 775 max width, 12px padding, tight vertical rhythm */
const profileEntryCardClass =
  "relative w-full max-w-[775px] rounded-2xl bg-[#F8FAFC] p-3 flex flex-col gap-2";

const addPillClass =
  "inline-flex items-center gap-1 rounded-full border border-[#DEDEE0] px-3 py-2 text-sm font-medium leading-5 text-[#64748B] transition hover:bg-[#F8FAFC]";

const interestPillClass = [
  "bg-[#E5F3FF] text-[#2399D4]",
  "bg-[#F3E8FF] text-[#7C3AED]",
  "bg-[#FCE7F3] text-[#EC4899]",
  "bg-[#FFF7ED] text-[#F99207]",
  "bg-[#ECFDF5] text-[#047857]",
  "bg-[#E0F2FE] text-[#0891B2]",
];

export function StudentProfileClient({
  locale,
  displayName,
  email,
  avatarUrl,
  initialExtended,
  onboarding,
}: Props) {
  const isEn = locale === "en";
  const [extended, setExtended] = useState<StudentProfileExtended>(initialExtended);
  const [saving, setSaving] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const [headerOpen, setHeaderOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [expOpen, setExpOpen] = useState(false);
  const [eduOpen, setEduOpen] = useState(false);
  const [skillInputOpen, setSkillInputOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [interestOpen, setInterestOpen] = useState(false);

  const [draftHeader, setDraftHeader] = useState({
    jobTitle: "",
    location: "",
    phone: "",
    portfolioUrl: "",
  });
  const [draftAbout, setDraftAbout] = useState("");
  const [draftSearch, setDraftSearch] = useState(() => initialExtended.searchPreferences);
  const [draftExp, setDraftExp] = useState<StudentExperience | null>(null);
  const [draftEdu, setDraftEdu] = useState<StudentEducation | null>(null);
  const [newSkill, setNewSkill] = useState("");
  const [draftLang, setDraftLang] = useState({ name: "", level: "", percent: 70 });
  const [newInterest, setNewInterest] = useState("");
  const [educationProgramLabels, setEducationProgramLabels] = useState<string[]>([]);
  const [technicalSkillSuggestions, setTechnicalSkillSuggestions] = useState<string[]>([]);
  const [portfolioUrlError, setPortfolioUrlError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function loadCatalogs() {
      try {
        const [eduRes, skillsRes] = await Promise.all([
          fetch("/api/catalog/education-programs"),
          fetch("/api/catalog/technical-skills"),
        ]);
        if (!cancelled && eduRes.ok) {
          const eduData = (await eduRes.json()) as {
            programs?: Array<{ label_fr: string; label_en: string }>;
          };
          if (eduData.programs) {
            setEducationProgramLabels(
              eduData.programs.map((p) => (isEn ? p.label_en : p.label_fr)),
            );
          }
        }
        if (!cancelled && skillsRes.ok) {
          const skillsData = (await skillsRes.json()) as { skills?: string[] };
          if (skillsData.skills) setTechnicalSkillSuggestions(skillsData.skills);
        }
      } catch {
        /* optional */
      }
    }
    void loadCatalogs();
    return () => {
      cancelled = true;
    };
  }, [isEn]);

  const softSkills = useMemo(() => {
    const scores = onboarding?.softSkillScores ?? [];
    return [...scores].sort((a, b) => b.score - a.score);
  }, [onboarding]);

  const technicalMerged = useMemo(() => {
    const fromCv = onboarding?.cvInsights?.technicalSkills ?? [];
    const fromComp = onboarding?.competences ?? [];
    return uniqStrings([...extended.technicalSkills, ...fromCv, ...fromComp]);
  }, [extended.technicalSkills, onboarding]);

  const languagesMerged = useMemo(() => {
    if (extended.languages.length > 0) return extended.languages;
    return onboarding?.cvInsights?.languages ?? [];
  }, [extended.languages, onboarding]);

  const experiencesMerged = useMemo(() => {
    if (extended.hideCvExperiences) return extended.experiences;
    if (extended.experiences.length > 0) return extended.experiences;
    const cv = onboarding?.cvInsights?.experiences;
    if (cv && cv.length > 0) return mapCvToExperiences(cv);
    return [];
  }, [extended.experiences, extended.hideCvExperiences, onboarding]);

  const persist = useCallback(async (patch: Partial<StudentProfileExtended>) => {
    setSaving(true);
    try {
      const next = mergeStudentProfileExtended(extended, patch);
      const res = await fetch("/api/student/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ student_profile: next }),
      });
      const data = (await res.json()) as { student_profile?: StudentProfileExtended };
      if (res.ok && data.student_profile) setExtended(data.student_profile);
    } finally {
      setSaving(false);
    }
  }, [extended]);

  const displayAvatarUrl = useMemo(() => {
    const u = extended.profilePhotoUrl.trim();
    return u || avatarUrl;
  }, [extended.profilePhotoUrl, avatarUrl]);

  /** Gray camera placeholder until the student uploads their own photo (not OAuth/Dicebear). */
  const showAvatarPlaceholder = useMemo(() => {
    if (extended.profilePhotoUrl.trim()) return false;
    const external =
      avatarUrl.includes("googleusercontent.com") ||
      avatarUrl.includes("lh3.googleusercontent.com");
    return !external;
  }, [extended.profilePhotoUrl, avatarUrl]);

  const uploadProfilePhoto = useCallback(
    async (file: File) => {
      if (!file.type.startsWith("image/")) {
        setAvatarError(isEn ? "Please choose an image file." : "Veuillez choisir une image.");
        return;
      }
      setAvatarError(null);
      setAvatarUploading(true);
      try {
        const formData = new FormData();
        formData.append("file", file);
        const res = await fetch("/api/student/avatar", {
          method: "POST",
          body: formData,
        });
        const data = (await res.json()) as { student_profile?: StudentProfileExtended; error?: string };
        if (res.ok && data.student_profile) {
          setExtended(data.student_profile);
        } else {
          setAvatarError(
            data.error ??
              (isEn ? "Could not upload photo." : "Impossible d'envoyer la photo."),
          );
        }
      } catch (e) {
        setAvatarError(e instanceof Error ? e.message : String(e));
      } finally {
        setAvatarUploading(false);
      }
    },
    [isEn],
  );

  const t = {
    portfolio: isEn ? "Portfolio" : "Portfolio",
    edit: isEn ? "Edit" : "Modifier",
    softTitle: isEn ? "Soft Skills AI" : "Soft Skills IA",
    techTitle: isEn ? "Technical skills" : "Compétences techniques",
    noTech: isEn ? "No skills added yet" : "Aucune compétence ajoutée",
    add: isEn ? "Add" : "Ajouter",
    langTitle: isEn ? "Languages" : "Langues",
    noLang: isEn ? "No languages yet." : "Aucune langue renseignée.",
    interestTitle: isEn ? "Interests" : "Centres d'intérêt",
    noInterest: isEn ? "No interests yet." : "Aucun centre d'intérêt.",
    aboutTitle: isEn ? "About" : "À propos",
    addSummary: isEn ? "Add a professional summary" : "Ajouter un résumé professionnel",
    expTitle: isEn ? "Work experience" : "Expérience professionnelle",
    addExp: isEn ? "Add work experience" : "Ajouter une expérience professionnelle",
    eduTitle: isEn ? "Education" : "Formation",
    addEdu: isEn ? "Add education" : "Ajouter une formation",
    prefTitle: isEn ? "Search preferences" : "Préférences de recherche",
    cancel: isEn ? "Cancel" : "Annuler",
    save: isEn ? "Save" : "Enregistrer",
    dash: "—",
    changePhoto: isEn ? "Change profile photo" : "Changer la photo de profil",
  };

  const sp = extended.searchPreferences;

  const formatContractDisplay = (raw: string) => {
    const s = raw.trim();
    if (!s) return t.dash;
    return s.replace(/\s*-\s*/g, " · ");
  };
  const prefItems: { label: string; value: string; iconBg: string; icon: ReactNode }[] = [
    {
      label: isEn ? "Availability" : "Disponibilité",
      value: sp.availability || t.dash,
      iconBg: "#E5F3FF",
      icon: (
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
          <path
            d="M4.6665 1.16675V3.50008M9.3335 1.16675V3.50008M11.0833 2.33325H2.91667C2.27233 2.33325 1.75 2.85559 1.75 3.49992V11.6666C1.75 12.3109 2.27233 12.8333 2.91667 12.8333H11.0833C11.7277 12.8333 12.25 12.3109 12.25 11.6666V3.49992C12.25 2.85559 11.7277 2.33325 11.0833 2.33325Z"
            stroke="#2399D4"
            strokeWidth="1.16667"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M1.75 5.83325H12.25" stroke="#2399D4" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
    {
      label: isEn ? "Location" : "Localisation",
      value: sp.desiredLocation || t.dash,
      iconBg: "#ECFDF5",
      icon: (
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
          <path
            d="M11.6668 5.83341C11.6668 8.746 8.43575 11.7793 7.35075 12.7162C7.24967 12.7922 7.12663 12.8333 7.00016 12.8333C6.8737 12.8333 6.75066 12.7922 6.64958 12.7162C5.56458 11.7793 2.3335 8.746 2.3335 5.83341C2.3335 4.59574 2.82516 3.40875 3.70033 2.53358C4.5755 1.65841 5.76249 1.16675 7.00016 1.16675C8.23784 1.16675 9.42482 1.65841 10.3 2.53358C11.1752 3.40875 11.6668 4.59574 11.6668 5.83341Z"
            stroke="#047857"
            strokeWidth="1.16667"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M7 7.58325C7.9665 7.58325 8.75 6.79975 8.75 5.83325C8.75 4.86675 7.9665 4.08325 7 4.08325C6.0335 4.08325 5.25 4.86675 5.25 5.83325C5.25 6.79975 6.0335 7.58325 7 7.58325Z"
            stroke="#047857"
            strokeWidth="1.16667"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
    },
    {
      label: isEn ? "Contract type" : "Type de contrat",
      value: sp.contractType ? formatContractDisplay(sp.contractType) : t.dash,
      iconBg: "#F3E8FF",
      icon: (
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
          <path
            d="M8.75016 1.16675H3.50016C3.19074 1.16675 2.894 1.28966 2.6752 1.50846C2.45641 1.72725 2.3335 2.024 2.3335 2.33341V11.6667C2.3335 11.9762 2.45641 12.2729 2.6752 12.4917C2.894 12.7105 3.19074 12.8334 3.50016 12.8334H10.5002C10.8096 12.8334 11.1063 12.7105 11.3251 12.4917C11.5439 12.2729 11.6668 11.9762 11.6668 11.6667V4.08341L8.75016 1.16675Z"
            stroke="#7C3AED"
            strokeWidth="1.16667"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M8.1665 1.16675V3.50008C8.1665 3.8095 8.28942 4.10625 8.50821 4.32504C8.72701 4.54383 9.02375 4.66675 9.33317 4.66675H11.6665"
            stroke="#7C3AED"
            strokeWidth="1.16667"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
    },
    {
      label: isEn ? "Target sector" : "Secteur visé",
      value: sp.targetSector || t.dash,
      iconBg: "#FFF7ED",
      icon: (
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
          <path
            d="M6.99984 12.8334C10.2215 12.8334 12.8332 10.2217 12.8332 7.00008C12.8332 3.77842 10.2215 1.16675 6.99984 1.16675C3.77818 1.16675 1.1665 3.77842 1.1665 7.00008C1.1665 10.2217 3.77818 12.8334 6.99984 12.8334Z"
            stroke="#F99207"
            strokeWidth="1.16667"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M7 10.5C8.933 10.5 10.5 8.933 10.5 7C10.5 5.067 8.933 3.5 7 3.5C5.067 3.5 3.5 5.067 3.5 7C3.5 8.933 5.067 10.5 7 10.5Z"
            stroke="#F99207"
            strokeWidth="1.16667"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
    },
    {
      label: isEn ? "Experience" : "Expérience",
      value: sp.experienceLevel || t.dash,
      iconBg: "#E0F2FE",
      icon: (
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
          <path
            d="M1.75 1.75V11.0833C1.75 11.3928 1.87292 11.6895 2.09171 11.9083C2.3105 12.1271 2.60725 12.25 2.91667 12.25H12.25"
            stroke="#0891B2"
            strokeWidth="1.16667"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M10.5 9.91667V5.25" stroke="#0891B2" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M7.5835 9.91675V2.91675" stroke="#0891B2" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M4.6665 9.91675V8.16675" stroke="#0891B2" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
    {
      label: isEn ? "Target salary" : "Salaire visé",
      value: sp.salaryExpectation || t.dash,
      iconBg: "#FCE7F3",
      icon: (
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
          <path
            d="M12.8332 4.08325L7.87484 9.04159L4.95817 6.12492L1.1665 9.91659"
            stroke="#EC4899"
            strokeWidth="1.16667"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M9.3335 4.08325H12.8335V7.58325"
            stroke="#EC4899"
            strokeWidth="1.16667"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
    },
  ];

  return (
    <div className={`${urbanist.className} ${inter.className} flex min-h-0 flex-1 flex-col gap-4`}>
      <div
        className="box-border flex min-h-[128px] w-full min-w-0 flex-wrap items-center justify-between gap-4 rounded-[24px] px-6 py-6 text-white"
        style={{
          background: "linear-gradient(135deg, #14415E 0%, #135279 50%, #1A6FA3 100%)",
        }}
      >
        <div className="flex w-full min-w-0 flex-1 flex-col gap-2">
          <div className="flex w-full min-w-0 items-center gap-4">
          <input
            ref={avatarInputRef}
            id="student-profile-avatar-input"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="sr-only"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void uploadProfilePhoto(f);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            onClick={() => avatarInputRef.current?.click()}
            disabled={avatarUploading}
            className="group relative shrink-0 cursor-pointer rounded-full border-0 bg-transparent p-0 disabled:cursor-wait disabled:opacity-70"
            aria-label={t.changePhoto}
          >
            {showAvatarPlaceholder && !avatarUploading ? (
              <span
                className="flex size-20 items-center justify-center rounded-full bg-[#E2E8F0]/90 ring-2 ring-white/50 transition group-hover:bg-[#F1F5F9]"
                aria-hidden
              >
                <GrayCameraIcon size={34} />
              </span>
            ) : (
              <Image
                key={displayAvatarUrl}
                src={displayAvatarUrl}
                alt=""
                width={80}
                height={80}
                unoptimized={
                  displayAvatarUrl.includes("googleusercontent.com") ||
                  displayAvatarUrl.endsWith(".svg")
                }
                className="size-20 rounded-full object-cover ring-2 ring-white/30 transition group-hover:ring-white/50"
              />
            )}
            {avatarUploading ? (
              <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/35 text-[10px] font-medium text-white">
                …
              </span>
            ) : !showAvatarPlaceholder ? (
              <span
                className="pointer-events-none absolute bottom-0 right-0 flex size-7 items-center justify-center rounded-full bg-[#64748B]/85 ring-2 ring-white/40"
                aria-hidden
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="text-white/90">
                  <path
                    d="M12 16.5C13.933 16.5 15.5 14.933 15.5 13C15.5 11.067 13.933 9.5 12 9.5C10.067 9.5 8.5 11.067 8.5 13C8.5 14.933 10.067 16.5 12 16.5Z"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M5.5 8.5H6.5L8 6H16L17.5 8.5H18.5C19.3284 8.5 20 9.17157 20 10V18.5C20 19.3284 19.3284 20 18.5 20H5.5C4.67157 20 4 19.3284 4 18.5V10C4 9.17157 4.67157 8.5 5.5 8.5Z"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            ) : null}
          </button>
          <div className="min-w-0 flex-1 self-stretch">
            <h2 className="text-2xl font-bold leading-[134%] tracking-normal text-white">{displayName}</h2>
            <div
              className={`${inter.className} mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs font-medium leading-[134%] text-white`}
            >
              <span className="inline-flex max-w-full items-center gap-1.5">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" className="shrink-0" aria-hidden>
                  <path
                    d="M9 3h6v2H9V3zM5 7h14a2 2 0 012 2v11a2 2 0 01-2 2H5a2 2 0 01-2-2V9a2 2 0 012-2z"
                    stroke="white"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="truncate">{extended.jobTitle || t.dash}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
                  <path
                    d="M10 5C10 7.4965 7.2305 10.0965 6.3005 10.8995C6.21386 10.9646 6.1084 10.9999 6 10.9999C5.8916 10.9999 5.78614 10.9646 5.6995 10.8995C4.7695 10.0965 2 7.4965 2 5C2 3.93913 2.42143 2.92172 3.17157 2.17157C3.92172 1.42143 4.93913 1 6 1C7.06087 1 8.07828 1.42143 8.82843 2.17157C9.57857 2.92172 10 3.93913 10 5Z"
                    stroke="white"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M6 6.5C6.82843 6.5 7.5 5.82843 7.5 5C7.5 4.17157 6.82843 3.5 6 3.5C5.17157 3.5 4.5 4.17157 4.5 5C4.5 5.82843 5.17157 6.5 6 6.5Z"
                    stroke="white"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                {extended.location || t.dash}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
                  <path
                    d="M10 2H2C1.44772 2 1 2.44772 1 3V9C1 9.55228 1.44772 10 2 10H10C10.5523 10 11 9.55228 11 9V3C11 2.44772 10.5523 2 10 2Z"
                    stroke="white"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M11 3.5L6.515 6.35C6.36064 6.44671 6.18216 6.49801 6 6.49801C5.81784 6.49801 5.63936 6.44671 5.485 6.35L1 3.5"
                    stroke="white"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                {email}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <svg width="11" height="11" viewBox="0 0 11 11" fill="none" className="shrink-0" aria-hidden>
                  <path
                    d="M10.4441 7.96005V9.46005C10.4446 9.5993 10.4161 9.73713 10.3603 9.86472C10.3045 9.99231 10.2227 10.1068 10.1201 10.201C10.0175 10.2951 9.89635 10.3668 9.76443 10.4114C9.63252 10.456 9.49274 10.4726 9.35406 10.46C7.81548 10.2929 6.33756 9.76712 5.03906 8.92505C3.83097 8.15738 2.80673 7.13313 2.03906 5.92505C1.19405 4.62065 0.66818 3.13555 0.504058 1.59005C0.491564 1.45178 0.507996 1.31243 0.552309 1.18086C0.596621 1.04929 0.667844 0.928393 0.761441 0.825859C0.855039 0.723325 0.968961 0.641403 1.09595 0.585309C1.22295 0.529216 1.36023 0.500179 1.49906 0.500048H2.99906C3.24171 0.49766 3.47695 0.583588 3.66094 0.741815C3.84492 0.900042 3.9651 1.11977 3.99906 1.36005C4.06237 1.84008 4.17978 2.31141 4.34906 2.76505C4.41633 2.94401 4.43089 3.13851 4.39101 3.32549C4.35113 3.51247 4.25849 3.6841 4.12406 3.82005L3.48906 4.45505C4.20084 5.70682 5.23729 6.74327 6.48906 7.45505L7.12406 6.82005C7.26 6.68562 7.43164 6.59297 7.61862 6.5531C7.8056 6.51322 8.0001 6.52778 8.17906 6.59505C8.63269 6.76432 9.10403 6.88174 9.58406 6.94505C9.82694 6.97931 10.0488 7.10165 10.2073 7.2888C10.3659 7.47594 10.4501 7.71484 10.4441 7.96005Z"
                    stroke="white"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                {extended.phone || t.dash}
              </span>
            </div>
          </div>
          </div>
          {avatarError ? (
            <p className={`${inter.className} text-xs text-amber-200`} role="alert">
              {avatarError}
            </p>
          ) : null}
        </div>

        <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
          {extended.portfolioUrl.trim() ? (
            <a
              href={normalizeWebsiteUrl(extended.portfolioUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-[34px] items-center gap-1.5 rounded-[888px] bg-[#FFFFFF26] px-[14px] text-xs font-medium leading-[18px] text-white transition hover:bg-[#FFFFFF36]"
            >
              <svg width="11" height="11" viewBox="0 0 11 11" fill="none" aria-hidden>
                <g clipPath="url(#clip_pf)">
                  <path
                    d="M4.5835 5.95824C4.78033 6.22138 5.03145 6.43911 5.31983 6.59667C5.60821 6.75422 5.9271 6.84791 6.25488 6.87139C6.58265 6.89486 6.91164 6.84757 7.21953 6.73272C7.52742 6.61787 7.80701 6.43814 8.03933 6.20574L9.41433 4.83074C9.83178 4.39852 10.0628 3.81964 10.0575 3.21877C10.0523 2.61791 9.81131 2.04313 9.38641 1.61824C8.96152 1.19334 8.38674 0.952329 7.78587 0.947108C7.18501 0.941887 6.60613 1.17287 6.17391 1.59032L5.38558 2.37407"
                    stroke="white"
                    strokeWidth="0.916667"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M6.41651 5.04157C6.21968 4.77842 5.96856 4.56069 5.68018 4.40314C5.3918 4.24558 5.07291 4.15189 4.74513 4.12841C4.41736 4.10494 4.08837 4.15223 3.78048 4.26708C3.47259 4.38193 3.193 4.56166 2.96068 4.79407L1.58568 6.16907C1.16824 6.60128 0.937248 7.18016 0.942469 7.78103C0.947691 8.3819 1.1887 8.95667 1.6136 9.38157C2.03849 9.80646 2.61327 10.0475 3.21414 10.0527C3.815 10.0579 4.39388 9.82693 4.8261 9.40948L5.60985 8.62573"
                    stroke="white"
                    strokeWidth="0.916667"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>
                <defs>
                  <clipPath id="clip_pf">
                    <rect width="11" height="11" fill="white" />
                  </clipPath>
                </defs>
              </svg>
              {t.portfolio}
            </a>
          ) : (
            <button
              type="button"
              onClick={() => {
                setDraftHeader({
                  jobTitle: extended.jobTitle,
                  location: extended.location,
                  phone: extended.phone,
                  portfolioUrl: extended.portfolioUrl,
                });
                setHeaderOpen(true);
              }}
              className="inline-flex h-[34px] items-center gap-1.5 rounded-[888px] bg-[#FFFFFF26] px-[14px] text-xs font-medium leading-[18px] text-white transition hover:bg-[#FFFFFF36]"
            >
              <svg width="11" height="11" viewBox="0 0 11 11" fill="none" aria-hidden>
                <g clipPath="url(#clip_pf2)">
                  <path
                    d="M4.5835 5.95824C4.78033 6.22138 5.03145 6.43911 5.31983 6.59667C5.60821 6.75422 5.9271 6.84791 6.25488 6.87139C6.58265 6.89486 6.91164 6.84757 7.21953 6.73272C7.52742 6.61787 7.80701 6.43814 8.03933 6.20574L9.41433 4.83074C9.83178 4.39852 10.0628 3.81964 10.0575 3.21877C10.0523 2.61791 9.81131 2.04313 9.38641 1.61824C8.96152 1.19334 8.38674 0.952329 7.78587 0.947108C7.18501 0.941887 6.60613 1.17287 6.17391 1.59032L5.38558 2.37407"
                    stroke="white"
                    strokeWidth="0.916667"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M6.41651 5.04157C6.21968 4.77842 5.96856 4.56069 5.68018 4.40314C5.3918 4.24558 5.07291 4.15189 4.74513 4.12841C4.41736 4.10494 4.08837 4.15223 3.78048 4.26708C3.47259 4.38193 3.193 4.56166 2.96068 4.79407L1.58568 6.16907C1.16824 6.60128 0.937248 7.18016 0.942469 7.78103C0.947691 8.3819 1.1887 8.95667 1.6136 9.38157C2.03849 9.80646 2.61327 10.0475 3.21414 10.0527C3.815 10.0579 4.39388 9.82693 4.8261 9.40948L5.60985 8.62573"
                    stroke="white"
                    strokeWidth="0.916667"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>
                <defs>
                  <clipPath id="clip_pf2">
                    <rect width="11" height="11" fill="white" />
                  </clipPath>
                </defs>
              </svg>
              {t.portfolio}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setDraftHeader({
                jobTitle: extended.jobTitle,
                location: extended.location,
                phone: extended.phone,
                portfolioUrl: extended.portfolioUrl,
              });
              setHeaderOpen(true);
            }}
            className="inline-flex h-[34px] items-center gap-1.5 rounded-[888px] bg-[#FFFFFF26] px-[14px] text-xs font-medium leading-[18px] text-white transition hover:bg-[#FFFFFF36]"
          >
            <svg width="11" height="11" viewBox="0 0 11 11" fill="none" aria-hidden>
              <path
                d="M9.24655 2.66393C9.48887 2.42166 9.62504 2.09306 9.62508 1.7504C9.62512 1.40774 9.48904 1.07911 9.24678 0.836781C9.00451 0.594456 8.67591 0.458295 8.33325 0.458252C7.9906 0.458209 7.66196 0.594287 7.41963 0.836552L1.30272 6.95484C1.1963 7.06095 1.1176 7.19159 1.07355 7.33526L0.468091 9.32993C0.456246 9.36957 0.455351 9.41167 0.465502 9.45178C0.475653 9.49188 0.496471 9.52849 0.525748 9.55772C0.555024 9.58695 0.591667 9.60771 0.631789 9.61779C0.67191 9.62788 0.714014 9.62692 0.753633 9.61501L2.74876 9.01001C2.89229 8.96636 3.02292 8.88814 3.12917 8.78222L9.24655 2.66393Z"
                stroke="white"
                strokeWidth="0.916667"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {t.edit}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(268px,360px)_1fr]">
        <div className="flex flex-col gap-4">
          <section className={`${cardClass} flex flex-col gap-3.5`}>
            <div className="flex items-center gap-2">
              <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#E5F3FF]">
                <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden>
                  <path
                    d="M7.50002 3.12491C7.50075 2.87493 7.45149 2.62732 7.35514 2.39666C7.25878 2.16599 7.11727 1.95693 6.93893 1.78175C6.7606 1.60658 6.54903 1.46883 6.31668 1.37662C6.08432 1.2844 5.83588 1.23958 5.58595 1.24479C5.33602 1.25 5.08966 1.30514 4.86135 1.40695C4.63304 1.50877 4.4274 1.65521 4.25652 1.83766C4.08563 2.02012 3.95296 2.2349 3.8663 2.46938C3.77964 2.70386 3.74074 2.9533 3.75189 3.20303C3.38452 3.29749 3.04345 3.47432 2.75454 3.7201C2.46562 3.96589 2.23642 4.27421 2.08429 4.62169C1.93217 4.96917 1.86112 5.34672 1.87651 5.72573C1.8919 6.10474 1.99334 6.47528 2.17314 6.80928C1.857 7.06612 1.60841 7.3963 1.44898 7.77112C1.28955 8.14593 1.22411 8.55403 1.25837 8.9599C1.29262 9.36577 1.42553 9.75713 1.64552 10.0999C1.86551 10.4427 2.16593 10.7266 2.52064 10.9268C2.47684 11.2657 2.50298 11.61 2.59745 11.9384C2.69191 12.2668 2.8527 12.5723 3.06988 12.8361C3.28706 13.1 3.55602 13.3165 3.86015 13.4723C4.16428 13.6281 4.49713 13.7199 4.83813 13.742C5.17913 13.7641 5.52104 13.7161 5.84276 13.6009C6.16447 13.4857 6.45916 13.3058 6.70862 13.0723C6.95807 12.8387 7.157 12.5565 7.29312 12.2431C7.42924 11.9296 7.49965 11.5916 7.50002 11.2499V3.12491Z"
                    stroke="#2399D4"
                    strokeWidth="1.25"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M7.50001 3.12491C7.49927 2.87493 7.54853 2.62732 7.64489 2.39666C7.74124 2.16599 7.88275 1.95693 8.06109 1.78175C8.23943 1.60658 8.451 1.46883 8.68335 1.37662C8.9157 1.2844 9.16415 1.23958 9.41407 1.24479C9.664 1.25 9.91036 1.30514 10.1387 1.40695C10.367 1.50877 10.5726 1.65521 10.7435 1.83766C10.9144 2.02012 11.0471 2.2349 11.1337 2.46938C11.2204 2.70386 11.2593 2.9533 11.2481 3.20303C11.6155 3.29749 11.9566 3.47432 12.2455 3.7201C12.5344 3.96589 12.7636 4.27421 12.9157 4.62169C13.0679 4.96917 13.1389 5.34672 13.1235 5.72573C13.1081 6.10474 13.0067 6.47528 12.8269 6.80928C13.143 7.06612 13.3916 7.3963 13.551 7.77112C13.7105 8.14593 13.7759 8.55403 13.7417 8.9599C13.7074 9.36577 13.5745 9.75713 13.3545 10.0999C13.1345 10.4427 12.8341 10.7266 12.4794 10.9268C12.5232 11.2657 12.497 11.61 12.4026 11.9384C12.3081 12.2668 12.1473 12.5723 11.9301 12.8361C11.713 13.1 11.444 13.3165 11.1399 13.4723C10.8357 13.6281 10.5029 13.7199 10.1619 13.742C9.8209 13.7641 9.47898 13.7161 9.15727 13.6009C8.83555 13.4857 8.54086 13.3058 8.29141 13.0723C8.04195 12.8387 7.84302 12.5565 7.70691 12.2431C7.57079 11.9296 7.50037 11.5916 7.50001 11.2499V3.12491Z"
                    stroke="#2399D4"
                    strokeWidth="1.25"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M9.375 8.125C8.85028 7.94041 8.39207 7.60437 8.05833 7.15938C7.72458 6.71438 7.53028 6.18042 7.5 5.625C7.46972 6.18042 7.27542 6.71438 6.94167 7.15938C6.60793 7.60437 6.14972 7.94041 5.625 8.125"
                    stroke="#2399D4"
                    strokeWidth="1.25"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <h3 className="text-sm font-bold leading-[21px] text-[#0F172A]">{t.softTitle}</h3>
            </div>
            <div className="flex flex-col gap-3.5">
              {softSkills.length === 0 ? (
                <p className={`${inter.className} text-xs text-[#64748B]`}>
                  {isEn ? "Complete onboarding to see scores." : "Terminez l’onboarding pour voir les scores."}
                </p>
              ) : (
                softSkills.map((s, idx) => {
                  const theme = skillTheme(s.label);
                  const pct = Math.max(0, Math.min(100, Math.round(s.score)));
                  const rowKey = (s.key && String(s.key).trim()) || `${s.label}-${idx}`;
                  return (
                    <div key={rowKey} className="grid grid-cols-[minmax(0,1fr)_minmax(120px,1fr)_32px] items-center gap-2 sm:grid-cols-[92px_1fr_36px]">
                      <span className={`${inter.className} truncate text-[10px] font-medium leading-[15px] text-[#1E293B]`}>
                        {s.label}
                      </span>
                      <div className="h-1 min-w-0 rounded-full bg-[#F1F5F9]">
                        <div className="h-1 rounded-full" style={{ width: `${pct}%`, backgroundColor: theme.bar }} />
                      </div>
                      <span className={`${inter.className} text-right text-xs font-semibold leading-[18px] text-[#1E293B]`}>
                        {pct}%
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </section>

          <section className={`${cardClass} flex flex-col gap-3.5`}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#E0F2FE]">
                  <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden>
                    <rect x="1.875" y="1.875" width="4.5" height="4.5" rx="0.75" stroke="#0891B2" strokeWidth="1.25" />
                    <rect x="8.625" y="1.875" width="4.5" height="4.5" rx="0.75" stroke="#0891B2" strokeWidth="1.25" />
                    <rect x="1.875" y="8.625" width="4.5" height="4.5" rx="0.75" stroke="#0891B2" strokeWidth="1.25" />
                    <rect x="8.625" y="8.625" width="4.5" height="4.5" rx="0.75" stroke="#0891B2" strokeWidth="1.25" />
                  </svg>
                </span>
                <h3 className="text-sm font-bold leading-[21px] text-[#0F172A]">{t.techTitle}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSkillInputOpen(true)}
                className="inline-flex size-7 items-center justify-center rounded-lg border border-[#CBD5E1] text-[#64748B]"
                aria-label={t.add}
              >
                <svg width="11" height="11" viewBox="0 0 11 11" fill="none" aria-hidden>
                  <path
                    d="M9.24655 2.66393C9.48887 2.42166 9.62504 2.09306 9.62508 1.7504C9.62512 1.40774 9.48904 1.07911 9.24678 0.836781C9.00451 0.594456 8.67591 0.458295 8.33325 0.458252C7.9906 0.458209 7.66196 0.594287 7.41963 0.836552L1.30272 6.95484C1.1963 7.06095 1.1176 7.19159 1.07355 7.33526L0.468091 9.32993C0.456246 9.36957 0.455351 9.41167 0.465502 9.45178C0.475653 9.49188 0.496471 9.52849 0.525748 9.55772C0.555024 9.58695 0.591667 9.60771 0.631789 9.61779C0.67191 9.62788 0.714014 9.62692 0.753633 9.61501L2.74876 9.01001C2.89229 8.96636 3.02292 8.88814 3.12917 8.78222L9.24655 2.66393Z"
                    stroke="#64748B"
                    strokeWidth="0.916667"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
            {technicalMerged.length === 0 ? (
              <p className={`${inter.className} text-xs leading-[18px] text-[#64748B]`}>{t.noTech}</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {technicalMerged.map((skill, idx) => (
                  <span
                    key={`tech-${idx}-${skill}`}
                    className={`${inter.className} rounded-full bg-[#E5F3FF] px-2.5 py-1 text-xs font-medium text-[#14415E]`}
                  >
                    {skill}
                  </span>
                ))}
              </div>
            )}
            <button type="button" onClick={() => setSkillInputOpen(true)} className={`${inter.className} ${addPillClass} w-fit`}>
              <svg width="9" height="9" viewBox="0 0 9 9" fill="none" aria-hidden>
                <path d="M1.875 4.5H7.125" stroke="currentColor" strokeWidth="0.75" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M4.5 1.875V7.125" stroke="currentColor" strokeWidth="0.75" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {t.add}
            </button>
          </section>

          <section className={`${cardClass} flex flex-col gap-3.5`}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex size-8 items-center justify-center rounded-lg bg-[#ECFDF5]">
                  <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden>
                    <path
                      d="M7.5 13.75C10.9518 13.75 13.75 10.9518 13.75 7.5C13.75 4.04822 10.9518 1.25 7.5 1.25C4.04822 1.25 1.25 4.04822 1.25 7.5C1.25 10.9518 4.04822 13.75 7.5 13.75Z"
                      stroke="#047857"
                      strokeWidth="1.25"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M7.5 1.25C5.89515 2.9351 5 5.17296 5 7.5C5 9.82704 5.89515 12.0649 7.5 13.75C9.10485 12.0649 10 9.82704 10 7.5C10 5.17296 9.10485 2.9351 7.5 1.25Z"
                      stroke="#047857"
                      strokeWidth="1.25"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path d="M1.25 7.5H13.75" stroke="#047857" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <h3 className="text-sm font-bold leading-[21px] text-[#0F172A]">{t.langTitle}</h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDraftLang({ name: "", level: "", percent: 70 });
                  setLangOpen(true);
                }}
                className="inline-flex size-7 items-center justify-center rounded-lg border border-[#CBD5E1] text-[#64748B]"
                aria-label={t.edit}
              >
                <svg width="11" height="11" viewBox="0 0 11 11" fill="none" aria-hidden>
                  <path
                    d="M9.24655 2.66393C9.48887 2.42166 9.62504 2.09306 9.62508 1.7504C9.62512 1.40774 9.48904 1.07911 9.24678 0.836781C9.00451 0.594456 8.67591 0.458295 8.33325 0.458252C7.9906 0.458209 7.66196 0.594287 7.41963 0.836552L1.30272 6.95484C1.1963 7.06095 1.1176 7.19159 1.07355 7.33526L0.468091 9.32993C0.456246 9.36957 0.455351 9.41167 0.465502 9.45178C0.475653 9.49188 0.496471 9.52849 0.525748 9.55772C0.555024 9.58695 0.591667 9.60771 0.631789 9.61779C0.67191 9.62788 0.714014 9.62692 0.753633 9.61501L2.74876 9.01001C2.89229 8.96636 3.02292 8.88814 3.12917 8.78222L9.24655 2.66393Z"
                    stroke="#64748B"
                    strokeWidth="0.916667"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
            {languagesMerged.length === 0 ? (
              <>
                <p className={`${inter.className} text-xs leading-[18px] text-[#64748B]`}>{t.noLang}</p>
                <button
                  type="button"
                  onClick={() => {
                    setDraftLang({ name: "", level: "", percent: 70 });
                    setLangOpen(true);
                  }}
                  className={`${inter.className} ${addPillClass} w-fit`}
                >
                  <svg width="9" height="9" viewBox="0 0 9 9" fill="none" aria-hidden>
                    <path d="M1.875 4.5H7.125" stroke="currentColor" strokeWidth="0.75" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M4.5 1.875V7.125" stroke="currentColor" strokeWidth="0.75" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {t.add}
                </button>
              </>
            ) : (
              <ul className="space-y-2">
                {languagesMerged.map((lang, idx) => (
                  <li key={`${lang.name}-${lang.level}-${lang.percent}-${idx}`} className={`${inter.className} text-xs`}>
                    <div className="flex justify-between gap-2">
                      <span className="font-medium text-[#1E293B]">{lang.name}</span>
                      <span className="text-[#64748B]">{lang.level}</span>
                    </div>
                    <div className="mt-1 h-1 rounded-full bg-[#F1F5F9]">
                      <div
                        className="h-1 rounded-full bg-[#7C3AED]"
                        style={{ width: `${Math.min(100, lang.percent)}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className={`${cardClass} flex flex-col gap-3.5`}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex size-8 items-center justify-center rounded-lg bg-[#FCE7F3]">
                  <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden>
                    <path
                      d="M11.875 8.75C12.8063 7.8375 13.75 6.74375 13.75 5.3125C13.75 4.40082 13.3878 3.52648 12.7432 2.88182C12.0985 2.23716 11.2242 1.875 10.3125 1.875C9.2125 1.875 8.4375 2.1875 7.5 3.125C6.5625 2.1875 5.7875 1.875 4.6875 1.875C3.77582 1.875 2.90148 2.23716 2.25682 2.88182C1.61216 3.52648 1.25 4.40082 1.25 5.3125C1.25 6.75 2.1875 7.84375 3.125 8.75L7.5 13.125L11.875 8.75Z"
                      stroke="#EC4899"
                      strokeWidth="1.25"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <h3 className="text-sm font-bold leading-[21px] text-[#0F172A]">{t.interestTitle}</h3>
              </div>
              <button
                type="button"
                onClick={() => setInterestOpen(true)}
                className="inline-flex size-7 items-center justify-center rounded-lg border border-[#CBD5E1] text-[#64748B]"
                aria-label={t.edit}
              >
                <svg width="11" height="11" viewBox="0 0 11 11" fill="none" aria-hidden>
                  <path
                    d="M9.24655 2.66393C9.48887 2.42166 9.62504 2.09306 9.62508 1.7504C9.62512 1.40774 9.48904 1.07911 9.24678 0.836781C9.00451 0.594456 8.67591 0.458295 8.33325 0.458252C7.9906 0.458209 7.66196 0.594287 7.41963 0.836552L1.30272 6.95484C1.1963 7.06095 1.1176 7.19159 1.07355 7.33526L0.468091 9.32993C0.456246 9.36957 0.455351 9.41167 0.465502 9.45178C0.475653 9.49188 0.496471 9.52849 0.525748 9.55772C0.555024 9.58695 0.591667 9.60771 0.631789 9.61779C0.67191 9.62788 0.714014 9.62692 0.753633 9.61501L2.74876 9.01001C2.89229 8.96636 3.02292 8.88814 3.12917 8.78222L9.24655 2.66393Z"
                    stroke="#64748B"
                    strokeWidth="0.916667"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
            {extended.interests.length === 0 ? (
              <>
                <p className={`${inter.className} text-xs leading-[18px] text-[#64748B]`}>{t.noInterest}</p>
                <button
                  type="button"
                  onClick={() => setInterestOpen(true)}
                  className={`${inter.className} ${addPillClass} w-fit`}
                >
                  <svg width="9" height="9" viewBox="0 0 9 9" fill="none" aria-hidden>
                    <path d="M1.875 4.5H7.125" stroke="currentColor" strokeWidth="0.75" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M4.5 1.875V7.125" stroke="currentColor" strokeWidth="0.75" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {t.add}
                </button>
              </>
            ) : (
              <div className="flex flex-wrap gap-2">
                {extended.interests.map((it, i) => (
                  <span
                    key={`interest-${i}-${it}`}
                    className={`${inter.className} rounded-full px-2.5 py-1 text-xs font-medium ${interestPillClass[i % interestPillClass.length]}`}
                  >
                    {it}
                  </span>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <section className={cardMainClass}>
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex size-8 items-center justify-center rounded-lg bg-[#FFF7ED]">
                  <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden>
                    <path
                      d="M7.5 4.375V13.125"
                      stroke="#F99207"
                      strokeWidth="1.25"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M1.875 11.25C1.70924 11.25 1.55027 11.1842 1.43306 11.0669C1.31585 10.9497 1.25 10.7908 1.25 10.625V2.5C1.25 2.33424 1.31585 2.17527 1.43306 2.05806C1.55027 1.94085 1.70924 1.875 1.875 1.875H5C5.66304 1.875 6.29893 2.13839 6.76777 2.60723C7.23661 3.07607 7.5 3.71196 7.5 4.375C7.5 3.71196 7.76339 3.07607 8.23223 2.60723C8.70107 2.13839 9.33696 1.875 10 1.875H13.125C13.2908 1.875 13.4497 1.94085 13.5669 2.05806C13.6842 2.17527 13.75 2.33424 13.75 2.5V10.625C13.75 10.7908 13.6842 10.9497 13.5669 11.0669C13.4497 11.1842 13.2908 11.25 13.125 11.25H9.375C8.87772 11.25 8.40081 11.4475 8.04917 11.7992C7.69754 12.1508 7.5 12.6277 7.5 13.125C7.5 12.6277 7.30246 12.1508 6.95083 11.7992C6.59919 11.4475 6.12228 11.25 5.625 11.25H1.875Z"
                      stroke="#F99207"
                      strokeWidth="1.25"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <h3 className="text-sm font-bold leading-[21px] text-[#0F172A]">{t.aboutTitle}</h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDraftAbout(extended.professionalSummary);
                  setAboutOpen(true);
                }}
                className="inline-flex size-7 items-center justify-center rounded-lg border border-[#CBD5E1] text-[#64748B]"
                aria-label={t.edit}
              >
                <svg width="11" height="11" viewBox="0 0 11 11" fill="none" aria-hidden>
                  <path
                    d="M9.24655 2.66393C9.48887 2.42166 9.62504 2.09306 9.62508 1.7504C9.62512 1.40774 9.48904 1.07911 9.24678 0.836781C9.00451 0.594456 8.67591 0.458295 8.33325 0.458252C7.9906 0.458209 7.66196 0.594287 7.41963 0.836552L1.30272 6.95484C1.1963 7.06095 1.1176 7.19159 1.07355 7.33526L0.468091 9.32993C0.456246 9.36957 0.455351 9.41167 0.465502 9.45178C0.475653 9.49188 0.496471 9.52849 0.525748 9.55772C0.555024 9.58695 0.591667 9.60771 0.631789 9.61779C0.67191 9.62788 0.714014 9.62692 0.753633 9.61501L2.74876 9.01001C2.89229 8.96636 3.02292 8.88814 3.12917 8.78222L9.24655 2.66393Z"
                    stroke="#64748B"
                    strokeWidth="0.916667"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
            {extended.professionalSummary.trim() ? (
              <p className={`${inter.className} text-sm leading-[21px] text-[#334155]`}>{extended.professionalSummary}</p>
            ) : (
              <div className="w-full">
                <button
                  type="button"
                  onClick={() => {
                    setDraftAbout("");
                    setAboutOpen(true);
                  }}
                  className={addSectionEmptyButtonClass}
                >
                  <AddSectionPlusIcon />
                  <span>{t.addSummary}</span>
                </button>
              </div>
            )}
          </section>

          <section className={cardMainClass}>
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex size-8 items-center justify-center rounded-lg bg-[#E5F3FF]">
                  <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden>
                    <path
                      d="M10 12.5V2.5C10 2.16848 9.8683 1.85054 9.63388 1.61612C9.39946 1.3817 9.08152 1.25 8.75 1.25H6.25C5.91848 1.25 5.60054 1.3817 5.36612 1.61612C5.1317 1.85054 5 2.16848 5 2.5V12.5"
                      stroke="#14415E"
                      strokeWidth="1.25"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M12.5 3.75H2.5C1.80964 3.75 1.25 4.30964 1.25 5V11.25C1.25 11.9404 1.80964 12.5 2.5 12.5H12.5C13.1904 12.5 13.75 11.9404 13.75 11.25V5C13.75 4.30964 13.1904 3.75 12.5 3.75Z"
                      stroke="#14415E"
                      strokeWidth="1.25"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <h3 className="text-sm font-bold leading-[21px] text-[#0F172A]">{t.expTitle}</h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDraftExp({
                    id: `exp-${Date.now()}`,
                    title: "",
                    company: "",
                    location: "",
                    startYear: "",
                    endYear: "",
                    current: false,
                    description: "",
                    skills: [],
                  });
                  setExpOpen(true);
                }}
                className={`${inter.className} ${addPillClass}`}
              >
                <svg width="9" height="9" viewBox="0 0 9 9" fill="none" aria-hidden>
                  <path d="M1.875 4.5H7.125" stroke="currentColor" strokeWidth="0.75" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M4.5 1.875V7.125" stroke="currentColor" strokeWidth="0.75" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {t.add}
              </button>
            </div>
            {experiencesMerged.length === 0 ? (
              <div className="w-full">
                <button
                  type="button"
                  onClick={() => {
                    setDraftExp({
                      id: `exp-${Date.now()}`,
                      title: "",
                      company: "",
                      location: "",
                      startYear: "",
                      endYear: "",
                      current: false,
                      description: "",
                      skills: [],
                    });
                    setExpOpen(true);
                  }}
                  className={addSectionEmptyButtonClass}
                >
                  <AddSectionPlusIcon />
                  <span>{t.addExp}</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {experiencesMerged.map((ex, exIdx) => {
                  const durationLabel = formatExperienceDurationYears(ex, isEn);
                  const expKey = ex.id?.trim() ? `${ex.id}-${exIdx}` : `exp-${exIdx}`;
                  return (
                    <article
                      key={expKey}
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        setDraftExp(ex);
                        setExpOpen(true);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setDraftExp(ex);
                          setExpOpen(true);
                        }
                      }}
                      className={`${urbanist.className} ${profileEntryCardClass} cursor-pointer outline-none transition hover:bg-[#F1F5F9] focus-visible:ring-2 focus-visible:ring-[#14415E]/25`}
                    >
                      <div className="flex flex-col gap-1">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="min-w-0 flex-1 text-sm font-bold leading-tight text-[#0F172A]">
                            {ex.title || "—"}
                          </h4>
                          <div className="flex shrink-0 flex-col items-end gap-0.5">
                            <span className="rounded-full bg-[#E5F3FF] px-2 py-0 text-[10px] font-semibold leading-[15px] text-[#14415F]">
                              {formatExperienceDateRange(ex, isEn)}
                            </span>
                            {durationLabel ? (
                              <span className="text-[10px] font-normal leading-[15px] text-[#64748B]">
                                {durationLabel}
                              </span>
                            ) : null}
                          </div>
                        </div>
                        {(ex.company.trim() || ex.location.trim()) && (
                          <div className="flex flex-wrap items-center gap-1.5">
                            {ex.company.trim() ? (
                              <span className="text-xs font-semibold leading-[18px] text-[#14415F]">{ex.company}</span>
                            ) : null}
                            {ex.company.trim() && ex.location.trim() ? (
                              <span className="size-[3px] shrink-0 rounded-full bg-[#64748B]/40" aria-hidden />
                            ) : null}
                            {ex.location.trim() ? (
                              <>
                                <LocationPinMicro />
                                <span className="text-xs font-normal leading-[18px] text-[#64748B]">{ex.location}</span>
                              </>
                            ) : null}
                          </div>
                        )}
                      </div>
                      {ex.description.trim() ? (
                        <p className="text-xs font-medium leading-snug text-[#71717A]">{ex.description}</p>
                      ) : null}
                      {ex.skills.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {ex.skills.map((sk, skIdx) => (
                            <span
                              key={`${expKey}-skill-${skIdx}`}
                              className="rounded-full border border-[#CBD5E1] bg-[#F1F5F9] px-[9px] pb-px pt-[3px] text-[10px] font-medium leading-[15px] text-[#18181B]"
                            >
                              {sk}
                            </span>
                          ))}
                        </div>
                      ) : null}
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          <section className={cardMainClass}>
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex size-8 items-center justify-center rounded-lg bg-[#F3E8FF]">
                  <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden>
                    <path
                      d="M13.3877 6.82623C13.4996 6.77687 13.5946 6.69577 13.6608 6.59298C13.7271 6.49019 13.7617 6.37022 13.7604 6.24794C13.7592 6.12566 13.7221 6.00643 13.6537 5.90503C13.5854 5.80363 13.4887 5.72451 13.3759 5.67748L8.01899 3.23748C7.85614 3.1632 7.67923 3.12476 7.50024 3.12476C7.32125 3.12476 7.14434 3.1632 6.98149 3.23748L1.62524 5.67498C1.51397 5.72371 1.41931 5.80381 1.35284 5.90549C1.28638 6.00716 1.25098 6.12601 1.25098 6.24748C1.25098 6.36895 1.28638 6.48779 1.35284 6.58947C1.41931 6.69114 1.51397 6.77125 1.62524 6.81998L6.98149 9.26248C7.14434 9.33676 7.32125 9.3752 7.50024 9.3752C7.67923 9.3752 7.85614 9.33676 8.01899 9.26248L13.3877 6.82623Z"
                      stroke="#7C3AED"
                      strokeWidth="1.25"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M13.75 6.25V10"
                      stroke="#7C3AED"
                      strokeWidth="1.25"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M3.75 7.8125V10C3.75 10.4973 4.14509 10.9742 4.84835 11.3258C5.55161 11.6775 6.50544 11.875 7.5 11.875C8.49456 11.875 9.44839 11.6775 10.1517 11.3258C10.8549 10.9742 11.25 10.4973 11.25 10V7.8125"
                      stroke="#7C3AED"
                      strokeWidth="1.25"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <h3 className="text-sm font-bold leading-[21px] text-[#0F172A]">{t.eduTitle}</h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDraftEdu({
                    id: `edu-${Date.now()}`,
                    degree: "",
                    school: "",
                    location: "",
                    startYear: "",
                    endYear: "",
                    description: "",
                  });
                  setEduOpen(true);
                }}
                className={`${inter.className} ${addPillClass}`}
              >
                <svg width="9" height="9" viewBox="0 0 9 9" fill="none" aria-hidden>
                  <path d="M1.875 4.5H7.125" stroke="currentColor" strokeWidth="0.75" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M4.5 1.875V7.125" stroke="currentColor" strokeWidth="0.75" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {t.add}
              </button>
            </div>
            {extended.education.length === 0 ? (
              <div className="w-full">
                <button
                  type="button"
                  onClick={() => {
                    setDraftEdu({
                      id: `edu-${Date.now()}`,
                      degree: "",
                      school: "",
                      location: "",
                      startYear: "",
                      endYear: "",
                      description: "",
                    });
                    setEduOpen(true);
                  }}
                  className={addSectionEmptyButtonClass}
                >
                  <AddSectionPlusIcon />
                  <span>{t.addEdu}</span>
                </button>
              </div>
            ) : (
              <ul className="flex flex-col gap-2">
                {extended.education.map((ed, edIdx) => (
                  <li
                    key={ed.id?.trim() ? `${ed.id}-${edIdx}` : `edu-${edIdx}`}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      setDraftEdu(ed);
                      setEduOpen(true);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setDraftEdu(ed);
                        setEduOpen(true);
                      }
                    }}
                    className={`${urbanist.className} ${profileEntryCardClass} list-none cursor-pointer outline-none transition hover:bg-[#F1F5F9] focus-visible:ring-2 focus-visible:ring-[#14415E]/25`}
                  >
                    <div className="flex flex-col gap-1">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="min-w-0 flex-1 text-sm font-bold leading-tight text-[#0F172A]">{ed.degree || "—"}</h4>
                        <span className="shrink-0 rounded-full bg-[#E5F3FF] px-2 py-0 text-[10px] font-semibold leading-[15px] text-[#14415F]">
                          {formatEducationDateBadge(ed)}
                        </span>
                      </div>
                      {(ed.school.trim() || ed.location.trim()) && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          {ed.school.trim() ? (
                            <span className="text-xs font-semibold leading-[18px] text-[#14415F]">{ed.school}</span>
                          ) : null}
                          {ed.school.trim() && ed.location.trim() ? (
                            <span className="size-[3px] shrink-0 rounded-full bg-[#64748B]/40" aria-hidden />
                          ) : null}
                          {ed.location.trim() ? (
                            <>
                              <LocationPinMicro />
                              <span className="text-xs font-normal leading-[18px] text-[#64748B]">{ed.location}</span>
                            </>
                          ) : null}
                        </div>
                      )}
                    </div>
                    {ed.description.trim() ? (
                      <p className="text-xs font-medium leading-snug text-[#71717A]">{ed.description}</p>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className={cardMainClass}>
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex size-8 items-center justify-center rounded-lg bg-[#FFF7ED]">
                  <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden>
                    <path
                      d="M6.21065 9.68741C6.15485 9.47112 6.04211 9.27373 5.88416 9.11578C5.72621 8.95782 5.52882 8.84509 5.31252 8.78929L1.47815 7.80054C1.41273 7.78197 1.35515 7.74257 1.31416 7.68831C1.27316 7.63406 1.25098 7.56791 1.25098 7.49991C1.25098 7.43191 1.27316 7.36576 1.31416 7.31151C1.35515 7.25725 1.41273 7.21785 1.47815 7.19929L5.31252 6.20991C5.52874 6.15417 5.72608 6.04152 5.88402 5.88369C6.04197 5.72585 6.15475 5.52859 6.21065 5.31241L7.1994 1.47804C7.21778 1.41236 7.25714 1.3545 7.31147 1.31328C7.36581 1.27207 7.43214 1.24976 7.50034 1.24976C7.56854 1.24976 7.63486 1.27207 7.6892 1.31328C7.74353 1.3545 7.78289 1.41236 7.80127 1.47804L8.7894 5.31241C8.8452 5.52871 8.95794 5.7261 9.11589 5.88405C9.27384 6.042 9.47123 6.15474 9.68752 6.21054L13.5219 7.19866C13.5878 7.21685 13.646 7.25617 13.6874 7.31058C13.7289 7.365 13.7513 7.43151 13.7513 7.49991C13.7513 7.56831 13.7289 7.63482 13.6874 7.68924C13.646 7.74366 13.5878 7.78297 13.5219 7.80116L9.68752 8.78929C9.47123 8.84509 9.27384 8.95782 9.11589 9.11578C8.95794 9.27373 8.8452 9.47112 8.7894 9.68741L7.80065 13.5218C7.78227 13.5875 7.74291 13.6453 7.68857 13.6865C7.63424 13.7278 7.56791 13.7501 7.49971 13.7501C7.43151 13.7501 7.36518 13.7278 7.31085 13.6865C7.25651 13.6453 7.21715 13.5875 7.19877 13.5218L6.21065 9.68741Z"
                      stroke="#F99207"
                      strokeWidth="1.25"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path d="M12.5 1.875V4.375" stroke="#F99207" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M13.75 3.125H11.25" stroke="#F99207" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <h3 className="text-sm font-bold leading-[21px] text-[#0F172A]">{t.prefTitle}</h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDraftSearch(extended.searchPreferences);
                  setSearchOpen(true);
                }}
                className="inline-flex size-7 items-center justify-center rounded-lg border border-[#CBD5E1] text-[#64748B]"
                aria-label={t.edit}
              >
                <svg width="11" height="11" viewBox="0 0 11 11" fill="none" aria-hidden>
                  <path
                    d="M9.70456 3.12218C9.94688 2.87991 10.083 2.55131 10.0831 2.20865C10.0831 1.866 9.94705 1.53736 9.70479 1.29503C9.46252 1.05271 9.13392 0.916547 8.79126 0.916504C8.4486 0.916461 8.11997 1.05254 7.87764 1.2948L1.76072 7.4131C1.65431 7.5192 1.57561 7.64984 1.53156 7.79351L0.926099 9.78818C0.914253 9.82782 0.913359 9.86992 0.92351 9.91003C0.933661 9.95013 0.954479 9.98674 0.983756 10.016C1.01303 10.0452 1.04967 10.066 1.0898 10.076C1.12992 10.0861 1.17202 10.0852 1.21164 10.0733L3.20677 9.46826C3.3503 9.42461 3.48093 9.34639 3.58718 9.24047L9.70456 3.12218Z"
                    stroke="#64748B"
                    strokeWidth="0.916667"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M6.875 2.29175L8.70833 4.12508"
                    stroke="#64748B"
                    strokeWidth="0.916667"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {prefItems.map((item, idx) => (
                <div
                  key={`pref-${idx}-${item.label}`}
                  className="flex min-h-[57px] items-center gap-2.5 rounded-xl bg-[#F8FAFC] py-2 pl-3 pr-2"
                >
                  <span
                    className="inline-flex size-[30px] shrink-0 items-center justify-center rounded-lg"
                    style={{ background: item.iconBg }}
                  >
                    {item.icon}
                  </span>
                  <div className="min-w-0">
                    <p className={`${inter.className} text-[10px] leading-[15px] text-[#64748B]`}>{item.label}</p>
                    <p className={`${inter.className} text-[12px] font-semibold leading-[18px] text-[#0F172A]`}>
                      {item.value}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {headerOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="dialog">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-[#0F172A]">{t.edit}</h3>
            <div className="mt-4 space-y-3">
              <label className="block text-xs text-[#64748B]">
                {isEn ? "Job title" : "Poste"}
                <input
                  className={`mt-1 ${dialogFieldClassName}`}
                  value={draftHeader.jobTitle}
                  onChange={(e) => setDraftHeader((d) => ({ ...d, jobTitle: e.target.value }))}
                />
              </label>
              <label className="block text-xs text-[#64748B]">
                {isEn ? "Location" : "Localisation"}
                <input
                  className={`mt-1 ${dialogFieldClassName}`}
                  value={draftHeader.location}
                  onChange={(e) => setDraftHeader((d) => ({ ...d, location: e.target.value }))}
                />
              </label>
              <label className="block text-xs text-[#64748B]">
                {isEn ? "Phone" : "Téléphone"}
                <input
                  className={`mt-1 ${dialogFieldClassName}`}
                  value={draftHeader.phone}
                  onChange={(e) => setDraftHeader((d) => ({ ...d, phone: e.target.value }))}
                />
              </label>
              <label className="block text-xs text-[#64748B]">
                {isEn ? "Portfolio URL" : "URL du portfolio"}
                <input
                  type="text"
                  inputMode="url"
                  className={`mt-1 ${dialogFieldClassName}`}
                  value={draftHeader.portfolioUrl}
                  onChange={(e) => {
                    setDraftHeader((d) => ({ ...d, portfolioUrl: e.target.value }));
                    setPortfolioUrlError(null);
                  }}
                  onBlur={() => {
                    const trimmed = draftHeader.portfolioUrl.trim();
                    if (!trimmed) {
                      setPortfolioUrlError(null);
                      return;
                    }
                    const check = validateOptionalUrl(trimmed);
                    if (!check.ok) {
                      setPortfolioUrlError(urlErrorMessage(check, isEn ? "en" : "fr"));
                    } else {
                      setDraftHeader((d) => ({ ...d, portfolioUrl: check.normalized }));
                      setPortfolioUrlError(null);
                    }
                  }}
                  placeholder={
                    isEn ? "www.example.com" : "www.exemple.com"
                  }
                />
                {portfolioUrlError ? (
                  <p className="mt-1 text-xs text-red-600" role="alert">
                    {portfolioUrlError}
                  </p>
                ) : (
                  <p className="mt-1 text-xs text-[#94A3B8]">
                    {isEn
                      ? "Example: www.example.com"
                      : "Exemple : www.exemple.com"}
                  </p>
                )}
              </label>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => setHeaderOpen(false)} className="text-sm text-[#64748B]">
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  const urlCheck = validateOptionalUrl(draftHeader.portfolioUrl);
                  if (!urlCheck.ok) {
                    setPortfolioUrlError(urlErrorMessage(urlCheck, isEn ? "en" : "fr"));
                    return;
                  }
                  void persist({
                    jobTitle: draftHeader.jobTitle,
                    location: draftHeader.location,
                    phone: draftHeader.phone,
                    portfolioUrl: urlCheck.normalized,
                  });
                  setHeaderOpen(false);
                }}
                className="rounded-full bg-[#14415E] px-4 py-2 text-sm font-medium text-white"
              >
                {t.save}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {aboutOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-[#0F172A]">{t.aboutTitle}</h3>
            <label className="mt-4 block text-xs text-[#64748B]">
              {isEn ? "Professional summary" : "Résumé professionnel"}
              <textarea
                className={`mt-1 min-h-[140px] ${dialogFieldClassName} bg-[#F8FAFC]`}
                value={draftAbout}
                onChange={(e) => setDraftAbout(e.target.value)}
                placeholder={
                  isEn
                    ? "Describe your background, values, and what sets you apart..."
                    : "Décrivez votre parcours, vos valeurs professionnelles et ce qui vous distingue..."
                }
              />
            </label>
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => setAboutOpen(false)} className="text-sm text-[#64748B]">
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  void persist({ professionalSummary: draftAbout });
                  setAboutOpen(false);
                }}
                className="rounded-full bg-[#14415E] px-4 py-2 text-sm font-medium text-white"
              >
                {t.save}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {searchOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-[#0F172A]">{t.prefTitle}</h3>
            <div className="mt-4 space-y-3">
              <label className="block text-xs text-[#64748B]">
                {isEn ? "Target role *" : "Poste / Rôle visé *"}
                <input
                  className={`mt-1 ${dialogFieldClassName}`}
                  value={draftSearch.targetRole}
                  onChange={(e) => setDraftSearch((d) => ({ ...d, targetRole: e.target.value }))}
                />
              </label>
              <label className="block text-xs text-[#64748B]">
                {isEn ? "Availability" : "Disponibilité"}
                <input
                  className={`mt-1 ${dialogFieldClassName}`}
                  value={draftSearch.availability}
                  onChange={(e) => setDraftSearch((d) => ({ ...d, availability: e.target.value }))}
                  placeholder={isEn ? "e.g. Immediate" : "Ex: Immédiate"}
                />
              </label>
              <label className="block text-xs text-[#64748B]">
                {isEn ? "Contract type" : "Type de contrat"}
                <input
                  className={`mt-1 ${dialogFieldClassName}`}
                  value={draftSearch.contractType}
                  onChange={(e) => setDraftSearch((d) => ({ ...d, contractType: e.target.value }))}
                />
              </label>
              <label className="block text-xs text-[#64748B]">
                {isEn ? "Desired location" : "Localisation souhaitée"}
                <input
                  className={`mt-1 ${dialogFieldClassName}`}
                  value={draftSearch.desiredLocation}
                  onChange={(e) => setDraftSearch((d) => ({ ...d, desiredLocation: e.target.value }))}
                  placeholder="Ex: Paris"
                />
              </label>
              <label className="block text-xs text-[#64748B]">
                {isEn ? "Target sector" : "Secteur visé"}
                <input
                  className={`mt-1 ${dialogFieldClassName}`}
                  value={draftSearch.targetSector}
                  onChange={(e) => setDraftSearch((d) => ({ ...d, targetSector: e.target.value }))}
                />
              </label>
              <label className="block text-xs text-[#64748B]">
                {isEn ? "Experience level" : "Niveau d'expérience"}
                <input
                  className={`mt-1 ${dialogFieldClassName}`}
                  value={draftSearch.experienceLevel}
                  onChange={(e) => setDraftSearch((d) => ({ ...d, experienceLevel: e.target.value }))}
                  placeholder="Ex: 2-5 ans"
                />
              </label>
              <label className="block text-xs text-[#64748B]">
                {isEn ? "Salary expectations (gross / year)" : "Prétentions salariales (brut annuel)"}
                <input
                  className={`mt-1 ${dialogFieldClassName}`}
                  value={draftSearch.salaryExpectation}
                  onChange={(e) => setDraftSearch((d) => ({ ...d, salaryExpectation: e.target.value }))}
                  placeholder="Ex: 35 - 45 k€ brut"
                />
              </label>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => setSearchOpen(false)} className="text-sm text-[#64748B]">
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  void persist({ searchPreferences: draftSearch });
                  setSearchOpen(false);
                }}
                className="rounded-full bg-[#14415E] px-4 py-2 text-sm font-medium text-white"
              >
                {t.save}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {skillInputOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-[#0F172A]">{t.techTitle}</h3>
            <p className="mt-1 text-xs text-[#64748B]">
              {isEn
                ? "Type a skill and pick a suggestion, or enter your own."
                : "Saisissez une compétence et choisissez une suggestion, ou saisissez la vôtre."}
            </p>
            <CatalogAutocomplete
              value={newSkill}
              onChange={setNewSkill}
              suggestions={technicalSkillSuggestions}
              placeholder={isEn ? "e.g. React, Figma, SQL" : "ex. : React, Figma, SQL"}
              className={`mt-3 ${dialogFieldClassName}`}
            />
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => setSkillInputOpen(false)} className="text-sm text-[#64748B]">
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  const v = newSkill.trim();
                  if (v) void persist({ technicalSkills: uniqStrings([...extended.technicalSkills, v]) });
                  setNewSkill("");
                  setSkillInputOpen(false);
                }}
                className="rounded-full bg-[#14415E] px-4 py-2 text-sm font-medium text-white"
              >
                {t.save}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {langOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-[#0F172A]">{t.langTitle}</h3>
            <div className="mt-3 space-y-2">
              <input
                className={dialogFieldClassName}
                placeholder={isEn ? "Language" : "Langue"}
                value={draftLang.name}
                onChange={(e) => setDraftLang((d) => ({ ...d, name: e.target.value }))}
              />
              <input
                className={dialogFieldClassName}
                placeholder={isEn ? "Level (e.g. C1)" : "Niveau (ex: Courant C1)"}
                value={draftLang.level}
                onChange={(e) => setDraftLang((d) => ({ ...d, level: e.target.value }))}
              />
              <input
                type="number"
                min={0}
                max={100}
                className={dialogFieldClassName}
                value={draftLang.percent}
                onChange={(e) => setDraftLang((d) => ({ ...d, percent: Number(e.target.value) }))}
              />
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => setLangOpen(false)} className="text-sm text-[#64748B]">
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!draftLang.name.trim()) return;
                  const base =
                    extended.languages.length > 0 ? extended.languages : (onboarding?.cvInsights?.languages ?? []);
                  void persist({
                    languages: [...base, { ...draftLang, name: draftLang.name.trim() }],
                  });
                  setLangOpen(false);
                }}
                className="rounded-full bg-[#14415E] px-4 py-2 text-sm font-medium text-white"
              >
                {t.save}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {interestOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-[#0F172A]">{t.interestTitle}</h3>
            <input
              className={`mt-3 ${dialogFieldClassName}`}
              value={newInterest}
              onChange={(e) => setNewInterest(e.target.value)}
              placeholder={isEn ? "Interest" : "Centre d'intérêt"}
            />
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => setInterestOpen(false)} className="text-sm text-[#64748B]">
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  const v = newInterest.trim();
                  if (v) void persist({ interests: uniqStrings([...extended.interests, v]) });
                  setNewInterest("");
                  setInterestOpen(false);
                }}
                className="rounded-full bg-[#14415E] px-4 py-2 text-sm font-medium text-white"
              >
                {t.save}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {expOpen && draftExp ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-[#0F172A]">{isEn ? "Experience" : "Expérience"}</h3>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block text-xs text-[#64748B] sm:col-span-2">
                {isEn ? "Job title" : "Intitulé du poste"}
                <input
                  className={`mt-1 ${dialogFieldClassName}`}
                  value={draftExp.title}
                  onChange={(e) => setDraftExp((d) => (d ? { ...d, title: e.target.value } : d))}
                />
              </label>
              <label className="block text-xs text-[#64748B]">
                {isEn ? "Company" : "Entreprise"}
                <input
                  className={`mt-1 ${dialogFieldClassName}`}
                  value={draftExp.company}
                  onChange={(e) => setDraftExp((d) => (d ? { ...d, company: e.target.value } : d))}
                />
              </label>
              <label className="block text-xs text-[#64748B] sm:col-span-2">
                {isEn ? "Location" : "Localisation"}
                <input
                  className={`mt-1 ${dialogFieldClassName}`}
                  value={draftExp.location}
                  onChange={(e) => setDraftExp((d) => (d ? { ...d, location: e.target.value } : d))}
                />
              </label>
              <label className="block text-xs text-[#64748B]">
                {isEn ? "Start year" : "Année de début"}
                <input
                  className={`mt-1 ${dialogFieldClassName}`}
                  value={draftExp.startYear}
                  onChange={(e) => setDraftExp((d) => (d ? { ...d, startYear: e.target.value } : d))}
                />
              </label>
              <label className="block text-xs text-[#64748B]">
                {isEn ? "End year" : "Année de fin"}
                <input
                  className={`mt-1 ${dialogFieldClassName}`}
                  disabled={draftExp.current}
                  value={draftExp.endYear}
                  onChange={(e) => setDraftExp((d) => (d ? { ...d, endYear: e.target.value } : d))}
                />
              </label>
              <label className="flex items-center gap-2 text-xs text-[#64748B] sm:col-span-2">
                <input
                  type="checkbox"
                  checked={draftExp.current}
                  onChange={(e) => setDraftExp((d) => (d ? { ...d, current: e.target.checked, endYear: e.target.checked ? "" : d.endYear } : d))}
                />
                {isEn ? "I currently work here" : "Je suis actuellement en poste ici"}
              </label>
              <label className="block text-xs text-[#64748B] sm:col-span-2">
                {isEn ? "Description" : "Description"}
                <textarea
                  className={`mt-1 min-h-[100px] ${dialogFieldClassName}`}
                  value={draftExp.description}
                  onChange={(e) => setDraftExp((d) => (d ? { ...d, description: e.target.value } : d))}
                />
              </label>
              <label className="block text-xs text-[#64748B] sm:col-span-2">
                {isEn ? "Skills (comma-separated)" : "Compétences (séparées par des virgules)"}
                <input
                  className={`mt-1 ${dialogFieldClassName}`}
                  value={draftExp.skills.join(", ")}
                  onChange={(e) =>
                    setDraftExp((d) =>
                      d
                        ? {
                            ...d,
                            skills: e.target.value
                              .split(",")
                              .map((s) => s.trim())
                              .filter(Boolean),
                          }
                        : d,
                    )
                  }
                />
              </label>
            </div>
            <div className="mt-6 flex flex-wrap justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  const list = experiencesMerged.filter((x) => x.id !== draftExp.id);
                  void persist({
                    experiences: list,
                    hideCvExperiences: list.length === 0,
                  });
                  setExpOpen(false);
                }}
                className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700"
              >
                {isEn ? "Delete" : "Supprimer"}
              </button>
              <div className="flex gap-2">
                <button type="button" onClick={() => setExpOpen(false)} className="text-sm text-[#64748B]">
                  {t.cancel}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const base = experiencesMerged.some((x) => x.id === draftExp.id)
                      ? experiencesMerged.map((x) => (x.id === draftExp.id ? draftExp : x))
                      : [...experiencesMerged, draftExp];
                    void persist({
                      experiences: base,
                      hideCvExperiences: base.length === 0,
                    });
                    setExpOpen(false);
                  }}
                  className="rounded-full bg-[#14415E] px-4 py-2 text-sm font-medium text-white"
                >
                  {t.save}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {eduOpen && draftEdu ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-[#0F172A]">{t.eduTitle}</h3>
            <div className="mt-4 space-y-3">
              <label className="block text-xs text-[#64748B]">
                {isEn ? "Degree / program" : "Diplôme / formation"}
                <CatalogAutocomplete
                  value={draftEdu.degree}
                  onChange={(v) => setDraftEdu((d) => (d ? { ...d, degree: v } : d))}
                  suggestions={educationProgramLabels}
                  placeholder={isEn ? "e.g. Master's degree" : "ex. : Master, BTS, Licence…"}
                  className={`mt-1 ${dialogFieldClassName}`}
                  hint={
                    isEn
                      ? "Suggestions from our catalog — you can also type a custom program."
                      : "Suggestions depuis notre catalogue — vous pouvez aussi saisir une formation personnalisée."
                  }
                />
              </label>
              <label className="block text-xs text-[#64748B]">
                {isEn ? "School" : "Établissement"}
                <input
                  className={`mt-1 ${dialogFieldClassName}`}
                  value={draftEdu.school}
                  onChange={(e) => setDraftEdu((d) => (d ? { ...d, school: e.target.value } : d))}
                />
              </label>
              <label className="block text-xs text-[#64748B]">
                {isEn ? "Location" : "Lieu"}
                <input
                  className={`mt-1 ${dialogFieldClassName}`}
                  value={draftEdu.location}
                  onChange={(e) => setDraftEdu((d) => (d ? { ...d, location: e.target.value } : d))}
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block text-xs text-[#64748B]">
                  {isEn ? "Start" : "Début"}
                  <input
                    className={`mt-1 ${dialogFieldClassName}`}
                    value={draftEdu.startYear}
                    onChange={(e) => setDraftEdu((d) => (d ? { ...d, startYear: e.target.value } : d))}
                  />
                </label>
                <label className="block text-xs text-[#64748B]">
                  {isEn ? "End" : "Fin"}
                  <input
                    className={`mt-1 ${dialogFieldClassName}`}
                    value={draftEdu.endYear}
                    onChange={(e) => setDraftEdu((d) => (d ? { ...d, endYear: e.target.value } : d))}
                  />
                </label>
              </div>
              <label className="block text-xs text-[#64748B]">
                {isEn ? "Details" : "Détails"}
                <textarea
                  className={`mt-1 min-h-[80px] ${dialogFieldClassName}`}
                  value={draftEdu.description}
                  onChange={(e) => setDraftEdu((d) => (d ? { ...d, description: e.target.value } : d))}
                />
              </label>
            </div>
            <div className="mt-6 flex justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  const list = extended.education.filter((x) => x.id !== draftEdu.id);
                  void persist({ education: list });
                  setEduOpen(false);
                }}
                className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700"
              >
                {isEn ? "Delete" : "Supprimer"}
              </button>
              <div className="flex gap-2">
                <button type="button" onClick={() => setEduOpen(false)} className="text-sm text-[#64748B]">
                  {t.cancel}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const exists = extended.education.some((x) => x.id === draftEdu.id);
                    const list = exists
                      ? extended.education.map((x) => (x.id === draftEdu.id ? draftEdu : x))
                      : [...extended.education, draftEdu];
                    void persist({ education: list });
                    setEduOpen(false);
                  }}
                  className="rounded-full bg-[#14415E] px-4 py-2 text-sm font-medium text-white"
                >
                  {t.save}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {saving ? <span className="sr-only" aria-live="polite">Saving</span> : null}
    </div>
  );
}
