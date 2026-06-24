"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getStudentOnboardingCopy } from "@/lib/onboarding/student-onboarding-copy";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Manrope, Onest, Urbanist } from "next/font/google";
import {
  DEFAULT_STUDENT_STATE,
  FORMATIONS,
  BILAN_QCM_QUESTIONS,
  PERSONALITY_TOTAL_PAGES,
  STEP_TO_MACRO,
  AUDIT_MACRO_STEPS,
} from "@/lib/onboarding/data";
import { resolveScenarioPackIds, AUDIT_ENVIRONMENT } from "@/lib/assessments/candidate-audit-data";
import {
  buildAuditOrientationResult,
  buildJobMatchScores,
  computeCandidateMatch,
} from "@/lib/assessments/candidate-match";
import {
  buildFamilyScores,
  buildReferentialSkillScores,
} from "@/lib/assessments/referential-scoring";
import { StudentAuditSteps, validateAuditStep } from "@/components/onboarding/student-audit-steps";
import { getSectorById, getSectorLabel } from "@/lib/catalog/sector-assessments";
import {
  buildOrientationResult,
  getSectorScenarioPack,
  getSectorsWithScenarios,
  localizeBilanQuestion,
  localizeScenario,
  scoreBilan,
} from "@/lib/assessments/scoring";
import { persistStudentState, readLocalStudentState, writeLocalStudentState } from "@/lib/onboarding/storage";
import type {
  CvInsights,
  Locale,
  MacroStepKey,
  StudentOnboardingState,
  StudentStepKey,
} from "@/lib/onboarding/types";
import { DEFAULT_CV_INSIGHTS } from "@/lib/onboarding/cv-insights-default";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { CatalogAutocomplete } from "@/components/ui/catalog-autocomplete";
import {
  ONBOARDING_CONTENT_SHELL,
  ONBOARDING_STEP_CARD,
} from "@/components/onboarding/onboarding-layout";

const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
});

const onest = Onest({
  subsets: ["latin"],
  weight: ["700"],
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["600"],
  display: "swap",
});

type Props = {
  locale: Locale;
  step: StudentStepKey;
};

const STUDENT_AUDIT_STEPS = new Set<StudentStepKey>([
  "profil",
  "secteurs",
  "environnement",
  "valeurs",
  "auto-evaluation",
  "confiance",
  "projet",
  "disponibilite",
  "resultats",
]);

const NEXT_STEP: Record<StudentStepKey, StudentStepKey | null> = {
  welcome: "profil",
  profil: "secteurs",
  secteurs: "environnement",
  environnement: "valeurs",
  valeurs: "auto-evaluation",
  "auto-evaluation": "confiance",
  confiance: "scenarios",
  scenarios: "projet",
  projet: "disponibilite",
  disponibilite: "resultats",
  resultats: "competences",
  personality: "personality-result",
  "personality-result": "scenarios",
  popskills: "projet",
  "popskills-result": "competences",
  competences: "formations",
  formations: "rdv",
  rdv: "validation",
  validation: "preparation",
  preparation: null,
};

const PREV_STEP: Record<StudentStepKey, StudentStepKey | null> = {
  welcome: null,
  profil: "welcome",
  secteurs: "profil",
  environnement: "secteurs",
  valeurs: "environnement",
  "auto-evaluation": "valeurs",
  confiance: "auto-evaluation",
  scenarios: "confiance",
  projet: "scenarios",
  disponibilite: "projet",
  resultats: "disponibilite",
  personality: "welcome",
  "personality-result": "personality",
  popskills: "confiance",
  "popskills-result": "popskills",
  competences: "resultats",
  formations: "competences",
  rdv: "formations",
  validation: "rdv",
  preparation: "validation",
};

function pathFor(step: StudentStepKey) {
  return `/onboarding/etudiant/${step}`;
}

function MacroStepIndicator({
  status,
  number,
}: {
  status: "done" | "current" | "upcoming";
  number: number;
}) {
  if (status === "done") {
    return (
      <span className="inline-flex size-6 items-center justify-center rounded-full border border-white bg-white text-[#14415F]">
        <svg width="11" height="9" viewBox="0 0 11 9" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
          <path
            d="M1 4.5L4 7.5L10 1.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    );
  }
  return (
    <span
      className={`inline-flex size-6 items-center justify-center rounded-full border ${
        status === "current"
          ? "border-white bg-white text-[#14415F]"
          : "border-white/30 bg-transparent text-white/70"
      }`}
    >
      <span
        className={`${urbanist.className} text-[10px] leading-[134%] ${status === "current" ? "font-medium" : "font-normal"}`}
      >
        {number}
      </span>
    </span>
  );
}

type RecommendedFormation = {
  id: string;
  title: string;
  description: string;
  image_url: string | null;
  score: number;
  reason: string;
};

type CompetenceDialogMode =
  | "skill-add"
  | "skill-edit"
  | "language-add"
  | "language-edit"
  | "experience-add"
  | "experience-edit";

export function StudentOnboardingFlow({ locale, step }: Props) {
  const router = useRouter();
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const [state, setState] = useState<StudentOnboardingState>(DEFAULT_STUDENT_STATE);
  const [isHydrated, setHydrated] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [showPopskillsConfirm, setShowPopskillsConfirm] = useState(false);
  const [isComputingPersonality, setComputingPersonality] = useState(false);
  const [isUploadingCv, setUploadingCv] = useState(false);
  const [cvUploadError, setCvUploadError] = useState<string | null>(null);
  const cvInputRef = useRef<HTMLInputElement | null>(null);
  const [dialogMode, setDialogMode] = useState<CompetenceDialogMode | null>(null);
  const [dialogExperienceIndex, setDialogExperienceIndex] = useState<number | null>(null);
  const [dialogSkillText, setDialogSkillText] = useState("");
  const [dialogSkillsCsv, setDialogSkillsCsv] = useState("");
  const [dialogLanguageName, setDialogLanguageName] = useState("");
  const [dialogLanguageLevel, setDialogLanguageLevel] = useState("");
  const [dialogLanguagePercent, setDialogLanguagePercent] = useState("60");
  const [dialogExpTitle, setDialogExpTitle] = useState("");
  const [dialogExpCompany, setDialogExpCompany] = useState("");
  const [dialogExpLocation, setDialogExpLocation] = useState("");
  const [dialogExpPeriod, setDialogExpPeriod] = useState("");
  const [dialogExpDuration, setDialogExpDuration] = useState("");
  const [dialogExpSummary, setDialogExpSummary] = useState("");
  const [dialogExpSkills, setDialogExpSkills] = useState("");
  const [dialogError, setDialogError] = useState<string | null>(null);
  const [recommendedFormations, setRecommendedFormations] = useState<RecommendedFormation[]>([]);
  const [catalogFormations, setCatalogFormations] = useState<RecommendedFormation[]>([]);
  const [technicalSkillSuggestions, setTechnicalSkillSuggestions] = useState<string[]>([]);
  const [isLoadingFormations, setLoadingFormations] = useState(false);
  const [rdvViewMonth, setRdvViewMonth] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  );

  const t = getStudentOnboardingCopy(locale);

  const macroSteps = useMemo(
    (): { key: MacroStepKey; label: string }[] => {
      const postAudit: MacroStepKey[] = ["competences", "formations", "rdv", "validation"];
      const keys =
        step === "competences" ||
        step === "formations" ||
        step === "rdv" ||
        step === "validation" ||
        step === "preparation"
          ? [...AUDIT_MACRO_STEPS, ...postAudit]
          : AUDIT_MACRO_STEPS;
      return keys.map((key) => ({ key, label: t.macro[key] }));
    },
    [locale, step, t],
  );

  useEffect(() => {
    const next = readLocalStudentState();
    setState(next);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    void supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return;
      const meta = user.user_metadata ?? {};
      const email = typeof user.email === "string" ? user.email : "";
      const fullName =
        typeof meta.full_name === "string" ? meta.full_name.trim() : "";
      const parts = fullName.split(/\s+/).filter(Boolean);
      setState((prev) => {
        if (prev.candidateProfile.email && prev.candidateProfile.firstName) return prev;
        return {
          ...prev,
          candidateProfile: {
            ...prev.candidateProfile,
            email: prev.candidateProfile.email || email,
            firstName: prev.candidateProfile.firstName || (parts[0] ?? ""),
            lastName:
              prev.candidateProfile.lastName || (parts.length > 1 ? parts.slice(1).join(" ") : ""),
          },
        };
      });
    });
  }, [isHydrated, supabase]);

  useEffect(() => {
    if (!isHydrated) return;
    writeLocalStudentState(state);
    void persistStudentState(state);
  }, [isHydrated, state]);

  const macroCurrent = STEP_TO_MACRO[step];
  const macroIndex = macroSteps.findIndex((item) => item.key === macroCurrent);

  const bilanQuestionBank = useMemo(
    () => BILAN_QCM_QUESTIONS.map((q) => localizeBilanQuestion(q, locale)),
    [locale],
  );

  const sectorsToTest = useMemo(() => {
    const available = new Set(getSectorsWithScenarios());
    const fromSelection = resolveScenarioPackIds(state.selectedSectors).filter((s) =>
      available.has(s),
    );
    const unique = [...new Set(fromSelection)];
    if (unique.length > 0) return unique;
    const matched = state.recommendedSectors.filter((s) => available.has(s));
    if (matched.length > 0) return matched;
    return ["finance"];
  }, [state.selectedSectors, state.recommendedSectors]);

  const popskillsThemeCount = sectorsToTest.length;
  const currentSectorId =
    state.popskillsThemeIndex > 0 ? sectorsToTest[state.popskillsThemeIndex - 1] : null;
  const currentScenarioPack = currentSectorId ? getSectorScenarioPack(currentSectorId) : null;
  const scenarioCount = currentScenarioPack?.scenarios.length ?? 0;
  const activeScenarioIndex =
    state.popskillsThemeIndex > 0 && scenarioCount > 0
      ? Math.min(Math.max(1, state.popskillsScenarioIndex), scenarioCount)
      : 0;
  const currentScenario =
    activeScenarioIndex > 0
      ? (currentScenarioPack?.scenarios[activeScenarioIndex - 1] ?? null)
      : null;
  const localizedScenario = currentScenario
    ? localizeScenario(currentScenario, locale)
    : null;

  const personalityQuestionBank = bilanQuestionBank;
  const currentBilanQuestion =
    state.personalityPage > 0
      ? personalityQuestionBank[state.personalityPage - 1] ?? null
      : null;
  const popskillsThemeLabels = sectorsToTest.map((sectorId) => {
    const pack = getSectorScenarioPack(sectorId);
    if (!pack) return sectorId;
    return locale === "en" ? pack.labelEn : pack.labelFr;
  });

  function scenarioThemeProgress(themeIndex: number): number {
    const themeNumber = themeIndex + 1;
    if (state.popskillsThemeIndex > themeNumber) return 100;
    if (state.popskillsThemeIndex < themeNumber) return 0;
    const sectorId = sectorsToTest[themeIndex];
    const pack = sectorId ? getSectorScenarioPack(sectorId) : null;
    const total = pack?.scenarios.length ?? 0;
    if (total <= 0) return 0;
    return Math.min(100, Math.round((activeScenarioIndex / total) * 100));
  }

  useEffect(() => {
    if (!isHydrated) return;
    const scenarioStep = step === "scenarios" || step === "popskills";
    if (!scenarioStep || state.popskillsThemeIndex <= 0 || scenarioCount === 0) return;
    if (state.popskillsScenarioIndex !== activeScenarioIndex) {
      updateState({ popskillsScenarioIndex: activeScenarioIndex });
    }
  }, [
    activeScenarioIndex,
    isHydrated,
    scenarioCount,
    state.popskillsScenarioIndex,
    state.popskillsThemeIndex,
    step,
  ]);

  useEffect(() => {
    const scenarioStep = step === "scenarios" || step === "popskills";
    if (!scenarioStep || state.popskillsThemeIndex <= 0) return;
    if (scenarioCount > 0 && state.popskillsScenarioIndex < 1) return;
    if (currentScenario) return;
    if (state.popskillsThemeIndex >= popskillsThemeCount) {
      setShowPopskillsConfirm(true);
      return;
    }
    updateState({ popskillsThemeIndex: state.popskillsThemeIndex + 1, popskillsScenarioIndex: 1 });
  }, [
    currentScenario,
    popskillsThemeCount,
    scenarioCount,
    state.popskillsScenarioIndex,
    state.popskillsThemeIndex,
    step,
  ]);

  useEffect(() => {
    if (!isHydrated) return;
    let cancelled = false;
    async function loadCatalogFormations() {
      try {
        const res = await fetch("/api/catalog/formations");
        if (!res.ok) return;
        const data = (await res.json()) as {
          formations?: Array<{
            id: string;
            title: string;
            description: string;
            image_url: string | null;
          }>;
        };
        if (cancelled || !data.formations) return;
        setCatalogFormations(
          data.formations.map((f) => ({
            id: f.id,
            title: f.title,
            description: f.description,
            image_url: f.image_url,
            score: 0.5,
            reason: t.fallbackReason,
          })),
        );
      } catch {
        /* keep JSON fallback */
      }
    }
    void loadCatalogFormations();
    return () => {
      cancelled = true;
    };
  }, [isHydrated, locale, t.fallbackReason]);

  useEffect(() => {
    if (!isHydrated) return;
    if (step !== "competences") return;
    let cancelled = false;
    async function loadSkillCatalog() {
      try {
        const res = await fetch("/api/catalog/technical-skills");
        if (!res.ok) return;
        const data = (await res.json()) as { skills?: string[] };
        if (!cancelled && Array.isArray(data.skills)) {
          setTechnicalSkillSuggestions(data.skills);
        }
      } catch {
        /* optional */
      }
    }
    void loadSkillCatalog();
    return () => {
      cancelled = true;
    };
  }, [isHydrated, step]);

  useEffect(() => {
    if (!isHydrated) return;
    if (step !== "formations" || state.formationsPage === 0) return;

    let cancelled = false;
    async function loadRecommendations() {
      setLoadingFormations(true);
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) return;
        const { data, error } = await supabase.functions.invoke("recommend-formations", {
          body: {
            sessionId: user.id,
            personalityType: state.personalityType,
            cvInsights: state.cvInsights,
            softSkillScores: state.softSkillScores,
          },
        });

        if (cancelled) return;
        if (error || !data || !Array.isArray((data as { recommendations?: unknown[] }).recommendations)) {
          setRecommendedFormations([]);
          return;
        }
        const recommendations = (data as { recommendations: RecommendedFormation[] }).recommendations;
        setRecommendedFormations(recommendations);
      } finally {
        if (!cancelled) setLoadingFormations(false);
      }
    }
    void loadRecommendations();
    return () => {
      cancelled = true;
    };
  }, [
    isHydrated,
    state.formationsPage,
    state.personalityType,
    state.cvInsights,
    state.softSkillScores,
    step,
    supabase,
  ]);

  const canContinue = useMemo(() => {
    const auditSteps: StudentStepKey[] = [
      "profil",
      "secteurs",
      "environnement",
      "valeurs",
      "auto-evaluation",
      "confiance",
      "projet",
      "disponibilite",
    ];
    if (auditSteps.includes(step)) {
      return validateAuditStep(step, state);
    }
    if (step === "personality") {
      if (state.personalityPage === 0) return true;
      if (!currentBilanQuestion) return false;
      return Boolean(state.personalityAnswers[currentBilanQuestion.id]);
    }
    if (step === "scenarios" || step === "popskills") {
      if (state.popskillsThemeIndex === 0) return true;
      if (!currentScenario) return false;
      return Boolean(state.popskillsAnswers[currentScenario.id]);
    }
    if (step === "formations" && state.formationsPage > 0) {
      return Boolean(state.selectedFormationId);
    }
    if (step === "competences" && state.competencesPage === 1) {
      return Boolean(state.cvFilePath) && !isUploadingCv;
    }
    if (step === "competences" && state.competencesPage >= 2) {
      return state.competencesConfirmed;
    }
    if (step === "rdv") {
      return Boolean(state.rdvDate);
    }
    return true;
  }, [
    currentBilanQuestion,
    currentScenario,
    isUploadingCv,
    state,
    step,
  ]);

  function updateState(patch: Partial<StudentOnboardingState>) {
    setState((prev) => ({ ...prev, ...patch }));
  }

  function goTo(nextStep: StudentStepKey) {
    updateState({ currentPath: pathFor(nextStep) });
    router.push(`/${locale}${pathFor(nextStep)}`);
  }

  async function handleNext() {
    if (step === "valeurs") {
      if (state.valuesPage === 0) {
        if (state.selectedValues.length !== 10) return;
        updateState({
          valuesPage: 1,
          rankedTopValues: [...state.selectedValues],
        });
        return;
      }
      const next = NEXT_STEP[step];
      if (next) goTo(next);
      return;
    }

    if (step === "environnement") {
      const lastIndex = AUDIT_ENVIRONMENT.questions.length - 1;
      if (state.environmentPage < lastIndex) {
        updateState({ environmentPage: state.environmentPage + 1 });
        return;
      }
      const next = NEXT_STEP[step];
      if (next) goTo(next);
      return;
    }

    if (step === "disponibilite") {
      const testedSectors = sectorsToTest;
      const orientation = buildAuditOrientationResult(state, testedSectors, locale);
      const baseState: StudentOnboardingState = {
        ...state,
        testedSectors,
        softSkillScores: orientation.dominantSoftSkills,
        sectorFits: orientation.sectorFits,
        recommendedJobs: orientation.recommendedJobs,
        recommendedSectors: orientation.recommendedSectors,
      };
      const referentialSkillScores = buildReferentialSkillScores(baseState);
      const familyScores = buildFamilyScores(referentialSkillScores);
      const enriched: StudentOnboardingState = {
        ...baseState,
        referentialSkillScores,
        familyScores,
      };
      const { breakdown, explanations } = computeCandidateMatch(enriched, locale);
      const withMatch: StudentOnboardingState = {
        ...enriched,
        matchBreakdown: breakdown,
        matchExplanations: explanations,
      };
      const jobMatchScores = buildJobMatchScores(withMatch, locale);
      const nextState: StudentOnboardingState = {
        ...withMatch,
        jobMatchScores,
        currentPath: pathFor("resultats"),
      };
      setState(nextState);
      writeLocalStudentState(nextState);
      await persistStudentState(nextState);

      let compatibleEnterprises = nextState.compatibleEnterprises;
      try {
        const res = await fetch(`/api/student/compatible-enterprises?locale=${locale}`);
        if (res.ok) {
          const data = (await res.json()) as {
            enterprises?: StudentOnboardingState["compatibleEnterprises"];
          };
          compatibleEnterprises = data.enterprises ?? [];
        }
      } catch {
        // keep empty list when service role is unavailable locally
      }

      const finalState: StudentOnboardingState = { ...nextState, compatibleEnterprises };
      setState(finalState);
      writeLocalStudentState(finalState);
      void persistStudentState(finalState);
      router.push(`/${locale}${pathFor("resultats")}`);
      return;
    }

    if (step === "personality") {
      if (state.personalityPage === 0) {
        updateState({
          personalityPage: 1,
          personalityAnswers: {},
          personalityType: "",
          personalitySummary: "",
        });
        return;
      }
      if (state.personalityPage < PERSONALITY_TOTAL_PAGES) {
        updateState({ personalityPage: state.personalityPage + 1 });
        return;
      }
      setComputingPersonality(true);
      try {
        const bilan = scoreBilan(state.personalityAnswers, locale);
        updateState({
          personalityType: bilan.profileType,
          personalitySummary: bilan.profileSummary,
          recommendedSectors: bilan.recommendedSectors,
          bilanSectorAffinities: bilan.sectorAffinities,
        });
      } finally {
        setComputingPersonality(false);
      }
      goTo("personality-result");
      return;
    }

    if (step === "scenarios" || step === "popskills") {
      if (state.popskillsThemeIndex === 0) {
        updateState({
          popskillsThemeIndex: 1,
          popskillsScenarioIndex: 1,
          popskillsAnswers: {},
          testedSectors: sectorsToTest,
        });
        return;
      }
      if (!currentScenario || !state.popskillsAnswers[currentScenario.id]) {
        return;
      }
      const scenarioCount = currentScenarioPack?.scenarios.length ?? 0;
      if (state.popskillsScenarioIndex < scenarioCount) {
        updateState({ popskillsScenarioIndex: state.popskillsScenarioIndex + 1 });
        return;
      }
      if (state.popskillsThemeIndex < popskillsThemeCount) {
        updateState({
          popskillsThemeIndex: state.popskillsThemeIndex + 1,
          popskillsScenarioIndex: 1,
        });
        return;
      }
      setShowPopskillsConfirm(true);
      return;
    }

    if (step === "validation") {
      updateState({
        completedAt: new Date().toISOString(),
        currentPath: pathFor("preparation"),
      });
      router.push(`/${locale}${pathFor("preparation")}`);
      return;
    }

    if (step === "preparation") {
      router.push(`/${locale}/parcours/etudiant`);
      return;
    }

    if (step === "personality-result") {
      updateState({
        popskillsThemeIndex: 0,
        popskillsAnswers: {},
        competencesPage: 0,
        cvFilePath: null,
        cvFileName: null,
        cvPublicUrl: null,
        cvInsights: null,
        competencesConfirmed: false,
        formationsPage: 0,
        rdvPage: 0,
      });
    }
    if (step === "competences" && state.competencesPage === 0) {
      updateState({ competencesPage: 1, competencesConfirmed: false });
      return;
    }
    if (step === "competences" && state.competencesPage === 1) {
      if (!state.cvInsights) return;
      updateState({ competencesPage: 2, competencesConfirmed: false });
      return;
    }
    if (step === "formations" && state.formationsPage === 0) {
      updateState({ formationsPage: 1 });
      return;
    }

    if (step === "confiance") {
      updateState({
        popskillsThemeIndex: 0,
        popskillsScenarioIndex: 0,
        popskillsAnswers: {},
      });
      goTo("scenarios");
      return;
    }

    const next = NEXT_STEP[step];
    if (next) goTo(next);
  }

  async function finalizeScenariosAndContinue() {
    const tested = state.testedSectors.length > 0 ? state.testedSectors : sectorsToTest;
    const orientation = buildAuditOrientationResult(
      { ...state, testedSectors: tested },
      tested,
      locale,
    );
    updateState({
      softSkillScores: orientation.dominantSoftSkills,
      sectorFits: orientation.sectorFits,
      recommendedJobs: orientation.recommendedJobs,
      recommendedSectors: orientation.recommendedSectors,
      testedSectors: tested,
    });
    setAiLoading(true);
    try {
      const response = await fetch("/api/onboarding/ai-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locale,
          scores: orientation.dominantSoftSkills,
          personalityType: state.careerProject.targetJob || "Pop'Skills",
        }),
      });
      if (response.ok) {
        const data = (await response.json()) as { summary?: string };
        if (data.summary) {
          updateState({ personalitySummary: data.summary });
        }
      }
    } finally {
      setAiLoading(false);
      setShowPopskillsConfirm(false);
    }
    goTo("projet");
  }

  /** @deprecated alias */
  async function finalizePopskillsAndContinue() {
    return finalizeScenariosAndContinue();
  }

  async function uploadCvFile(file: File) {
    const allowedMime = new Set([
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ]);
    const allowedExt = [".pdf", ".doc", ".docx"];
    const fileNameLower = file.name.toLowerCase();
    const hasAllowedExt = allowedExt.some((ext) => fileNameLower.endsWith(ext));

    if (!allowedMime.has(file.type) && !hasAllowedExt) {
      setCvUploadError(t.cvErrors.format);
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setCvUploadError(t.cvErrors.size);
      return;
    }

    setCvUploadError(null);
    setUploadingCv(true);
    try {
      // Server reads the session from request cookies (same source as the onboarding page).
      // The browser Supabase client can miss the session while cookies are still valid.
      const formData = new FormData();
      formData.append("file", file);
      formData.append("locale", locale);

      const headers = new Headers();
      const {
        data: { user: uploadUser },
        error: uploadUserError,
      } = await supabase.auth.getUser();
      if (uploadUserError || !uploadUser) {
        setCvUploadError(t.cvErrors.unauthenticated);
        return;
      }

      const {
        data: { session },
      } = await supabase.auth.getSession();
      let accessToken = session?.access_token;
      if (!accessToken) {
        const { data: refreshed, error: refreshErr } = await supabase.auth.refreshSession();
        if (!refreshErr) {
          accessToken = refreshed.session?.access_token;
        }
      }
      if (!accessToken) {
        setCvUploadError(t.cvErrors.sessionMissing);
        return;
      }
      headers.set("Authorization", `Bearer ${accessToken}`);

      const res = await fetch("/api/onboarding/cv-extract", {
        method: "POST",
        credentials: "include",
        headers,
        body: formData,
      });

      let payload: unknown;
      try {
        payload = await res.json();
      } catch {
        setCvUploadError(t.cvErrors.extractFailed);
        return;
      }

      const body = payload as Record<string, unknown>;
      const err =
        typeof body.error === "string" ? body.error : null;

      if (!res.ok) {
        if (err === "EDGE_FUNCTION_UNAUTHORIZED") {
          const reason =
            typeof body.reason === "string" && body.reason.trim().length > 0
              ? body.reason.trim()
              : null;
          setCvUploadError(
            reason ? `${t.cvErrors.edgeExtractAuth} (${reason})` : t.cvErrors.edgeExtractAuth,
          );
        } else if (res.status === 401) {
          setCvUploadError(t.cvErrors.unauthenticated);
        } else if (err === "File too large") {
          setCvUploadError(t.cvErrors.size);
        } else if (err === "Unsupported file type") {
          setCvUploadError(t.cvErrors.format);
        } else {
          setCvUploadError(err ?? t.cvErrors.extractFailed);
        }
        return;
      }

      const cvFilePath = typeof body.cvFilePath === "string" ? body.cvFilePath : null;
      const cvFileName = typeof body.cvFileName === "string" ? body.cvFileName : file.name;
      const cvPublicUrl =
        body.cvPublicUrl === null
          ? null
          : typeof body.cvPublicUrl === "string"
            ? body.cvPublicUrl
            : null;
      const extracted = body.extracted;

      if (!cvFilePath) {
        setCvUploadError(t.cvErrors.extractFailed);
        return;
      }

      let parsedInsights: CvInsights = DEFAULT_CV_INSIGHTS;
      if (extracted && typeof extracted === "object" && "technicalSkills" in extracted) {
        const ex = extracted as CvInsights & {
          source?: unknown;
          hint?: unknown;
          openaiStatus?: unknown;
        };
        parsedInsights = {
          technicalSkills: ex.technicalSkills,
          languages: ex.languages,
          experiences: ex.experiences,
          ...(typeof ex.source === "string" ? { source: ex.source } : {}),
          ...(typeof ex.hint === "string" ? { hint: ex.hint } : {}),
          ...(typeof ex.openaiStatus === "number" && Number.isFinite(ex.openaiStatus)
            ? { openaiStatus: ex.openaiStatus }
            : {}),
        };
      }

      updateState({
        cvFilePath,
        cvFileName,
        cvPublicUrl,
        cvInsights: parsedInsights,
      });
    } finally {
      setUploadingCv(false);
    }
  }

  function resetDialog() {
    setDialogMode(null);
    setDialogExperienceIndex(null);
    setDialogSkillText("");
    setDialogSkillsCsv("");
    setDialogLanguageName("");
    setDialogLanguageLevel("");
    setDialogLanguagePercent("60");
    setDialogExpTitle("");
    setDialogExpCompany("");
    setDialogExpLocation("");
    setDialogExpPeriod("");
    setDialogExpDuration("");
    setDialogExpSummary("");
    setDialogExpSkills("");
    setDialogError(null);
  }

  function addTechnicalSkill() {
    setDialogMode("skill-add");
    setDialogSkillText("");
    setDialogError(null);
  }

  function editTechnicalSkills() {
    const insights = state.cvInsights ?? DEFAULT_CV_INSIGHTS;
    setDialogMode("skill-edit");
    setDialogSkillsCsv(insights.technicalSkills.join("\n"));
    setDialogError(null);
  }

  function addLanguage() {
    setDialogMode("language-add");
    setDialogLanguageName("");
    setDialogLanguageLevel(t.defaultLanguageLevel);
    setDialogLanguagePercent("60");
    setDialogError(null);
  }

  function editLanguage() {
    const insights = state.cvInsights ?? DEFAULT_CV_INSIGHTS;
    const current = insights.languages[0];
    if (!current) return;
    setDialogMode("language-edit");
    setDialogLanguageName(current.name);
    setDialogLanguageLevel(current.level);
    setDialogLanguagePercent(String(current.percent));
    setDialogError(null);
  }

  function addExperience() {
    setDialogMode("experience-add");
    setDialogExpTitle("");
    setDialogExpCompany("");
    setDialogExpLocation("");
    setDialogExpPeriod("");
    setDialogExpDuration("");
    setDialogExpSummary("");
    setDialogExpSkills("");
    setDialogError(null);
  }

  function editExperience(index: number) {
    const insights = state.cvInsights ?? DEFAULT_CV_INSIGHTS;
    const current = insights.experiences[index];
    if (!current) return;
    setDialogMode("experience-edit");
    setDialogExperienceIndex(index);
    setDialogExpTitle(current.title);
    setDialogExpCompany(current.company);
    setDialogExpLocation(current.location);
    setDialogExpPeriod(current.period);
    setDialogExpDuration(current.duration);
    setDialogExpSummary(current.summary);
    setDialogExpSkills(current.skills.join(", "));
    setDialogError(null);
  }

  function submitDialog() {
    if (!dialogMode) return;
    const insights = state.cvInsights ?? DEFAULT_CV_INSIGHTS;

    if (dialogMode === "skill-add") {
      const skill = dialogSkillText.trim();
      if (!skill) return setDialogError(t.errors.skillRequired);
      if (insights.technicalSkills.some((item) => item.toLowerCase() === skill.toLowerCase())) {
        return setDialogError(t.errors.skillDuplicate);
      }
      updateState({
        cvInsights: { ...insights, technicalSkills: [...insights.technicalSkills, skill] },
      });
      return resetDialog();
    }

    if (dialogMode === "skill-edit") {
      const technicalSkills = dialogSkillsCsv
        .split(/[\n,]+/)
        .map((item) => item.trim())
        .filter(Boolean);
      if (!technicalSkills.length) return setDialogError(t.errors.skillsNonEmpty);
      updateState({ cvInsights: { ...insights, technicalSkills } });
      return resetDialog();
    }

    if (dialogMode === "language-add" || dialogMode === "language-edit") {
      const name = dialogLanguageName.trim();
      const level = dialogLanguageLevel.trim();
      const percent = Number(dialogLanguagePercent);
      if (!name) return setDialogError(t.errors.languageName);
      if (!Number.isFinite(percent)) return setDialogError(t.errors.percentInvalid);
      const language = {
        name,
        level: level || t.defaultLanguageLevel,
        percent: Math.max(0, Math.min(100, Math.round(percent))),
      };
      updateState({
        cvInsights: {
          ...insights,
          languages:
            dialogMode === "language-edit"
              ? [language, ...insights.languages.slice(1)]
              : [...insights.languages, language],
        },
      });
      return resetDialog();
    }

    if (dialogMode === "experience-add" || dialogMode === "experience-edit") {
      if (!dialogExpTitle.trim()) return setDialogError(t.errors.roleRequired);
      const experience = {
        title: dialogExpTitle.trim(),
        company: dialogExpCompany.trim() || t.defaultCompanyPlaceholder,
        location: dialogExpLocation.trim() || "Paris",
        period: dialogExpPeriod.trim() || "2023 - Present",
        duration: dialogExpDuration.trim() || "1 an",
        summary: dialogExpSummary.trim() || t.defaultExpDescription,
        skills: dialogExpSkills.split(",").map((item) => item.trim()).filter(Boolean),
      };
      const safeExperience = {
        ...experience,
        skills: experience.skills.length ? experience.skills : ["Skill"],
      };
      if (dialogMode === "experience-edit" && dialogExperienceIndex !== null) {
        const experiences = [...insights.experiences];
        experiences[dialogExperienceIndex] = safeExperience;
        updateState({ cvInsights: { ...insights, experiences } });
      } else {
        updateState({ cvInsights: { ...insights, experiences: [safeExperience, ...insights.experiences] } });
      }
      return resetDialog();
    }
  }

  function handleBack() {
    if (step === "environnement" && state.environmentPage > 0) {
      updateState({ environmentPage: state.environmentPage - 1 });
      return;
    }
    if (step === "valeurs" && state.valuesPage > 0) {
      updateState({ valuesPage: 0 });
      return;
    }
    if (step === "personality" && state.personalityPage > 1) {
      updateState({ personalityPage: state.personalityPage - 1 });
      return;
    }
    if (step === "personality" && state.personalityPage === 1) {
      updateState({ personalityPage: 0 });
      return;
    }
    if ((step === "scenarios" || step === "popskills") && state.popskillsThemeIndex > 0) {
      if (state.popskillsScenarioIndex > 1) {
        updateState({ popskillsScenarioIndex: state.popskillsScenarioIndex - 1 });
        return;
      }
      if (state.popskillsThemeIndex > 1) {
        const prevPack = getSectorScenarioPack(
          sectorsToTest[state.popskillsThemeIndex - 2] ?? "finance",
        );
        updateState({
          popskillsThemeIndex: state.popskillsThemeIndex - 1,
          popskillsScenarioIndex: prevPack?.scenarios.length ?? 1,
        });
        return;
      }
      updateState({ popskillsThemeIndex: 0, popskillsScenarioIndex: 0 });
      return;
    }
    if (step === "competences" && state.competencesPage > 0) {
      updateState({ competencesPage: state.competencesPage - 1 });
      return;
    }
    if (step === "formations" && state.formationsPage > 0) {
      updateState({ formationsPage: 0 });
      return;
    }
    const prev = PREV_STEP[step];
    if (prev) goTo(prev);
  }

  function content() {
    if (step === "welcome") {
      return (
        <div className={`${urbanist.className} flex min-h-screen items-center justify-center bg-[#0f172a]/50 p-6 backdrop-blur-[3px]`}>
          <div className="w-full max-w-[743px] max-h-[90vh] overflow-y-auto rounded-3xl bg-white p-10 shadow-[0_20px_60px_rgba(15,23,42,0.18)]">
            <div className="flex flex-col gap-6">
              <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-[#E7F4FB] text-xl">
                ✨
              </div>

              <div className="space-y-2 text-center">
                <h1 className="text-2xl font-bold leading-[134%] text-[#1E293B]">
                  {t.welcome.title}
                </h1>
                <p className="text-base font-medium leading-[150%] text-[#475569]">
                  {t.welcome.subtitle}
                </p>
              </div>

              <div className="mt-1 grid grid-cols-2 gap-4 sm:grid-cols-4">
                {t.welcome.steps.map((item) => (
                  <div key={item.index} className="flex min-w-0 flex-col items-center text-center">
                    <span className="inline-flex size-8 items-center justify-center rounded-full bg-[linear-gradient(135deg,#14415E_0%,#1A6FA3_100%)] text-white">
                      <span className={`${onest.className} text-[10px] leading-[15px]`}>
                        {item.index}
                      </span>
                    </span>
                    <p className="mt-3 text-sm font-medium leading-[143%] text-[#1E293B]">
                      {item.title}
                    </p>
                    <p className="mt-1 text-xs leading-[134%] text-[#64748B]">
                      {item.subtitle}
                    </p>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => goTo("profil")}
                  className="rounded-full border border-[#E2E8F0] px-6 py-3 text-base font-medium leading-6 text-[#334155]"
                >
                  {t.welcome.skip}
                </button>
                <button
                  type="button"
                  onClick={() => goTo("profil")}
                  className="inline-flex h-[52px] items-center gap-2 rounded-full bg-[#14415F] px-4 py-[14px] text-base font-semibold text-white"
                >
                  {t.welcome.letsGo}
                  <span aria-hidden>›</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    const auditSteps: StudentStepKey[] = [
      "profil",
      "secteurs",
      "environnement",
      "valeurs",
      "auto-evaluation",
      "confiance",
      "projet",
      "disponibilite",
      "resultats",
    ];
    if (auditSteps.includes(step)) {
      return (
        <StudentAuditSteps
          locale={locale}
          step={step}
          state={state}
          copy={{
            back: t.back,
            continue: t.continue,
            stepPill: t.stepPill,
            questionProgress: t.questionProgress,
            resultatsTitle: t.audit.resultatsTitle,
            resultatsSubtitle: t.audit.resultatsSubtitle,
            dominantSoftSkills: t.audit.dominantSoftSkills,
            compatibleSectors: t.audit.compatibleSectors,
            recommendedJobs: t.audit.recommendedJobs,
            globalScore: t.audit.globalScore,
            whyMatch: t.audit.whyMatch,
            breakdown: t.audit.breakdown,
            familyScores: t.audit.familyScores,
            compatibleEnterprises: t.audit.compatibleEnterprises,
            otherSectorLabel: t.audit.otherSectorLabel,
            otherSectorPlaceholder: t.audit.otherSectorPlaceholder,
            valuesPickError: t.audit.valuesPickError,
            valuesRankError: t.audit.valuesRankError,
            profileRequired: t.audit.profileRequired,
            sectorsRequired: t.audit.sectorsRequired,
          }}
          sectorFits={state.sectorFits}
          softSkillScores={state.softSkillScores}
          recommendedJobs={state.recommendedJobs}
          onUpdate={updateState}
        />
      );
    }

    if (step === "personality") {
      if (state.personalityPage === 0) {
        return (
          <div className={`${urbanist.className} flex h-[205px] w-full items-center gap-6 rounded-3xl bg-white p-10 shadow-[0_0_1px_rgba(15,23,42,0.15),0_1px_2px_rgba(15,23,42,0.12),0_2px_4px_rgba(15,23,42,0.1)]`}>
            <div className="flex size-20 shrink-0 items-center justify-center rounded-[20px] bg-[linear-gradient(135deg,#E5F3FF_0%,#C0E3F7_100%)]">
              <svg
                width="36"
                height="36"
                viewBox="0 0 36 36"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden
              >
                <path
                  d="M19.5833 2.91984C18.8 2.91762 17.9667 2.9165 17.0833 2.9165C9.62 2.9165 5.88667 2.9165 3.56833 5.23484C1.25 7.55317 1.25 11.2848 1.25 18.7498C1.25 26.2132 1.25 29.9465 3.56833 32.2648C5.88667 34.5832 9.61833 34.5832 17.0833 34.5832C24.5467 34.5832 28.28 34.5832 30.5983 32.2648C32.9167 29.9465 32.9167 26.2148 32.9167 18.7498C32.9167 17.8665 32.9156 17.0332 32.9133 16.2498"
                  stroke="#14415E"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <path
                  d="M28.7498 1.25L29.1798 2.41167C29.7432 3.935 30.0248 4.69667 30.5798 5.25167C31.1365 5.80833 31.8982 6.09 33.4215 6.65333L34.5832 7.08333L33.4215 7.51333C31.8982 8.07667 31.1365 8.35833 30.5815 8.91333C30.0248 9.47 29.7432 10.2317 29.1798 11.755L28.7498 12.9167L28.3198 11.755C27.7565 10.2317 27.4748 9.47 26.9198 8.915C26.3632 8.35833 25.6015 8.07667 24.0782 7.51333L22.9165 7.08333L24.0782 6.65333C25.6015 6.09 26.3632 5.80833 26.9182 5.25333C27.4748 4.69667 27.7565 3.935 28.3198 2.41167L28.7498 1.25Z"
                  stroke="#14415E"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
                <path
                  d="M9.5835 27.0832C13.4702 23.0132 20.6552 22.8215 24.5835 27.0832M21.2418 14.5832C21.2418 16.8832 19.3752 18.7498 17.0702 18.7498C16.5224 18.7507 15.9799 18.6436 15.4736 18.4346C14.9673 18.2256 14.5072 17.9188 14.1196 17.5318C13.732 17.1448 13.4244 16.6852 13.2146 16.1792C13.0048 15.6733 12.8968 15.1309 12.8968 14.5832C12.8968 12.2832 14.7635 10.4165 17.0702 10.4165C17.6178 10.4158 18.1601 10.5231 18.6662 10.7322C19.1723 10.9413 19.6322 11.2482 20.0197 11.6351C20.4071 12.0221 20.7145 12.4817 20.9242 12.9875C21.1339 13.4934 21.2418 14.0356 21.2418 14.5832Z"
                  stroke="#14415E"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <div className="flex h-[125px] w-full max-w-[612px] flex-col gap-3">
              <span className="inline-flex h-[21px] w-fit items-center rounded-[888px] bg-[#FF30B414] px-3 text-[10px] font-bold uppercase leading-[15px] tracking-[0.6px] text-[#FF30B4]">
                {t.stepPill(1, 6)}
              </span>
              <h2 className="text-2xl font-bold leading-[134%] text-[#18181B]">
                {t.personalityIntro.title}
              </h2>
              <p className="text-base leading-[150%] text-[#71717A]">
                {t.personalityIntro.body}
              </p>
            </div>
          </div>
        );
      }

      const question = currentBilanQuestion;

      return (
        <div className={ONBOARDING_STEP_CARD}>
          {question ? (
            <>
              <div className="space-y-2">
                <p className={`${urbanist.className} text-sm font-semibold text-[#157AB4]`}>
                  {t.personalityIntro.title}
                </p>
                <div className="h-1.5 w-full rounded-full bg-[#E2E8F0]">
                  <div
                    className="h-1.5 rounded-full bg-[#2399D4] transition-all"
                    style={{
                      width: `${(state.personalityPage / PERSONALITY_TOTAL_PAGES) * 100}%`,
                    }}
                  />
                </div>
                <p className={`${urbanist.className} text-xs font-medium text-[#64748B]`}>
                  {t.questionProgress(state.personalityPage, PERSONALITY_TOTAL_PAGES)}
                </p>
              </div>
              <div className="flex flex-1 flex-col gap-4">
                <p className={`${urbanist.className} text-[18px] font-semibold leading-[155%] text-[#18181B]`}>
                  {question.text}
                </p>
                <div className="flex flex-col gap-2">
                  {question.options.map((option) => {
                    const checked = state.personalityAnswers[question.id] === option.key;
                    return (
                      <label
                        key={`${question.id}-${option.key}`}
                        className={`flex min-h-[52px] w-full items-center gap-3 rounded-[8px] border px-4 py-3 transition md:w-[660px] ${checked ? "border-[#14415E]" : "border-[#CBD5E1]"}`}
                      >
                        <input
                          type="radio"
                          checked={checked}
                          onChange={() =>
                            updateState({
                              personalityAnswers: {
                                ...state.personalityAnswers,
                                [question.id]: option.key,
                              },
                            })
                          }
                          className="h-4 w-4 accent-[#14415E]"
                        />
                        <span className={`${urbanist.className} text-[15px] font-medium leading-[150%] text-[#18181B]`}>
                          <span className="mr-2 font-bold">{option.key}.</span>
                          {option.label}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </>
          ) : null}
          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={handleBack}
              className={`${urbanist.className} inline-flex h-[48px] w-[96px] items-center justify-center gap-2 rounded-full border border-[#DEDEE0] bg-white px-4 py-3 text-[15px] font-medium leading-6 text-[#18181B]`}
            >
              {t.back}
            </button>
            <button
              type="button"
              disabled={!canContinue || isComputingPersonality}
              onClick={handleNext}
              className={`${urbanist.className} inline-flex h-[48px] w-[116px] items-center justify-center gap-2 rounded-full px-4 py-3 text-[15px] font-medium leading-6 text-[#FCFCFC] ${
                canContinue && !isComputingPersonality ? "bg-[#14415F]" : "bg-[#90B2C7]"
              }`}
            >
              {state.personalityPage === PERSONALITY_TOTAL_PAGES
                ? isComputingPersonality
                  ? t.loading
                  : t.seeResult
                : t.next}
            </button>
          </div>
        </div>
      );
    }

    if (step === "personality-result") {
      const topSectors = state.recommendedSectors.slice(0, 3);
      return (
        <div className={`${urbanist.className} mx-auto flex w-full max-w-[796px] flex-col gap-6 rounded-3xl bg-white p-10 shadow-[0_0_1px_rgba(15,23,42,0.15),0_1px_2px_rgba(15,23,42,0.12),0_2px_4px_rgba(15,23,42,0.1)]`}>
          <h2 className="text-center text-2xl font-bold leading-[134%] text-[#1E293B]">
            {t.personalityResultTitle}
          </h2>
          <div className="flex w-full flex-col gap-5 rounded-3xl bg-[#F8FAFC] p-6 text-center">
            <p className="text-base font-semibold leading-[150%] text-[#18181B]">
              {t.personalityResultYourType}
            </p>
            <p className="text-[32px] font-bold leading-[110%] text-[#E600A9]">
              {state.personalityType || t.defaultPersonalityType}
            </p>
            <p className="text-base font-medium leading-[150%] text-[#52525B]">
              {state.personalitySummary || t.defaultPersonalitySummary}
            </p>
            {topSectors.length > 0 ? (
              <div className="mt-2 space-y-2">
                <p className="text-sm font-semibold text-[#18181B]">
                  {locale === "en" ? "Sectors to explore" : "Secteurs à explorer"}
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  {topSectors.map((sectorId) => {
                    const pack = getSectorScenarioPack(sectorId);
                    const catalog = getSectorById(sectorId);
                    const label = pack
                      ? locale === "en"
                        ? pack.labelEn
                        : pack.labelFr
                      : catalog
                        ? getSectorLabel(catalog, locale)
                        : sectorId;
                    return (
                      <span
                        key={sectorId}
                        className="rounded-full bg-[#D9ECFB] px-3 py-1 text-sm font-medium text-[#157AB4]"
                      >
                        {label}
                      </span>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      );
    }

    if (step === "scenarios" || step === "popskills") {
      if (state.popskillsThemeIndex === 0) {
        return (
          <div className="flex min-h-[calc(100vh-260px)] items-center justify-center">
            <div className={`${urbanist.className} mx-auto flex h-[205px] w-[796px] max-w-full items-center gap-6 rounded-3xl bg-white p-10 shadow-[0_0_1px_rgba(15,23,42,0.15),0_1px_2px_rgba(15,23,42,0.12),0_2px_4px_rgba(15,23,42,0.1)]`}>
            <div className="flex size-20 shrink-0 items-center justify-center rounded-[20px] bg-[linear-gradient(135deg,#E5F3FF_0%,#C0E3F7_100%)]">
              <svg
                width="36"
                height="36"
                viewBox="0 0 36 36"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden
              >
                <path d="M18.0002 7.50008C18.002 6.90012 17.8838 6.30587 17.6525 5.75227C17.4213 5.19868 17.0816 4.69691 16.6536 4.27649C16.2256 3.85607 15.7179 3.52548 15.1602 3.30417C14.6026 3.08286 14.0063 2.97529 13.4065 2.98779C12.8067 3.0003 12.2154 3.13262 11.6674 3.37697C11.1195 3.62133 10.626 3.97279 10.2158 4.41068C9.80571 4.84857 9.4873 5.36405 9.27931 5.9268C9.07132 6.48956 8.97797 7.08822 9.00473 7.68758C8.12304 7.91428 7.30449 8.33865 6.61108 8.92854C5.91767 9.51844 5.36759 10.2584 5.0025 11.0923C4.63741 11.9263 4.46687 12.8324 4.50382 13.742C4.54076 14.6517 4.78421 15.541 5.21573 16.3426C4.457 16.959 3.86037 17.7514 3.47774 18.651C3.09511 19.5505 2.93807 20.53 3.02028 21.5041C3.10249 22.4781 3.42146 23.4174 3.94944 24.2401C4.47743 25.0628 5.19843 25.7441 6.04973 26.2246C5.94461 27.0379 6.00734 27.8642 6.23406 28.6524C6.46079 29.4405 6.84668 30.1738 7.36791 30.807C7.88914 31.4402 8.53465 31.9598 9.26456 32.3337C9.99448 32.7076 10.7933 32.928 11.6117 32.9811C12.4301 33.0342 13.2507 32.919 14.0228 32.6425C14.7949 32.366 15.5022 31.9342 16.1009 31.3737C16.6996 30.8132 17.177 30.1359 17.5037 29.3837C17.8304 28.6314 17.9994 27.8202 18.0002 27.0001V7.50008Z" stroke="#14415E" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M18 7.50008C17.9983 6.90012 18.1165 6.30587 18.3477 5.75227C18.579 5.19868 18.9186 4.69691 19.3466 4.27649C19.7746 3.85607 20.2824 3.52548 20.84 3.30417C21.3977 3.08286 21.994 2.97529 22.5938 2.98779C23.1936 3.0003 23.7849 3.13262 24.3328 3.37697C24.8808 3.62133 25.3743 3.97279 25.7844 4.41068C26.1945 4.84857 26.513 5.36405 26.7209 5.9268C26.9289 6.48956 27.0223 7.08822 26.9955 7.68758C27.8772 7.91428 28.6958 8.33865 29.3892 8.92854C30.0826 9.51844 30.6327 10.2584 30.9978 11.0923C31.3628 11.9263 31.5334 12.8324 31.4964 13.742C31.4595 14.6517 31.216 15.541 30.7845 16.3426C31.5433 16.959 32.1399 17.7514 32.5225 18.651C32.9051 19.5505 33.0622 20.53 32.98 21.5041C32.8978 22.4781 32.5788 23.4174 32.0508 24.2401C31.5228 25.0628 30.8018 25.7441 29.9505 26.2246C30.0556 27.0379 29.9929 27.8642 29.7662 28.6524C29.5395 29.4405 29.1536 30.1738 28.6323 30.807C28.1111 31.4402 27.4656 31.9598 26.7357 32.3337C26.0058 32.7076 25.207 32.928 24.3886 32.9811C23.5702 33.0342 22.7496 32.919 21.9774 32.6425C21.2053 32.366 20.4981 31.9342 19.8994 31.3737C19.3007 30.8132 18.8233 30.1359 18.4966 29.3837C18.1699 28.6314 18.0009 27.8202 18 27.0001V7.50008Z" stroke="#14415E" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M22.5 19.5C21.2407 19.057 20.141 18.2505 19.34 17.1825C18.539 16.1145 18.0727 14.833 18 13.5C17.9273 14.833 17.461 16.1145 16.66 17.1825C15.859 18.2505 14.7593 19.057 13.5 19.5" stroke="#14415E" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M26.3984 9.75C26.7615 9.12088 26.9668 8.41323 26.9969 7.6875" stroke="#14415E" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M9.00439 7.6875C9.03406 8.4131 9.23889 9.12074 9.60139 9.75" stroke="#14415E" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M5.21533 16.344C5.48974 16.1205 5.78339 15.9217 6.09283 15.75" stroke="#14415E" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M29.9072 15.75C30.2167 15.9217 30.5103 16.1205 30.7847 16.344" stroke="#14415E" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M8.99982 27.0001C7.96606 27.0006 6.94972 26.7339 6.04932 26.2261" stroke="#14415E" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M29.9505 26.2261C29.0501 26.7339 28.0338 27.0006 27 27.0001" stroke="#14415E" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div className="flex h-[125px] w-full max-w-[612px] flex-col gap-3">
              <span className="inline-flex h-[21px] w-fit items-center rounded-[888px] bg-[#FF30B414] px-3 text-[10px] font-bold uppercase leading-[15px] tracking-[0.6px] text-[#FF30B4]">
                {t.stepPill(6, 8)}
              </span>
              <h2 className="text-2xl font-bold leading-[134%] text-[#18181B]">
                {locale === "fr" ? "Mises en situation" : "Situational scenarios"}
              </h2>
              <p className="text-base leading-[150%] text-[#71717A]">
                {locale === "fr"
                  ? "Répondez aux mises en situation correspondant aux secteurs que vous avez sélectionnés."
                  : "Answer scenarios matching the sectors you selected."}
              </p>
            </div>
            </div>
          </div>
        );
      }
      return (
        <div className={ONBOARDING_STEP_CARD}>
          {currentSectorId && currentScenarioPack ? (
            <p className={`${urbanist.className} text-sm font-semibold text-[#157AB4]`}>
              {locale === "en" ? currentScenarioPack.labelEn : currentScenarioPack.labelFr}
              {" · "}
              {locale === "en" ? "Scenario" : "Mise en situation"}{" "}
              {activeScenarioIndex}/{currentScenarioPack.scenarios.length}
            </p>
          ) : null}
          {localizedScenario ? (
            <div className="flex flex-1 flex-col gap-4">
              <p className={`${urbanist.className} text-[18px] font-semibold leading-[155%] text-[#18181B]`}>
                {localizedScenario.text}
              </p>
              <div className="flex flex-col gap-2">
                {localizedScenario.choices.map((choice) => {
                  const checked =
                    state.popskillsAnswers[localizedScenario.id] === choice.key;
                  return (
                    <label
                      key={`${localizedScenario.id}-${choice.key}`}
                      className={`flex min-h-[52px] w-full items-center gap-3 rounded-[8px] border px-4 py-3 transition md:w-[660px] ${checked ? "border-[#14415E]" : "border-[#CBD5E1]"}`}
                    >
                      <input
                        type="radio"
                        checked={checked}
                        onChange={() =>
                          updateState({
                            popskillsAnswers: {
                              ...state.popskillsAnswers,
                              [localizedScenario.id]: choice.key,
                            },
                          })
                        }
                        className="h-4 w-4 accent-[#14415E]"
                      />
                      <span className={`${urbanist.className} text-[15px] font-medium leading-[150%] text-[#18181B]`}>
                        <span className="mr-2 font-bold">{choice.key}.</span>
                        {choice.label}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          ) : (
            <p className={`${urbanist.className} text-sm text-[#64748B]`}>
              {t.noQuestionsForTheme}
            </p>
          )}
          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={handleBack}
              className={`${urbanist.className} inline-flex h-[48px] w-[96px] items-center justify-center gap-2 rounded-full border border-[#DEDEE0] bg-white px-4 py-3 text-[15px] font-medium leading-6 text-[#18181B]`}
            >
              {t.back}
            </button>
            <button
              type="button"
              disabled={!canContinue}
              onClick={handleNext}
              className={`${urbanist.className} inline-flex h-[48px] w-[116px] items-center justify-center gap-2 rounded-full px-4 py-3 text-[15px] font-medium leading-6 text-[#FCFCFC] ${
                canContinue ? "bg-[#14415F]" : "bg-[#90B2C7]"
              }`}
            >
              {t.continue}
            </button>
          </div>
        </div>
      );
    }

    if (step === "popskills-result") {
      const resultItems =
        state.softSkillScores.length > 0
          ? state.softSkillScores
          : t.defaultPopskillsResult;
      const topSectorFit = state.sectorFits[0];
      const getBandLabel = (band: string) => {
        if (band === "acquis") return t.band.acquis;
        if (band === "en_progression") return t.band.en_progression;
        return t.band.non_acquis;
      };
      const getBandClass = (band: string) => {
        if (band === "acquis") return "bg-[#DCFCE7] text-[#047857]";
        if (band === "en_progression") return "bg-[#FEF9C3] text-[#A16207]";
        return "bg-[#FEE2E2] text-[#DC2626]";
      };
      const getBarClass = (band: string) => {
        if (band === "acquis") return "bg-[#059669]";
        if (band === "en_progression") return "bg-[#F59E0B]";
        return "bg-[#EF4444]";
      };
      return (
        <div className={`${urbanist.className} mx-auto flex w-full max-w-[796px] flex-col gap-6 rounded-3xl bg-white p-10 shadow`}>
          <div className="space-y-1 text-center">
            <h2 className="text-2xl font-bold leading-[134%] text-[#18181B]">
              {locale === "en" ? "Your orientation results" : "Vos résultats d'orientation"}
            </h2>
            <p className="text-base font-medium leading-[150%] text-[#52525B]">
              {t.popskillsResultSubtitle}
            </p>
          </div>
          {topSectorFit ? (
            <div className="rounded-2xl bg-[#F0F9FF] p-5 text-center">
              <p className="text-sm font-semibold text-[#157AB4]">
                {locale === "en" ? "Best sector match" : "Meilleur secteur"}
              </p>
              <p className="mt-1 text-xl font-bold text-[#14415F]">{topSectorFit.label}</p>
              <p className="mt-1 text-sm text-[#52525B]">
                {locale === "en" ? "Fit score" : "Taux d'adéquation"} : {topSectorFit.fitPercent}%
                {topSectorFit.scenarioMax > 0
                  ? ` · ${topSectorFit.scenarioScore}/${topSectorFit.scenarioMax}`
                  : ""}
              </p>
            </div>
          ) : null}
          {state.recommendedJobs.length > 0 ? (
            <div className="space-y-2 text-center">
              <p className="text-sm font-semibold text-[#18181B]">
                {locale === "en" ? "Recommended jobs" : "Métiers recommandés"}
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {state.recommendedJobs.map((job) => (
                  <span
                    key={job}
                    className="rounded-full bg-[#EDE3FA] px-3 py-1 text-sm font-medium text-[#6E42E5]"
                  >
                    {job}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
          <div className="mx-auto flex w-full max-w-[716px] flex-col gap-3 rounded-3xl bg-[#F8FAFC] p-6">
            {resultItems.slice(0, 5).map((item) => (
              <div key={item.key} className="space-y-[6px]">
                <div className="flex items-center justify-between">
                  <span className={`${manrope.className} text-sm font-semibold leading-[21px] text-[#18181B]`}>
                    {item.label}
                  </span>
                  <span className={`rounded-full px-2 py-1 text-xs font-medium ${getBandClass(item.band)}`}>
                    {getBandLabel(item.band)}
                  </span>
                </div>
                <div className="h-[10px] w-full max-w-[668px] rounded-[16777200px] bg-[#E2E8F0]">
                  <div
                    className={`h-[10px] rounded-[16777200px] ${getBarClass(item.band)}`}
                    style={{ width: `${Math.max(0, Math.min(item.score, 100))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <p className="text-center text-base font-medium leading-[150%] text-[#52525B]">
            {state.personalitySummary || t.popskillsResultBlurb}
          </p>
          {aiLoading ? <p className="text-sm text-[#64748B]">{t.aiSummaryLoading}</p> : null}
        </div>
      );
    }

    if (step === "competences" && state.competencesPage <= 1) {
      if (state.competencesPage === 0) {
        return (
          <div className="flex min-h-[calc(100vh-300px)] items-center justify-center">
            <div className={`${urbanist.className} mx-auto flex h-[205px] w-[796px] max-w-full items-center gap-6 rounded-3xl bg-white p-10 shadow-[0_0_1px_rgba(15,23,42,0.15),0_1px_2px_rgba(15,23,42,0.12),0_2px_4px_rgba(15,23,42,0.1)]`}>
              <div className="flex size-20 shrink-0 items-center justify-center rounded-[20px] bg-[linear-gradient(135deg,#E5F3FF_0%,#C0E3F7_100%)]">
                <svg width="32" height="26" viewBox="0 0 32 26" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                  <path d="M27.5805 18V4.5C27.5805 3.70435 27.2644 2.94129 26.7018 2.37868C26.1392 1.81607 25.3761 1.5 24.5805 1.5H6.58048C5.78483 1.5 5.02176 1.81607 4.45916 2.37868C3.89655 2.94129 3.58048 3.70435 3.58048 4.5V18M27.5805 18H3.58048M27.5805 18L29.5005 21.825C29.6161 22.0545 29.6709 22.3098 29.6595 22.5665C29.6481 22.8233 29.5709 23.0727 29.4354 23.2911C29.2999 23.5094 29.1106 23.6893 28.8856 23.8134C28.6606 23.9375 28.4074 24.0018 28.1505 24H3.01048C2.75351 24.0018 2.50039 23.9375 2.27539 23.8134C2.05039 23.6893 1.86106 23.5094 1.72554 23.2911C1.59002 23.0727 1.51287 22.8233 1.50148 22.5665C1.49008 22.3098 1.54483 22.0545 1.66048 21.825L3.58048 18" stroke="#14415E" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className="flex h-[125px] w-full max-w-[612px] flex-col gap-3">
                <span className="inline-flex h-[21px] w-fit items-center rounded-[888px] bg-[#FF30B414] px-3 text-[10px] font-bold uppercase leading-[15px] tracking-[0.6px] text-[#FF30B4]">
                  {t.stepPill(3, 6)}
                </span>
                <h2 className="text-2xl font-bold leading-[134%] text-[#18181B]">
                  {t.competencesIntro.title}
                </h2>
                <p className="text-base leading-[150%] text-[#71717A]">
                  {t.competencesIntro.body}
                </p>
              </div>
            </div>
          </div>
        );
      }
      return (
        <div className={`${urbanist.className} mx-auto flex w-full max-w-[796px] flex-col gap-6 rounded-3xl bg-white p-10 shadow-[0_0_1px_rgba(15,23,42,0.15),0_1px_2px_rgba(15,23,42,0.12),0_2px_4px_rgba(15,23,42,0.1)]`}>
          <input
            ref={cvInputRef}
            type="file"
            accept=".doc,.docx,.pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/pdf"
            className="hidden"
            onChange={(event) => {
              const nextFile = event.target.files?.[0];
              if (!nextFile) return;
              void uploadCvFile(nextFile);
              event.currentTarget.value = "";
            }}
          />
          <div className="mx-auto flex w-full max-w-[716px] flex-col gap-5">
            <div className="space-y-1 text-center">
              <h2 className="text-2xl font-bold leading-[134%] text-[#18181B]">
                {t.importCvTitle}
              </h2>
              <p className="text-base font-medium leading-[150%] text-[#71717A]">
                {t.importCvSubtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => cvInputRef.current?.click()}
              onDragOver={(event) => {
                event.preventDefault();
                event.dataTransfer.dropEffect = "copy";
              }}
              onDrop={(event) => {
                event.preventDefault();
                const nextFile = event.dataTransfer.files?.[0];
                if (!nextFile) return;
                void uploadCvFile(nextFile);
              }}
              className="flex h-[129px] w-full flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-[#D5D7DA] px-12 py-5"
            >
              <span className="inline-flex size-10 items-center justify-center rounded-md border border-[#D5D7DA] bg-white">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                  <path d="M6.66675 13.3333L10.0001 10M10.0001 10L13.3334 13.3333M10.0001 10V17.5M16.6667 13.9524C17.6847 13.1117 18.3334 11.8399 18.3334 10.4167C18.3334 7.88536 16.2814 5.83333 13.7501 5.83333C13.568 5.83333 13.3976 5.73833 13.3052 5.58145C12.2185 3.73736 10.2121 2.5 7.91675 2.5C4.46497 2.5 1.66675 5.29822 1.66675 8.75C1.66675 10.4718 2.36295 12.0309 3.48921 13.1613" stroke="#414651" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </span>
              <p className="text-sm leading-[160%] text-[#18181B]">
                <span className="font-semibold text-[#6941C6]">{t.uploadClick}</span>{" "}
                <span className="font-normal text-[#475467]">{t.uploadDrag}</span>
              </p>
              <p className="text-center text-xs font-normal leading-[160%] text-[#475467]">
                {t.uploadHint}
              </p>
            </button>
            {state.cvFileName ? (
              <p className="min-h-5 text-center text-sm font-medium leading-[150%] text-[#0F766E]">
                {t.fileUploaded(state.cvFileName)}
              </p>
            ) : null}
            {cvUploadError ? (
              <p className="min-h-5 text-center text-sm font-medium leading-[150%] text-[#DC2626]">
                {cvUploadError}
              </p>
            ) : null}
            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex h-[48px] w-[96px] items-center justify-center gap-2 rounded-full border border-[#DEDEE0] bg-white px-4 py-3 text-[15px] font-medium leading-6 text-[#18181B]"
              >
                {t.back}
              </button>
              <button
                type="button"
                onClick={handleNext}
                disabled={!canContinue}
                className="inline-flex h-[48px] w-[116px] items-center justify-center gap-2 rounded-full bg-[#14415F] px-4 py-3 text-[15px] font-medium leading-6 text-[#FCFCFC] disabled:opacity-40"
              >
                {isUploadingCv ? t.uploadShort : t.continue}
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (step === "competences" && state.competencesPage >= 2) {
      const insights = state.cvInsights ?? DEFAULT_CV_INSIGHTS;
      const showSampleCvBanner = Boolean(insights.source?.startsWith("mock"));
      return (
        <div className={`${urbanist.className} ${ONBOARDING_STEP_CARD}`}>
          <h2 className="mb-6 text-center text-2xl font-bold leading-[134%] text-[#18181B]">
            {t.competencesReviewTitle}
          </h2>
          {showSampleCvBanner ? (
            <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-center text-sm leading-[150%] text-amber-950">
              <p>{t.cvInsightsSampleBanner}</p>
              {insights.source === "mock-no-openai-key" ? (
                <p className="mt-2 text-xs leading-[150%]">{t.cvInsightsKeyLocationNote}</p>
              ) : null}
              {insights.source === "mock-openai-parse-fallback" ? (
                <p className="mt-2 text-xs leading-[150%]">{t.cvInsightsOpenAiParseFallback}</p>
              ) : insights.source?.startsWith("mock-openai") ? (
                <p className="mt-2 text-xs leading-[150%]">
                  {t.cvInsightsOpenAiFailed(String(insights.openaiStatus ?? "?"))}
                </p>
              ) : null}
            </div>
          ) : null}
          <div className="mx-auto grid w-full max-w-[680px] grid-cols-[280px_384px] gap-4">
            <div className="space-y-4">
              <div className="rounded-2xl border border-[#E2E8F0] p-3">
                <div className="mb-[14px] flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex size-8 items-center justify-center rounded-[8px] bg-[#E0F2FE]">
                      <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                        <path d="M8.01879 1.36272C7.85594 1.28844 7.67903 1.25 7.50004 1.25C7.32105 1.25 7.14414 1.28844 6.98129 1.36272L1.62504 3.80022C1.51413 3.84913 1.41984 3.92922 1.35364 4.03076C1.28744 4.13229 1.2522 4.25089 1.2522 4.3721C1.2522 4.49331 1.28744 4.6119 1.35364 4.71344C1.41984 4.81497 1.51413 4.89507 1.62504 4.94397L6.98754 7.38772C7.15039 7.462 7.3273 7.50045 7.50629 7.50045C7.68528 7.50045 7.86219 7.462 8.02504 7.38772L13.3875 4.95022C13.4984 4.90132 13.5927 4.82122 13.6589 4.71969C13.7251 4.61815 13.7604 4.49956 13.7604 4.37835C13.7604 4.25714 13.7251 4.13854 13.6589 4.03701C13.5927 3.93547 13.4984 3.85538 13.3875 3.80647L8.01879 1.36272Z" stroke="#0891B2" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M1.25 7.5C1.24971 7.61954 1.2837 7.73666 1.34795 7.83747C1.4122 7.93828 1.50401 8.01854 1.6125 8.06875L6.9875 10.5125C7.1495 10.5859 7.32529 10.6238 7.50313 10.6238C7.68096 10.6238 7.85675 10.5859 8.01875 10.5125L13.3813 8.075C13.4919 8.02527 13.5857 7.94443 13.6511 7.84233C13.7166 7.74023 13.751 7.62129 13.75 7.5" stroke="#0891B2" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M1.25 10.625C1.24971 10.7445 1.2837 10.8617 1.34795 10.9625C1.4122 11.0633 1.50401 11.1435 1.6125 11.1937L6.9875 13.6375C7.1495 13.7109 7.32529 13.7488 7.50313 13.7488C7.68096 13.7488 7.85675 13.7109 8.01875 13.6375L13.3813 11.2C13.4919 11.1503 13.5857 11.0694 13.6511 10.9673C13.7166 10.8652 13.751 10.7463 13.75 10.625" stroke="#0891B2" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </span>
                    <p className="text-sm font-bold leading-[21px] text-[#18181B]">{t.sectionTechnical}</p>
                  </div>
                  <button type="button" onClick={editTechnicalSkills} className="inline-flex size-7 items-center justify-center rounded-[8px] border border-[#CBD5E1]">
                    <svg width="11" height="11" viewBox="0 0 11 11" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                      <path d="M9.7048 3.12218C9.94713 2.87991 10.0833 2.55131 10.0833 2.20865C10.0834 1.866 9.94729 1.53736 9.70503 1.29503C9.46277 1.05271 9.13416 0.916547 8.79151 0.916504C8.44885 0.916461 8.12021 1.05254 7.87788 1.2948L1.76097 7.4131C1.65455 7.5192 1.57585 7.64984 1.5318 7.79351L0.926343 9.78818C0.914498 9.82782 0.913603 9.86992 0.923754 9.91003C0.933905 9.95013 0.954723 9.98674 0.984 10.016C1.01328 10.0452 1.04992 10.066 1.09004 10.076C1.13016 10.0861 1.17227 10.0852 1.21188 10.0733L3.20701 9.46826C3.35055 9.42461 3.48117 9.34639 3.58743 9.24047L9.7048 3.12218Z" stroke="#64748B" strokeWidth="0.916667" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M6.875 2.2915L8.70833 4.12484" stroke="#64748B" strokeWidth="0.916667" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {insights.technicalSkills.map((skill) => (
                    <span key={skill} className="rounded-[888px] border border-[#CBD5E1] bg-[#F1F5F9] px-2 py-1 text-[10px] font-medium leading-[15px] text-[#334155]">
                      {skill}
                    </span>
                  ))}
                  <button
                    type="button"
                    onClick={addTechnicalSkill}
                    className="rounded-[888px] border border-[#CBD5E1] bg-white px-2 py-1 text-[10px] font-normal leading-[15px] text-[#64748B]"
                  >
                    {t.add}
                  </button>
                </div>
              </div>
              <div className="rounded-2xl border border-[#E2E8F0] p-3">
                <div className="mb-[14px] flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex size-8 items-center justify-center rounded-[8px] bg-[#ECFDF5]">
                      <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                        <path d="M7.5 13.75C10.9518 13.75 13.75 10.9518 13.75 7.5C13.75 4.04822 10.9518 1.25 7.5 1.25C4.04822 1.25 1.25 4.04822 1.25 7.5C1.25 10.9518 4.04822 13.75 7.5 13.75Z" stroke="#047857" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M7.5 1.25C5.89515 2.9351 5 5.17296 5 7.5C5 9.82704 5.89515 12.0649 7.5 13.75C9.10485 12.0649 10 9.82704 10 7.5C10 5.17296 9.10485 2.9351 7.5 1.25Z" stroke="#047857" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M1.25 7.5H13.75" stroke="#047857" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </span>
                    <p className="text-sm font-bold leading-[21px] text-[#18181B]">{t.sectionLanguages}</p>
                  </div>
                  <button type="button" onClick={editLanguage} className="inline-flex size-7 items-center justify-center rounded-[8px] border border-[#CBD5E1]">
                    <svg width="11" height="11" viewBox="0 0 11 11" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                      <path d="M9.24643 2.66417C9.48875 2.42191 9.62491 2.0933 9.62496 1.75065C9.625 1.40799 9.48892 1.07935 9.24666 0.837025C9.00439 0.5947 8.67579 0.458539 8.33313 0.458496C7.99047 0.458453 7.66184 0.594532 7.41951 0.836796L1.30259 6.95509C1.19618 7.06119 1.11748 7.19183 1.07343 7.3355L0.467969 9.33017C0.456123 9.36981 0.455229 9.41191 0.46538 9.45202C0.475531 9.49212 0.496349 9.52873 0.525626 9.55796C0.554902 9.58719 0.591545 9.60795 0.631667 9.61804C0.671788 9.62813 0.713892 9.62716 0.753511 9.61525L2.74864 9.01025C2.89217 8.9666 3.0228 8.88838 3.12905 8.78246L9.24643 2.66417Z" stroke="#64748B" strokeWidth="0.916667" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </button>
                </div>
                <div className="space-y-3">
                  {insights.languages.map((language) => (
                    <div key={language.name} className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold leading-[18px] text-[#18181B]">{language.name}</span>
                        <span className="text-[10px] font-normal leading-[15px] text-[#64748B]">{language.level}</span>
                      </div>
                      <div className="h-1 w-full rounded-[16777200px] bg-[#E2E8F0]">
                        <div
                          className={`h-1 rounded-[16777200px] ${
                            language.name === "Anglais"
                              ? "bg-[#7C3AED]"
                              : language.name === "Espagnol"
                                ? "bg-[#047857]"
                                : "bg-[#0EA5E9]"
                          }`}
                          style={{ width: `${Math.min(100, language.percent)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-3">
                  <button
                    type="button"
                    onClick={addLanguage}
                    className="rounded-[888px] border border-[#CBD5E1] bg-white px-2 py-1 text-[10px] font-normal leading-[15px] text-[#64748B]"
                  >
                    {t.add}
                  </button>
                </div>
              </div>
            </div>
            <div className="rounded-2xl border border-[#E2E8F0] p-3">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="inline-flex size-8 items-center justify-center rounded-[8px] bg-[#E5F3FF]">
                    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                      <path d="M10 12.5V2.5C10 2.16848 9.8683 1.85054 9.63388 1.61612C9.39946 1.3817 9.08152 1.25 8.75 1.25H6.25C5.91848 1.25 5.60054 1.3817 5.36612 1.61612C5.1317 1.85054 5 2.16848 5 2.5V12.5" stroke="#14415E" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M12.5 3.75H2.5C1.80964 3.75 1.25 4.30964 1.25 5V11.25C1.25 11.9404 1.80964 12.5 2.5 12.5H12.5C13.1904 12.5 13.75 11.9404 13.75 11.25V5C13.75 4.30964 13.1904 3.75 12.5 3.75Z" stroke="#14415E" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </span>
                  <p className="text-sm font-bold leading-[21px] text-[#18181B]">{t.sectionExperience}</p>
                </div>
                <button
                  type="button"
                  onClick={addExperience}
                  className="rounded-[888px] border border-[#CBD5E1] px-[10px] text-[10px] font-normal leading-7 text-[#64748B]"
                >
                  {t.add}
                </button>
              </div>
              <div className="space-y-3">
                {insights.experiences.map((experience, index) => (
                  <div key={`${experience.title}-${experience.company}`} className="rounded-2xl bg-[#F8FAFC] p-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-bold leading-5 text-[#18181B]">{experience.title}</p>
                        <p className="text-xs leading-[18px] text-[#64748B]">
                          <span className="font-semibold text-[#14415F]">{experience.company}</span>
                          <span className="mx-1 inline-block size-[3px] rounded-full bg-[#64748B66]" />
                          {experience.location}
                        </p>
                      </div>
                      <div className="text-right text-[10px] leading-[15px] text-[#64748B]">
                        <p className="rounded-[888px] bg-[#E5F3FF] px-2 py-[2px] font-semibold text-[#14415F]">{experience.period}</p>
                        <p className="mt-1">{experience.duration}</p>
                        <button
                          type="button"
                          onClick={() => editExperience(index)}
                          className="mt-2 inline-flex size-7 items-center justify-center rounded-[8px] border border-[#CBD5E1]"
                        >
                          <svg width="11" height="11" viewBox="0 0 11 11" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                            <path d="M9.7048 3.12218C9.94713 2.87991 10.0833 2.55131 10.0833 2.20865C10.0834 1.866 9.94729 1.53736 9.70503 1.29503C9.46277 1.05271 9.13416 0.916547 8.79151 0.916504C8.44885 0.916461 8.12021 1.05254 7.87788 1.2948L1.76097 7.4131C1.65455 7.5192 1.57585 7.64984 1.5318 7.79351L0.926343 9.78818C0.914498 9.82782 0.913603 9.86992 0.923754 9.91003C0.933905 9.95013 0.954723 9.98674 0.984 10.016C1.01328 10.0452 1.04992 10.066 1.09004 10.076C1.13016 10.0861 1.17227 10.0852 1.21188 10.0733L3.20701 9.46826C3.35055 9.42461 3.48117 9.34639 3.58743 9.24047L9.7048 3.12218Z" stroke="#64748B" strokeWidth="0.916667" strokeLinecap="round" strokeLinejoin="round"/>
                            <path d="M6.875 2.2915L8.70833 4.12484" stroke="#64748B" strokeWidth="0.916667" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        </button>
                      </div>
                    </div>
                    <p className="mt-2 text-xs font-medium leading-[134%] text-[#475569]">{experience.summary}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {experience.skills.map((skill) => (
                        <span key={`${experience.title}-${skill}`} className="rounded-[888px] border border-[#CBD5E1] bg-white px-2 py-1 text-[10px] font-medium leading-[15px] text-[#334155]">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <label className="mt-6 flex items-center gap-3 text-[12px] font-medium leading-[18px] text-[#18181B]">
            <input
              type="checkbox"
              checked={state.competencesConfirmed}
              onChange={(event) => updateState({ competencesConfirmed: event.target.checked })}
              className="size-4 rounded border-[#CBD5E1]"
            />
            {t.confirmInfoCheckbox}
          </label>
          <div className="mt-6 flex items-center justify-between">
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex h-[48px] w-[116px] items-center justify-center gap-2 rounded-full border border-[#DEDEE0] bg-white px-4 py-3 text-[15px] font-medium leading-6 text-[#18181B]"
            >
              {t.back}
            </button>
            <button
              type="button"
              onClick={handleNext}
              disabled={!canContinue}
              className="inline-flex h-[48px] w-[116px] items-center justify-center gap-2 rounded-full bg-[#14415F] px-4 py-3 text-[15px] font-medium leading-6 text-[#FCFCFC] disabled:opacity-40"
            >
              {t.continue}
            </button>
          </div>
        </div>
      );
    }

    if (step === "formations") {
      if (state.formationsPage === 0) {
        return (
          <div className="flex min-h-[calc(100vh-300px)] items-center justify-center">
            <div className={`${urbanist.className} mx-auto flex h-[205px] w-[796px] max-w-full items-center gap-6 rounded-3xl bg-white p-10 shadow-[0_0_1px_rgba(15,23,42,0.15),0_1px_2px_rgba(15,23,42,0.12),0_2px_4px_rgba(15,23,42,0.1)]`}>
              <div className="flex size-20 shrink-0 items-center justify-center rounded-[20px] bg-[linear-gradient(135deg,#E5F3FF_0%,#C0E3F7_100%)]">
                <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                  <path d="M18 10.5V31.5" stroke="#14415E" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M4.5 27C4.10218 27 3.72064 26.842 3.43934 26.5607C3.15804 26.2794 3 25.8978 3 25.5V6C3 5.60218 3.15804 5.22064 3.43934 4.93934C3.72064 4.65804 4.10218 4.5 4.5 4.5H12C13.5913 4.5 15.1174 5.13214 16.2426 6.25736C17.3679 7.38258 18 8.9087 18 10.5C18 8.9087 18.6321 7.38258 19.7574 6.25736C20.8826 5.13214 22.4087 4.5 24 4.5H31.5C31.8978 4.5 32.2794 4.65804 32.5607 4.93934C32.842 5.22064 33 5.60218 33 6V25.5C33 25.8978 32.842 26.2794 32.5607 26.5607C32.2794 26.842 31.8978 27 31.5 27H22.5C21.3065 27 20.1619 27.4741 19.318 28.318C18.4741 29.1619 18 30.3065 18 31.5C18 30.3065 17.5259 29.1619 16.682 28.318C15.8381 27.4741 14.6935 27 13.5 27H4.5Z" stroke="#14415E" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className="flex h-[125px] w-full max-w-[612px] flex-col gap-3">
                <span className="inline-flex h-[21px] w-fit items-center rounded-[888px] bg-[#FF30B414] px-3 text-[10px] font-bold uppercase leading-[15px] tracking-[0.6px] text-[#FF30B4]">
                  {t.stepPill(4, 6)}
                </span>
                <h2 className="text-2xl font-bold leading-[134%] text-[#18181B]">
                  {t.formationsIntro.title}
                </h2>
                <p className="text-base leading-[150%] text-[#71717A]">
                  {t.formationsIntro.body}
                </p>
              </div>
            </div>
          </div>
        );
      }
      return (
        <div className={`${urbanist.className} ${ONBOARDING_STEP_CARD}`}>
          <div className="mb-6 space-y-2 text-center">
            <h2 className="text-2xl font-bold leading-[134%] text-[#18181B]">{t.formationsListTitle}</h2>
            <p className="text-base font-bold leading-[150%] text-[#475569]">
              {t.formationsListSubtitle}
            </p>
          </div>
          {isLoadingFormations ? (
            <p className="text-center text-sm text-[#64748B]">{t.loadingFormations}</p>
          ) : (
            <div className="mx-auto grid w-fit max-w-full grid-cols-1 gap-4 sm:grid-cols-2">
              {(recommendedFormations.length
                ? recommendedFormations
                : catalogFormations.length
                  ? catalogFormations
                  : FORMATIONS.map((formation, index) => ({
                      id: formation.id,
                      title: formation.title,
                      description: formation.description,
                      image_url:
                        index === 0
                          ? "https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=1200&auto=format&fit=crop"
                          : "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?q=80&w=1200&auto=format&fit=crop",
                      score: 0.5,
                      reason: t.fallbackReason,
                    }))).map((formation) => {
                const active = formation.id === state.selectedFormationId;
                return (
                  <button
                    key={formation.id}
                    type="button"
                    onClick={() => updateState({ selectedFormationId: formation.id })}
                    className={`h-[267.79px] w-[352px] overflow-hidden rounded-3xl border-2 bg-[#F8FAFC] text-left transition ${
                      active ? "border-[#0284C7]" : "border-[#E2E8F0]"
                    }`}
                  >
                    <div className="relative h-[143.39px] w-full overflow-hidden rounded-t-[22px] bg-[#E2E8F0]">
                      {formation.image_url ? (
                        <Image
                          src={formation.image_url}
                          alt={formation.title}
                          fill
                          sizes="352px"
                          className="object-cover object-center"
                        />
                      ) : null}
                    </div>
                    <div className="space-y-2 p-3">
                      <p className={`${manrope.className} text-[16px] font-bold leading-[22.4px] tracking-[0px] text-[#1E293B]`}>
                        {formation.title}
                      </p>
                      <p className={`${manrope.className} line-clamp-3 text-[12px] font-bold leading-[19.2px] text-[#475569]`}>
                        {formation.description}
                      </p>
                      <span className={`${manrope.className} inline-flex h-[19px] items-center rounded-[888px] bg-[#ECFDF5] px-2 text-[10px] font-semibold leading-[15px] text-[#047857]`}>
                        {t.fundingBadge}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      );
    }

    if (step === "rdv") {
      const y = rdvViewMonth.getFullYear();
      const m = rdvViewMonth.getMonth();
      const first = new Date(y, m, 1);
      const last = new Date(y, m + 1, 0);
      const startPad = first.getDay();
      const daysInMonth = last.getDate();
      const cells: (number | null)[] = [];
      for (let i = 0; i < startPad; i++) cells.push(null);
      for (let d = 1; d <= daysInMonth; d++) cells.push(d);

      const monthLabel = new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-US", {
        month: "long",
        year: "numeric",
      }).format(rdvViewMonth);

      const pad = (n: number) => String(n).padStart(2, "0");
      const dateKey = (day: number) => `${y}-${pad(m + 1)}-${pad(day)}`;
      const selectDay = (day: number) => {
        updateState({ rdvDate: dateKey(day) });
      };
      const isSelectedDay = (day: number) => state.rdvDate === dateKey(day);

      const shiftMonth = (delta: number) => {
        setRdvViewMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
      };

      return (
        <div className={`${urbanist.className} w-full`}>
          <div className="mx-auto flex w-full max-w-[880px] flex-col gap-6 overflow-hidden rounded-[32px] bg-white p-6 shadow-[0_0_1px_rgba(15,23,42,0.12),0_8px_24px_rgba(15,23,42,0.08)] md:min-h-[672px] md:flex-row md:gap-0 md:p-10">
            <div className="flex flex-1 flex-col justify-between gap-8 border-[#E8EFF5] md:max-w-[376px] md:border-r md:pr-6">
              <div>
                <div className="mb-4">
                  <Image
                    src="/logos/logo_pop_skill_2.png"
                    alt="PopSkills"
                    width={171}
                    height={42}
                    className="h-[42px] w-auto"
                    style={{ width: "auto", height: "auto" }}
                  />
                </div>
                <p className="text-base font-bold leading-6 text-[#1A1A1A99]">
                  {t.rdvBrandLabel}
                </p>
                <h2 className="mt-1 text-[28px] font-bold leading-[1.5] text-[#1A1A1A]">{t.rdvFormTitle}</h2>
                <div className="mt-5 space-y-3 text-base font-bold leading-6 text-[#1A1A1A]">
                  <div className="flex items-center gap-2.5">
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
                      <path
                        d="M1 10C1 12.3869 1.94821 14.6761 3.63604 16.364C5.32387 18.0518 7.61305 19 10 19C12.3869 19 14.6761 18.0518 16.364 16.364C18.0518 14.6761 19 12.3869 19 10C19 7.61305 18.0518 5.32387 16.364 3.63604C14.6761 1.94821 12.3869 1 10 1C7.61305 1 5.32387 1.94821 3.63604 3.63604C1.94821 5.32387 1 7.61305 1 10Z"
                        stroke="#1A1A1A"
                        strokeOpacity="0.61"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M10 6.53796V9.99996L13.518 14.104"
                        stroke="#1A1A1A"
                        strokeOpacity="0.61"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span>{t.rdvDuration}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
                      <path
                        d="M12.4319 18.3016C13.2822 18.8447 14.2924 19.0813 15.2955 18.9722C16.2985 18.863 17.2342 18.4148 17.9479 17.7016L18.5679 17.0816C18.8443 16.8049 18.9995 16.4297 18.9995 16.0386C18.9995 15.6475 18.8443 15.2724 18.5679 14.9956L15.9679 12.3956C15.6908 12.1191 15.3153 11.9638 14.9239 11.9638C14.5324 11.9638 14.157 12.1191 13.8799 12.3956C13.6031 12.672 13.228 12.8272 12.8369 12.8272C12.4458 12.8272 12.0706 12.672 11.7939 12.3956L7.61189 8.21362C7.33551 7.93687 7.18027 7.56174 7.18027 7.17062C7.18027 6.7795 7.33551 6.40437 7.61189 6.12762C7.8884 5.85053 8.04369 5.47507 8.04369 5.08362C8.04369 4.69217 7.8884 4.31671 7.61189 4.03962L4.99989 1.43162C4.72315 1.15524 4.34802 1 3.95689 1C3.56577 1 3.19064 1.15524 2.91389 1.43162L2.29389 2.05162C1.58036 2.76509 1.13191 3.70087 1.0228 4.70399C0.913684 5.70712 1.15045 6.71742 1.69389 7.56762C4.5542 11.7991 8.19934 15.4429 12.4319 18.3016Z"
                        stroke="#1A1A1A"
                        strokeOpacity="0.61"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span>{t.rdvVisio}</span>
                  </div>
                </div>
                <p className="mt-6 max-w-[284px] text-base font-normal leading-6 text-[#1A1A1A]">{t.rdvDescription}</p>
              </div>
              <div className="flex items-center justify-between gap-4 pt-6 text-sm leading-6">
                <button type="button" className="text-[#0069FF] hover:underline">
                  {t.rdvCookieSettings}
                </button>
                <button type="button" className="text-[#1A1A1A] hover:underline">
                  {t.rdvReportAbuse}
                </button>
              </div>
            </div>

            <div className="flex flex-1 flex-col gap-6 md:pl-6">
              <h3 className="text-xl font-bold leading-[1.5] text-[#1A1A1A]">{t.rdvScheduleTitle}</h3>

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => shiftMonth(-1)}
                  className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-full text-[#1A1A1A9C] transition hover:bg-[#0069FF14]"
                  aria-label={locale === "fr" ? "Mois précédent" : "Previous month"}
                >
                  <svg width="8" height="13" viewBox="0 0 8 13" fill="none" aria-hidden>
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M7.2306 12.2441C7.5898 11.9029 7.5898 11.3498 7.2306 11.0086L2.22062 6.25L7.2306 1.49141C7.5898 1.15023 7.5898 0.597065 7.2306 0.255885C6.8714 -0.085295 6.289 -0.085295 5.9298 0.255885L0.269408 5.63223C-0.0898025 5.97341 -0.0898025 6.5266 0.269408 6.86779L5.9298 12.2441C6.289 12.5853 6.8714 12.5853 7.2306 12.2441Z"
                      fill="#1A1A1A"
                      fillOpacity="0.61"
                    />
                  </svg>
                </button>
                <span className="min-w-0 flex-1 text-center text-base font-normal capitalize leading-6 text-[#1A1A1A]">
                  {monthLabel}
                </span>
                <button
                  type="button"
                  onClick={() => shiftMonth(1)}
                  className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-full bg-[#0069FF14] text-[#0069FF] transition hover:bg-[#0069FF1F]"
                  aria-label={locale === "fr" ? "Mois suivant" : "Next month"}
                >
                  <svg width="8" height="13" viewBox="0 0 8 13" fill="none" aria-hidden>
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M0.269408 12.2441C-0.0898025 11.9029 -0.0898025 11.3498 0.269408 11.0086L5.2794 6.25L0.269408 1.49141C-0.0898025 1.15023 -0.0898025 0.597065 0.269408 0.255885C0.628618 -0.085295 1.21101 -0.085295 1.57022 0.255885L7.2306 5.63223C7.5898 5.97341 7.5898 6.5266 7.2306 6.86779L1.57022 12.2441C1.21101 12.5853 0.628618 12.5853 0.269408 12.2441Z"
                      fill="#0069FF"
                    />
                  </svg>
                </button>
              </div>

              <div className="grid grid-cols-7 gap-y-3 text-center text-xs font-normal uppercase leading-3 text-[#1A1A1A99]">
                {t.rdvWeekdays.map((d) => (
                  <span key={d}>{d}</span>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-y-2">
                {cells.map((cell, idx) =>
                  cell === null ? (
                    <span key={`empty-${idx}`} className="h-11 w-11" />
                  ) : (
                    <button
                      key={cell}
                      type="button"
                      onClick={() => selectDay(cell)}
                      className={`flex h-11 w-11 items-center justify-center justify-self-center rounded-full text-base leading-6 transition ${
                        isSelectedDay(cell)
                          ? "bg-[#0060E6] font-bold text-white"
                          : "font-normal text-[#1A1A1A99] hover:bg-[#0069FF14]"
                      }`}
                    >
                      {cell}
                    </button>
                  ),
                )}
              </div>

              <label className="mt-auto flex flex-col gap-1.5">
                <span className="text-base font-bold leading-6 text-[#1A1A1A]">{t.rdvTimezoneLabel}</span>
                <div className="inline-flex items-center gap-2 text-sm font-normal leading-6 text-[#1A1A1A]">
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
                    <path
                      d="M7 0C6.03385 0 5.12695 0.182292 4.2793 0.546875C3.42253 0.911458 2.67741 1.41048 2.04395 2.04395C1.41048 2.67741 0.911458 3.42253 0.546875 4.2793C0.182292 5.12695 0 6.03385 0 7C0 7.96615 0.182292 8.87305 0.546875 9.7207C0.911458 10.5775 1.41048 11.3226 2.04395 11.9561C2.67741 12.5895 3.42253 13.0885 4.2793 13.4531C5.12695 13.8177 6.03385 14 7 14C7.96615 14 8.87305 13.8177 9.7207 13.4531C10.5775 13.0885 11.3226 12.5895 11.9561 11.9561C12.5895 11.3226 13.0885 10.5775 13.4531 9.7207C13.8177 8.87305 14 7.96615 14 7C14 6.03385 13.8177 5.12695 13.4531 4.2793C13.0885 3.42253 12.5895 2.67741 11.9561 2.04395C11.3226 1.41048 10.5775 0.911458 9.7207 0.546875C8.87305 0.182292 7.96615 0 7 0ZM6.30273 12.5508C5.61003 12.4688 4.96745 12.2637 4.375 11.9355C3.77344 11.6165 3.25391 11.2109 2.81641 10.7188C2.37891 10.2266 2.03255 9.66146 1.77734 9.02344C1.52214 8.38542 1.39453 7.71094 1.39453 7C1.39453 6.78125 1.4082 6.56706 1.43555 6.35742C1.46289 6.14779 1.49935 5.94271 1.54492 5.74219L4.89453 9.10547V9.80273C4.89453 10.1855 5.03125 10.5137 5.30469 10.7871C5.57812 11.0605 5.91081 11.1973 6.30273 11.1973V12.5508ZM11.1289 10.7734C11.0378 10.4909 10.8714 10.2585 10.6299 10.0762C10.3883 9.89388 10.1126 9.80273 9.80273 9.80273H9.10547V7.69727C9.10547 7.50586 9.03711 7.3418 8.90039 7.20508C8.76367 7.06836 8.59505 7 8.39453 7H4.19727V5.60547H5.60547C5.79688 5.60547 5.96094 5.53711 6.09766 5.40039C6.23438 5.26367 6.30273 5.09505 6.30273 4.89453V3.5H7.69727C8.08919 3.5 8.42188 3.36328 8.69531 3.08984C8.96875 2.81641 9.10547 2.48828 9.10547 2.10547V1.80469C9.61589 2.01432 10.0853 2.29232 10.5137 2.63867C10.9421 2.98503 11.3112 3.38379 11.6211 3.83496C11.931 4.28613 12.1725 4.7806 12.3457 5.31836C12.5189 5.847 12.6055 6.40755 12.6055 7C12.6055 7.72917 12.4733 8.41732 12.209 9.06445C11.9447 9.71159 11.5846 10.2812 11.1289 10.7734Z"
                      fill="#1A1A1A"
                    />
                  </svg>
                  <span>{locale === "fr" ? "Heure d'Europe centrale (20h11)" : "Central European Time (20:11)"}</span>
                  <svg width="8" height="8" viewBox="0 0 8 8" fill="none" aria-hidden>
                    <path d="M4 5.77783L8 2.22228H0L4 5.77783Z" fill="#1A1A1A" />
                  </svg>
                </div>
              </label>

              <button
                type="button"
                className="inline-flex w-fit items-center justify-center rounded-full border border-[#1A1A1A] px-4 py-3 text-sm font-normal leading-[1.5] text-[#1A1A1A] transition hover:bg-[#F8FAFC]"
              >
                {t.rdvTroubleshoot}
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (step === "validation") {
      const selectedFormation =
        recommendedFormations.find((item) => item.id === state.selectedFormationId) ??
        catalogFormations.find((item) => item.id === state.selectedFormationId) ??
        FORMATIONS.find((item) => item.id === state.selectedFormationId);
      const formattedRdvDate = state.rdvDate
        ? new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "fr-FR", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          }).format(new Date(state.rdvDate))
        : locale === "fr"
          ? "Jeudi 26 Fevrier, 2026"
          : "Thursday 26 February, 2026";
      const statusLabel = locale === "fr" ? "Confirmé" : "Confirmed";
      return (
        <div className={`${urbanist.className} mx-auto flex w-full max-w-[560px] flex-col gap-3.5 rounded-[24px] bg-white p-5 shadow-[0_0_1px_rgba(15,23,42,0.12),0_8px_24px_rgba(15,23,42,0.08)]`}>
          <div className="space-y-1">
            <p className="text-[10px] font-semibold uppercase leading-[1.34] tracking-[0.06em] text-[#236EA0]">
              Validation
            </p>
            <h2 className="text-xl font-bold leading-[1.2] text-[#18181B]">{t.recapTitle}</h2>
            <p className="text-[13px] leading-5 text-[#52525B]">
              {locale === "fr"
                ? "Vérifiez vos informations avant de finaliser votre inscription."
                : "Review your information before finalizing your registration."}
            </p>
          </div>

          <div className="rounded-[18px] bg-[#F8FAFC] p-3.5">
            <div className="flex items-start justify-between gap-3">
              <p className="text-[13px] font-semibold leading-5 text-[#18181B]">{t.recapPhone}</p>
              <span className="inline-flex items-center gap-1 rounded-xl bg-[#17C96426] px-2 py-0.5 text-[10px] font-medium leading-[1.2] text-[#17C964]">
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M10.125 6C10.125 8.27817 8.27817 10.125 6 10.125C3.72182 10.125 1.875 8.27817 1.875 6C1.875 3.72182 3.72182 1.875 6 1.875C8.27817 1.875 10.125 3.72182 10.125 6ZM11.25 6C11.25 8.89949 8.89949 11.25 6 11.25C3.1005 11.25 0.75 8.89949 0.75 6C0.75 3.1005 3.1005 0.75 6 0.75C8.89949 0.75 11.25 3.1005 11.25 6ZM8.325 4.8375C8.51139 4.58897 8.46102 4.23639 8.2125 4.05C7.96397 3.8636 7.61139 3.91397 7.425 4.1625L5.56414 6.64364L4.52275 5.60225C4.30308 5.38258 3.94692 5.38258 3.72725 5.60225C3.50758 5.82192 3.50758 6.17807 3.72725 6.39774L5.22725 7.89774C5.34255 8.01305 5.50222 8.07264 5.66487 8.06108C5.82753 8.04952 5.97716 7.96795 6.075 7.8375L8.325 4.8375Z"
                    fill="#17C964"
                  />
                </svg>
                {statusLabel}
              </span>
            </div>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-[1.4fr_0.7fr_1fr]">
              <div>
                <p className="text-[8px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">Date</p>
                <p className="mt-0.5 text-[11px] font-medium leading-4 text-[#18181B]">{formattedRdvDate}</p>
              </div>
              <div>
                <p className="text-[8px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">Heure</p>
                <p className="mt-0.5 text-[11px] font-medium leading-4 text-[#18181B]">{state.rdvTime || "10:00"}</p>
              </div>
              <div>
                <p className="text-[8px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
                  {locale === "fr" ? "Téléphone" : "Phone"}
                </p>
                <p className="mt-0.5 text-[11px] font-medium leading-4 text-[#18181B]">{state.rdvPhone || "+33 4 47 78 89 99"}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => goTo("rdv")}
              className="mt-3 inline-flex h-6 items-center gap-1 rounded-full border border-[#DEDEE0] px-2 text-[11px] font-medium leading-4 text-[#18181B]"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M8.73572 2.33325C9.8888 2.33325 10.8232 3.26765 10.8232 4.42075C10.8232 4.57883 10.7604 4.73044 10.6486 4.84224L10.3403 5.15057L9.19044 6.3004L9.19027 6.30058L6.23954 9.25131C5.99522 9.49563 5.68405 9.66193 5.34518 9.7297L3.80613 10.0375C3.39798 10.1191 3.03806 9.75916 3.11969 9.351L3.42746 7.81196C3.49524 7.47308 3.66154 7.16191 3.90585 6.9176L6.85658 3.96687L6.85692 3.96653L8.31527 2.50818C8.42707 2.39636 8.57868 2.33325 8.73572 2.33325ZM7.38877 4.67137L4.50626 7.55387C4.3841 7.67603 4.30083 7.83126 4.26695 8.00096L4.04498 9.11083L5.15485 8.88886C5.30298 8.85924 5.44065 8.79193 5.55456 8.69299C5.57084 8.67892 5.58666 8.66415 5.60191 8.6489L8.48442 5.76639C8.43154 5.18187 7.97329 4.72399 7.38877 4.67137ZM9.20774 5.06286C8.99577 4.56871 8.59966 4.17257 8.1054 3.96078L8.85538 3.21081C9.43991 3.26344 9.89835 3.72132 9.95122 4.30584L9.20774 5.06286Z"
                  fill="#18181B"
                />
              </svg>
              {locale === "fr" ? "Modifier" : "Edit"}
            </button>
          </div>

          <div className="rounded-[18px] bg-[#F8FAFC] p-3.5">
            <div className="flex items-start justify-between gap-3">
              <p className="text-[13px] font-semibold leading-5 text-[#18181B]">{t.recapFormation}</p>
              <span className="inline-flex items-center gap-1 rounded-xl bg-[#17C96426] px-2 py-0.5 text-[10px] font-medium leading-[1.2] text-[#17C964]">
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M10.125 6C10.125 8.27817 8.27817 10.125 6 10.125C3.72182 10.125 1.875 8.27817 1.875 6C1.875 3.72182 3.72182 1.875 6 1.875C8.27817 1.875 10.125 3.72182 10.125 6ZM11.25 6C11.25 8.89949 8.89949 11.25 6 11.25C3.1005 11.25 0.75 8.89949 0.75 6C0.75 3.1005 3.1005 0.75 6 0.75C8.89949 0.75 11.25 3.1005 11.25 6ZM8.325 4.8375C8.51139 4.58897 8.46102 4.23639 8.2125 4.05C7.96397 3.8636 7.61139 3.91397 7.425 4.1625L5.56414 6.64364L4.52275 5.60225C4.30308 5.38258 3.94692 5.38258 3.72725 5.60225C3.50758 5.82192 3.50758 6.17807 3.72725 6.39774L5.22725 7.89774C5.34255 8.01305 5.50222 8.07264 5.66487 8.06108C5.82753 8.04952 5.97716 7.96795 6.075 7.8375L8.325 4.8375Z"
                    fill="#17C964"
                  />
                </svg>
                {statusLabel}
              </span>
            </div>
            <div className="mt-3 flex items-center gap-2.5">
              <div className="h-8 w-8 shrink-0 overflow-hidden rounded-lg bg-[linear-gradient(135deg,#D7E9F6_0%,#A7C8E0_100%)]" />
              <div className="min-w-0">
                <p className="text-[11px] font-semibold leading-4 text-[#18181B]">{selectedFormation?.title ?? "--"}</p>
                <p className="mt-0.5 text-[10px] leading-4 text-[#64748B]">{selectedFormation?.description ?? "--"}</p>
                {selectedFormation &&
                "price" in selectedFormation &&
                typeof selectedFormation.price === "string" &&
                selectedFormation.price ? (
                  <p className="mt-0.5 text-[13px] font-bold leading-4 text-[#18181B]">{selectedFormation.price}</p>
                ) : null}
              </div>
            </div>
          </div>

          <div className="rounded-[18px] bg-[#F8FAFC] p-3.5">
            <div className="flex items-start justify-between gap-3">
              <p className="text-[13px] font-semibold leading-5 text-[#18181B]">
                {locale === "fr" ? "Informations entreprise" : "Company information"}
              </p>
              <span className="inline-flex items-center gap-1 rounded-xl bg-[#17C96426] px-2 py-0.5 text-[10px] font-medium leading-[1.2] text-[#17C964]">
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M10.125 6C10.125 8.27817 8.27817 10.125 6 10.125C3.72182 10.125 1.875 8.27817 1.875 6C1.875 3.72182 3.72182 1.875 6 1.875C8.27817 1.875 10.125 3.72182 10.125 6ZM11.25 6C11.25 8.89949 8.89949 11.25 6 11.25C3.1005 11.25 0.75 8.89949 0.75 6C0.75 3.1005 3.1005 0.75 6 0.75C8.89949 0.75 11.25 3.1005 11.25 6ZM8.325 4.8375C8.51139 4.58897 8.46102 4.23639 8.2125 4.05C7.96397 3.8636 7.61139 3.91397 7.425 4.1625L5.56414 6.64364L4.52275 5.60225C4.30308 5.38258 3.94692 5.38258 3.72725 5.60225C3.50758 5.82192 3.50758 6.17807 3.72725 6.39774L5.22725 7.89774C5.34255 8.01305 5.50222 8.07264 5.66487 8.06108C5.82753 8.04952 5.97716 7.96795 6.075 7.8375L8.325 4.8375Z"
                    fill="#17C964"
                  />
                </svg>
                {statusLabel}
              </span>
            </div>
            <div className="mt-3 grid gap-x-4 gap-y-2 sm:grid-cols-2">
              <div>
                <p className="text-[8px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
                  {locale === "fr" ? "Nom de l'entreprise" : "Company name"}
                </p>
                <p className="mt-0.5 text-[11px] font-medium leading-4 text-[#18181B]">PopSkills SAS</p>
              </div>
              <div>
                <p className="text-[8px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
                  {locale === "fr" ? "Numéro de SIRET" : "SIRET number"}
                </p>
                <p className="mt-0.5 text-[11px] font-medium leading-4 text-[#18181B]">123 456 789 00012</p>
              </div>
              <div>
                <p className="text-[8px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
                  {locale === "fr" ? "Téléphone" : "Phone"}
                </p>
                <p className="mt-0.5 text-[11px] font-medium leading-4 text-[#18181B]">+33 1 23 45 67 89</p>
              </div>
              <div>
                <p className="text-[8px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">Email</p>
                <p className="mt-0.5 text-[11px] font-medium leading-4 text-[#18181B]">contact@popskills.fr</p>
              </div>
              <div>
                <p className="text-[8px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
                  {locale === "fr" ? "Secteur d'activité" : "Industry"}
                </p>
                <p className="mt-0.5 text-[11px] font-medium leading-4 text-[#18181B]">EdTech / Formation</p>
              </div>
              <div>
                <p className="text-[8px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">Adresse</p>
                <p className="mt-0.5 text-[11px] font-medium leading-4 text-[#18181B]">12 Rue de la Paix, Paris</p>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="mx-auto flex w-full max-w-[470px] flex-col items-center gap-6 rounded-[32px] bg-white p-10 text-center shadow-[0_0_1px_rgba(15,23,42,0.12),0_8px_24px_rgba(15,23,42,0.08)]">
        <span className="inline-flex rounded-full bg-[#FF30B414] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.06em] text-[#FF30B4]">
          {locale === "fr" ? "Etape 6/6" : "Step 6/6"}
        </span>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold leading-[1.34] text-[#18181B]">{t.preparationTitle}</h2>
          <p className="text-base leading-6 text-[#71717A]">
            {locale === "fr" ? "Nous configurons tout pour vous..." : "We are setting everything up for you..."}
          </p>
        </div>
        <div className="w-full rounded-[24px] bg-[#F8FAFC] p-6 text-left">
          <div className="space-y-4">
            {[
              locale === "fr" ? "Profil verifie" : "Profile verified",
              locale === "fr" ? "Competences analysees" : "Skills analyzed",
              locale === "fr" ? "Formation confirmee" : "Training confirmed",
              locale === "fr" ? "RDV planifie" : "Appointment scheduled",
            ].map((label, index) => {
              const active = index < 3;
              return (
                <div key={label} className="flex items-center gap-3">
                  <span
                    className={`inline-flex size-7 items-center justify-center rounded-full ${
                      active ? "bg-[#17C964]" : "bg-[#D9EEF8]"
                    }`}
                  >
                    {active ? (
                      <svg width="9" height="7" viewBox="0 0 9 7" fill="none" aria-hidden>
                        <path
                          d="M0.857178 3.42859L3.42861 6.00002L7.71432 0.857162"
                          stroke="white"
                          strokeWidth="1.71429"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    ) : (
                      <span className="size-2 rounded-full bg-white/90" />
                    )}
                  </span>
                  <span className="text-base leading-6 text-[#18181B]">{label}</span>
                </div>
              );
            })}
          </div>
        </div>
        <div className="h-[3px] w-full overflow-hidden rounded-full bg-[#D7E9F5]">
          <div
            className="h-full w-full rounded-full"
            style={{
              background: "linear-gradient(90deg, #14415E 0%, #1A6FA3 50%, #4AB2E6 100%)",
              backgroundSize: "200% 100%",
              animation: "progressFlow 2.2s linear infinite",
            }}
          />
        </div>
        <style jsx>{`
          @keyframes progressFlow {
            0% {
              background-position: 0% 50%;
            }
            100% {
              background-position: 200% 50%;
            }
          }
        `}</style>
      </div>
    );
  }

  return (
    step === "welcome" ? (
      <main className="min-h-screen bg-[#DCE7F1]">
        {content()}
      </main>
    ) : (
    <main className="min-h-screen bg-[#DCE7F1] pb-32">
      <div className="relative h-[68px] border border-[#1D4F72] bg-[#14415F] px-5 py-4 text-white">
        <div className="absolute left-5 top-1/2 z-10 flex -translate-y-1/2 items-center">
          <Image
            src="/assets/auth/logos/popskilllogo.svg"
            alt="PopSkills"
            width={110}
            height={29}
            className="h-[29px] w-[110px]"
            priority
          />
        </div>
        <div className="relative mx-auto flex h-full max-w-6xl items-center">
          <div className="mx-auto flex items-center">
            {macroSteps.map((item, index) => {
              const status =
                index < macroIndex ? "done" : index === macroIndex ? "current" : "upcoming";
              return (
              <div key={item.key} className="flex items-center">
                <div className="flex items-center gap-2">
                  <MacroStepIndicator status={status} number={index + 1} />
                  <span
                    className={`${urbanist.className} text-xs leading-[134%] ${
                      index <= macroIndex
                        ? "font-medium text-white"
                        : "font-normal text-white/40"
                    }`}
                  >
                    {item.label}
                  </span>
                </div>
                {index < macroSteps.length - 1 ? (
                  <span
                    aria-hidden
                    className="mx-1 inline-block w-[20px]"
                    style={{ height: "1.5px", backgroundColor: "#FFFFFF26" }}
                  />
                ) : null}
              </div>
            );
            })}
          </div>
        </div>
      </div>
      {(step === "scenarios" || step === "popskills") && state.popskillsThemeIndex > 0 ? (
        <div className="w-full border-b border-[#E2E8F0] bg-white px-4 py-3 sm:px-8">
          <div
            className="mx-auto flex w-full max-w-[1440px] items-start gap-3 overflow-x-auto sm:gap-4"
            style={{ scrollbarWidth: "none" }}
          >
            {sectorsToTest.map((sectorId, index) => {
              const label = popskillsThemeLabels[index] ?? sectorId;
              const themeNumber = index + 1;
              const isPast = state.popskillsThemeIndex > themeNumber;
              const isCurrent = state.popskillsThemeIndex === themeNumber;
              const progress = scenarioThemeProgress(index);

              return (
                <div
                  key={sectorId}
                  className="flex min-w-[120px] flex-1 flex-col gap-1.5 sm:min-w-[160px]"
                >
                  <div className="h-[3px] w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                    <div
                      className="h-full rounded-full transition-[width] duration-500 ease-out"
                      style={{
                        width: `${progress}%`,
                        background:
                          isPast || isCurrent
                            ? "linear-gradient(90deg, #14415E 0%, #1A6FA3 100%)"
                            : "#E2E8F0",
                      }}
                    />
                  </div>
                  <span
                    className={`${urbanist.className} line-clamp-2 min-h-[2rem] text-[11px] leading-[1.35] sm:text-xs ${
                      isCurrent
                        ? "font-semibold text-[#14415F]"
                        : isPast
                          ? "font-medium text-[#334155]"
                          : "font-medium text-[#94A3B8]"
                    }`}
                    title={label}
                  >
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}
      <div
        className={`flex w-full flex-1 flex-col items-center px-4 ${
          (step === "personality" && state.personalityPage > 0) ||
          step === "personality-result" ||
          step === "resultats" ||
          step === "popskills-result" ||
          STUDENT_AUDIT_STEPS.has(step) ||
          ((step === "scenarios" || step === "popskills") && state.popskillsThemeIndex > 0) ||
          (step === "formations" && state.formationsPage > 0) ||
          (step === "competences" && state.competencesPage === 1) ||
          step === "preparation"
            ? "min-h-[calc(100vh-150px)] justify-center py-8"
            : step === "validation" || step === "rdv" || (step === "competences" && state.competencesPage >= 2)
              ? "py-8"
              : "py-8"
        }`}
      >
        <div
          className={`flex w-full flex-1 ${
            step === "validation" || step === "rdv" || (step === "competences" && state.competencesPage >= 2)
              ? "items-start justify-center"
              : "items-center justify-center"
          }`}
        >
          <div className={ONBOARDING_CONTENT_SHELL}>
            {content()}
          </div>
        </div>
      </div>
      {!(step === "personality" && state.personalityPage > 0) &&
      !((step === "scenarios" || step === "popskills") && state.popskillsThemeIndex > 0) &&
      !(step === "competences" && state.competencesPage > 0) ? (
        <div className="fixed inset-x-0 bottom-0 border-t border-[#DEDEE0] bg-white px-8 py-3">
          <div className="mx-auto flex h-[52px] max-w-[1440px] items-center justify-between">
            <button
              type="button"
              onClick={handleBack}
              className={`${urbanist.className} inline-flex h-[52px] w-[102px] items-center justify-center gap-2 rounded-full border border-[#DEDEE0] bg-white px-4 py-[14px] text-base font-medium leading-6 text-[#18181B]`}
            >
              <svg
                width="6"
                height="11"
                viewBox="0 0 6 11"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden
              >
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M5.78033 0.21967C6.07322 0.512563 6.07322 0.987437 5.78033 1.28033L1.81066 5.25L5.78033 9.21967C6.07322 9.51256 6.07322 9.98744 5.78033 10.2803C5.48744 10.5732 5.01256 10.5732 4.71967 10.2803L0.21967 5.78033C-0.0732234 5.48744 -0.0732233 5.01256 0.21967 4.71967L4.71967 0.21967C5.01256 -0.0732234 5.48744 -0.0732233 5.78033 0.21967Z"
                  fill="#18181B"
                />
              </svg>
              {t.back}
            </button>
            <button
              type="button"
              disabled={!canContinue}
              onClick={handleNext}
              className={`${urbanist.className} inline-flex h-[52px] w-[125px] items-center justify-center gap-2 rounded-full bg-[#14415F] px-4 py-[14px] text-base font-medium leading-6 text-[#FCFCFC] disabled:opacity-40`}
            >
              {step === "validation" ? t.validate : step === "rdv" ? t.rdvSubmit : t.continue}
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden
              >
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M5.46967 13.0303C5.17678 12.7374 5.17678 12.2626 5.46967 11.9697L9.43934 8L5.46967 4.03033C5.17678 3.73744 5.17678 3.26256 5.46967 2.96967C5.76256 2.67678 6.23744 2.67678 6.53033 2.96967L11.0303 7.46967C11.3232 7.76256 11.3232 8.23744 11.0303 8.53033L6.53033 13.0303C6.23744 13.3232 5.76256 13.3232 5.46967 13.0303Z"
                  fill="#FCFCFC"
                />
              </svg>
            </button>
          </div>
        </div>
      ) : null}
      {dialogMode ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#020617]/45 backdrop-blur-[3px]">
          <div className={`${urbanist.className} w-full max-w-[560px] rounded-3xl bg-white p-6 shadow-[0_10px_30px_rgba(15,23,42,0.2)]`}>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#18181B]">
                {dialogMode === "skill-add" && t.dialog.skillAdd}
                {dialogMode === "skill-edit" && t.dialog.skillEdit}
                {dialogMode === "language-add" && t.dialog.languageAdd}
                {dialogMode === "language-edit" && t.dialog.languageEdit}
                {dialogMode === "experience-add" && t.dialog.experienceAdd}
                {dialogMode === "experience-edit" && t.dialog.experienceEdit}
              </h3>
              <button
                type="button"
                onClick={resetDialog}
                className="inline-flex size-8 items-center justify-center rounded-full text-[#94A3B8] hover:bg-[#F1F5F9]"
                aria-label={t.dialog.close}
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              {dialogMode === "skill-add" ? (
                <div>
                  <p className="mb-2 text-sm font-medium text-[#18181B]">{t.sectionTechnical}</p>
                  <CatalogAutocomplete
                    value={dialogSkillText}
                    onChange={setDialogSkillText}
                    suggestions={technicalSkillSuggestions}
                    placeholder={t.dialog.placeholderSkill}
                    hint={t.dialog.skillsAddHint}
                    className="h-11 w-full rounded-xl border border-[#CBD5E1] px-3 text-sm"
                  />
                </div>
              ) : null}

              {dialogMode === "skill-edit" ? (
                <div>
                  <p className="mb-2 text-sm font-medium text-[#18181B]">{t.dialog.skillEdit}</p>
                  <textarea
                    value={dialogSkillsCsv}
                    onChange={(event) => setDialogSkillsCsv(event.target.value)}
                    placeholder={t.dialog.placeholderSkillsCsv}
                    className="min-h-[120px] w-full rounded-xl border border-[#CBD5E1] p-3 text-sm"
                  />
                  <p className="mt-2 text-xs text-[#64748B]">{t.dialog.skillsEditHint}</p>
                </div>
              ) : null}

              {dialogMode === "language-add" || dialogMode === "language-edit" ? (
                <div className="grid gap-3">
                  <input
                    value={dialogLanguageName}
                    onChange={(event) => setDialogLanguageName(event.target.value)}
                    placeholder={t.dialog.placeholderLanguage}
                    className="h-11 w-full rounded-xl border border-[#CBD5E1] px-3"
                  />
                  <input
                    value={dialogLanguageLevel}
                    onChange={(event) => setDialogLanguageLevel(event.target.value)}
                    placeholder={t.dialog.placeholderLevel}
                    className="h-11 w-full rounded-xl border border-[#CBD5E1] px-3"
                  />
                  <input
                    value={dialogLanguagePercent}
                    onChange={(event) => setDialogLanguagePercent(event.target.value)}
                    placeholder={t.dialog.placeholderPercent}
                    className="h-11 w-full rounded-xl border border-[#CBD5E1] px-3"
                  />
                </div>
              ) : null}

              {dialogMode === "experience-add" || dialogMode === "experience-edit" ? (
                <div className="grid gap-3">
                  <input value={dialogExpTitle} onChange={(event) => setDialogExpTitle(event.target.value)} placeholder={t.dialog.placeholderRole} className="h-11 w-full rounded-xl border border-[#CBD5E1] px-3" />
                  <input value={dialogExpCompany} onChange={(event) => setDialogExpCompany(event.target.value)} placeholder={t.dialog.placeholderCompany} className="h-11 w-full rounded-xl border border-[#CBD5E1] px-3" />
                  <input value={dialogExpLocation} onChange={(event) => setDialogExpLocation(event.target.value)} placeholder={t.dialog.placeholderCity} className="h-11 w-full rounded-xl border border-[#CBD5E1] px-3" />
                  <input value={dialogExpPeriod} onChange={(event) => setDialogExpPeriod(event.target.value)} placeholder={t.dialog.placeholderPeriod} className="h-11 w-full rounded-xl border border-[#CBD5E1] px-3" />
                  <input value={dialogExpDuration} onChange={(event) => setDialogExpDuration(event.target.value)} placeholder={t.dialog.placeholderDuration} className="h-11 w-full rounded-xl border border-[#CBD5E1] px-3" />
                  <textarea value={dialogExpSummary} onChange={(event) => setDialogExpSummary(event.target.value)} placeholder={t.dialog.placeholderDescription} className="min-h-[80px] w-full rounded-xl border border-[#CBD5E1] p-3" />
                  <input value={dialogExpSkills} onChange={(event) => setDialogExpSkills(event.target.value)} placeholder={t.dialog.placeholderExpSkills} className="h-11 w-full rounded-xl border border-[#CBD5E1] px-3" />
                </div>
              ) : null}
            </div>

            {dialogError ? (
              <p className="mt-3 text-sm font-medium text-[#DC2626]">{dialogError}</p>
            ) : null}

            <div className="mt-5 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={resetDialog}
                className="inline-flex h-[42px] items-center justify-center rounded-full border border-[#DEDEE0] px-4 text-sm text-[#18181B]"
              >
                {t.dialog.cancel}
              </button>
              <button
                type="button"
                onClick={submitDialog}
                className="inline-flex h-[42px] items-center justify-center rounded-full bg-[#14415F] px-4 text-sm text-white"
              >
                {t.dialog.save}
              </button>
            </div>
          </div>
        </div>
      ) : null}
      {(step === "scenarios" || step === "popskills") &&
      state.popskillsThemeIndex === popskillsThemeCount &&
      showPopskillsConfirm ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#020617]/45 backdrop-blur-[3px]">
          <div className="relative flex h-[340px] w-[541px] max-w-[calc(100vw-32px)] flex-col items-center gap-6 rounded-3xl bg-white p-10 shadow-[0_10px_30px_rgba(15,23,42,0.2)]">
            <button
              type="button"
              onClick={() => setShowPopskillsConfirm(false)}
              className="absolute right-4 top-4 inline-flex size-8 items-center justify-center rounded-full text-[#94A3B8] hover:bg-[#F1F5F9]"
              aria-label={t.dialog.close}
            >
              ✕
            </button>
            <div className="flex size-14 items-center justify-center rounded-full bg-[linear-gradient(135deg,#FFF7ED_0%,#FDE68A_100%)]">
              <svg width="26" height="24" viewBox="0 0 26 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                <path d="M24.2061 18.6827L14.8727 2.34938C14.6692 1.99029 14.3741 1.6916 14.0175 1.4838C13.6609 1.27599 13.2555 1.1665 12.8427 1.1665C12.43 1.1665 12.0246 1.27599 11.668 1.4838C11.3114 1.6916 11.0163 1.99029 10.8127 2.34938L1.47941 18.6827C1.27371 19.039 1.16584 19.4433 1.16675 19.8546C1.16766 20.266 1.27732 20.6698 1.4846 21.0252C1.69188 21.3805 1.98942 21.6747 2.34705 21.878C2.70469 22.0813 3.10972 22.1864 3.52108 22.1827H22.1877C22.5971 22.1823 22.9992 22.0742 23.3536 21.8692C23.7079 21.6642 24.0022 21.3697 24.2067 21.015C24.4112 20.6604 24.5188 20.2582 24.5187 19.8488C24.5186 19.4394 24.4108 19.0373 24.2061 18.6827Z" stroke="#F99207" strokeWidth="2.33333" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div className="space-y-2 text-center">
              <h3 className={`${urbanist.className} text-2xl font-bold leading-[134%] text-[#18181B]`}>
                {t.popsConfirmTitle}
              </h3>
              <p className={`${urbanist.className} text-base font-medium leading-[150%] text-[#52525B]`}>
                {t.popsConfirmBody}
              </p>
            </div>
            <div className="mt-auto flex w-full items-center justify-between">
              <button
                type="button"
                onClick={() => setShowPopskillsConfirm(false)}
                className={`${urbanist.className} inline-flex h-[48px] w-[116px] items-center justify-center rounded-full border border-[#DEDEE0] bg-white px-4 py-3 text-[15px] font-medium leading-6 text-[#18181B]`}
              >
                {t.dialog.cancel}
              </button>
              <button
                type="button"
                onClick={() => void finalizeScenariosAndContinue()}
                className={`${urbanist.className} inline-flex h-[48px] w-[116px] items-center justify-center gap-2 rounded-full bg-[#14415F] px-4 py-3 text-[15px] font-medium leading-6 text-[#FCFCFC]`}
              >
                {t.validate}
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden
                >
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M5.46967 13.0303C5.17678 12.7374 5.17678 12.2626 5.46967 11.9697L9.43934 8L5.46967 4.03033C5.17678 3.73744 5.17678 3.26256 5.46967 2.96967C5.76256 2.67678 6.23744 2.67678 6.53033 2.96967L11.0303 7.46967C11.3232 7.76256 11.3232 8.23744 11.0303 8.53033L6.53033 13.0303C6.23744 13.3232 5.76256 13.3232 5.46967 13.0303Z"
                    fill="#FCFCFC"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </main>
    )
  );
}
