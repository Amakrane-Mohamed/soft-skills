"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getStudentOnboardingCopy } from "@/lib/onboarding/student-onboarding-copy";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Manrope, Onest, Urbanist } from "next/font/google";
import {
  DEFAULT_STUDENT_STATE,
  FORMATIONS,
  PERSONALITY_QUESTIONS,
  PERSONALITY_TOTAL_PAGES,
  POPSKILLS_QUESTIONS,
  STEP_TO_MACRO,
} from "@/lib/onboarding/data";
import { scorePopskills } from "@/lib/onboarding/scoring";
import { persistStudentState, readLocalStudentState, writeLocalStudentState } from "@/lib/onboarding/storage";
import type {
  CvInsights,
  Locale,
  MacroStepKey,
  StudentOnboardingState,
  StudentStepKey,
} from "@/lib/onboarding/types";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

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

const NEXT_STEP: Record<StudentStepKey, StudentStepKey | null> = {
  welcome: "personality",
  personality: "personality-result",
  "personality-result": "popskills",
  popskills: "popskills-result",
  "popskills-result": "competences",
  competences: "formations",
  formations: "rdv",
  rdv: "validation",
  validation: "preparation",
  preparation: null,
};

const PREV_STEP: Record<StudentStepKey, StudentStepKey | null> = {
  welcome: null,
  personality: "welcome",
  "personality-result": "personality",
  popskills: "personality-result",
  "popskills-result": "popskills",
  competences: "popskills-result",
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

const DEFAULT_CV_INSIGHTS: CvInsights = {
  technicalSkills: [
    "Figma",
    "Photoshop",
    "HTML / CSS",
    "User Testing",
    "Adobe XD",
    "Sketch",
    "Motion Design",
    "Design System",
    "Illustrator",
    "Prototypage",
  ],
  languages: [
    { name: "Francais", level: "Natif", percent: 100 },
    { name: "Anglais", level: "Courant (C1)", percent: 88 },
    { name: "Espagnol", level: "Intermediaire (B1)", percent: 60 },
  ],
  experiences: [
    {
      title: "UX Designer Senior",
      company: "Acme Corp",
      location: "Paris",
      period: "2022 - Present",
      duration: "2 ans",
      summary:
        "Lead design sur plusieurs projets produits B2B. Mise en place du design system et animation de workshops utilisateurs avec les equipes produit.",
      skills: ["Figma", "UX Research", "Design System", "Design Sprint"],
    },
    {
      title: "Product Designer",
      company: "TechFlow",
      location: "Lyon",
      period: "2020 - 2022",
      duration: "2 ans",
      summary:
        "Conception d'interfaces pour produits SaaS en forte croissance. Collaboration etroite avec les equipes dev en mode agile.",
      skills: ["Figma", "Prototypage", "User Testing", "Agile"],
    },
    {
      title: "UI Designer Junior",
      company: "Studio Creatif",
      location: "Paris",
      period: "2018 - 2020",
      duration: "2 ans",
      summary:
        "Creation de maquettes et supports visuels pour un portefeuille de clients varies (retail, finance, sante).",
      skills: ["Adobe XD", "Illustrator", "Branding"],
    },
  ],
};

type BackendQuestionRow = {
  id: string;
  order_index: number;
  text_fr: string;
  text_en: string | null;
  questionnaire_key: "personality" | "popskills";
  theme_index: number | null;
  question_type: "single_choice" | "textarea";
  answer_label_fr: string | null;
  answer_label_en: string | null;
};

type BackendOptionRow = {
  id: string;
  question_id: string;
  option_value: string;
  label_fr: string;
  label_en: string | null;
  order_index: number;
};

type PopskillsQuestion = {
  id: string;
  text: string;
  theme: number;
  options: string[];
  optionValues: string[];
  questionType: "single_choice" | "textarea";
  answerLabel?: string;
};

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
  const [backendPersonalityRows, setBackendPersonalityRows] = useState<
    BackendQuestionRow[]
  >([]);
  const [backendPopskillsRows, setBackendPopskillsRows] = useState<
    BackendQuestionRow[]
  >([]);
  const [backendPopskillsOptions, setBackendPopskillsOptions] = useState<
    Record<string, BackendOptionRow[]>
  >({});
  const didResetFirstPageRef = useRef(false);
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
  const [isLoadingFormations, setLoadingFormations] = useState(false);
  const [rdvViewMonth, setRdvViewMonth] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  );

  const t = getStudentOnboardingCopy(locale);

  const macroSteps = useMemo(
    (): { key: MacroStepKey; label: string }[] =>
      (
        [
          "personality",
          "popskills",
          "competences",
          "formations",
          "rdv",
          "validation",
        ] as MacroStepKey[]
      ).map((key) => ({ key, label: t.macro[key] })),
    [locale],
  );

  useEffect(() => {
    const next = readLocalStudentState();
    setState(next);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    writeLocalStudentState(state);
    void persistStudentState(state);
  }, [isHydrated, state]);

  useEffect(() => {
    if (!isHydrated) return;
    let alive = true;
    async function fetchQuestions() {
      const { data, error } = await supabase
        .from("assessment_questions")
        .select(
          "id, order_index, text_fr, text_en, questionnaire_key, theme_index, question_type, answer_label_fr, answer_label_en",
        )
        .in("questionnaire_key", ["personality", "popskills"])
        .eq("is_active", true)
        .order("order_index", { ascending: true });

      if (error || !data || !alive) return;
      const rows = data as BackendQuestionRow[];
      const popskillsIds = rows
        .filter((row) => row.questionnaire_key === "popskills")
        .map((row) => row.id);

      if (popskillsIds.length > 0) {
        const { data: optionRows } = await supabase
          .from("assessment_question_options")
          .select(
            "id, question_id, option_value, label_fr, label_en, order_index",
          )
          .in("question_id", popskillsIds)
          .eq("is_active", true)
          .order("order_index", { ascending: true });

        if (optionRows && alive) {
          const grouped = (optionRows as BackendOptionRow[]).reduce<
            Record<string, BackendOptionRow[]>
          >((acc, row) => {
            acc[row.question_id] = acc[row.question_id]
              ? [...acc[row.question_id], row]
              : [row];
            return acc;
          }, {});
          setBackendPopskillsOptions(grouped);
        }
      }
      setBackendPersonalityRows(
        rows.filter((row) => row.questionnaire_key === "personality"),
      );
      setBackendPopskillsRows(
        rows.filter((row) => row.questionnaire_key === "popskills"),
      );
    }
    void fetchQuestions();
    return () => {
      alive = false;
    };
  }, [isHydrated, supabase]);

  const macroCurrent = STEP_TO_MACRO[step];
  const macroIndex = macroSteps.findIndex((item) => item.key === macroCurrent);

  const personalityQuestionBank =
    backendPersonalityRows.length > 0
      ? backendPersonalityRows.map((row) => ({
          id: row.id,
          text:
            locale === "en" && row.text_en
              ? row.text_en
              : row.text_fr,
        }))
      : PERSONALITY_QUESTIONS;

  const defaultPopskillsOptions = POPSKILLS_QUESTIONS[0]?.options ?? [
    "Option 1",
    "Option 2",
    "Option 3",
    "Option 4",
  ];

  const popskillsQuestionBank: PopskillsQuestion[] =
    backendPopskillsRows.length > 0
      ? backendPopskillsRows.map((row, index) => ({
          id: row.id,
          text:
            locale === "en" && row.text_en
              ? row.text_en
              : row.text_fr,
          theme: row.theme_index ?? Math.floor(index / 4) + 1,
          options:
            backendPopskillsOptions[row.id]?.map((option) =>
              locale === "en" && option.label_en ? option.label_en : option.label_fr,
            ) ?? defaultPopskillsOptions,
          optionValues:
            backendPopskillsOptions[row.id]?.map((option) => option.option_value) ??
            ["1", "2", "3", "4"],
          questionType: row.question_type ?? "single_choice",
          answerLabel:
            locale === "en" && row.answer_label_en
              ? row.answer_label_en
              : row.answer_label_fr ?? t.yourAnswer,
        }))
      : POPSKILLS_QUESTIONS.map((question) => ({
          id: question.id,
          text: question.text,
          theme: question.theme,
          options: question.options,
          optionValues: question.options.map((_, idx) => String(idx + 1)),
          questionType: question.options.length ? "single_choice" : "textarea",
          answerLabel: t.yourAnswer,
        }));
  const popskillsThemeCount = Math.max(
    1,
    ...popskillsQuestionBank.map((question) => Math.max(1, question.theme)),
  );
  const popskillsThemeLabels = Array.from({ length: popskillsThemeCount }, (_, index) =>
    t.themeLabel(index + 1),
  );

  const personalityStart = (state.personalityPage - 1) * 5;
  const personalityQuestions = personalityQuestionBank.slice(
    personalityStart,
    personalityStart + 5,
  );
  const popskillsQuestions = popskillsQuestionBank.filter(
    (question) => question.theme === state.popskillsThemeIndex,
  );
  const isPopskillsAnswered = useCallback(
    (question: PopskillsQuestion) => {
      if (question.questionType === "textarea") {
        return Boolean(state.popskillsAnswers[question.id]?.trim());
      }
      return Boolean(state.popskillsAnswers[question.id]);
    },
    [state.popskillsAnswers],
  );
  const activePopskillsQuestion =
    popskillsQuestions.find((question) => !isPopskillsAnswered(question)) ??
    popskillsQuestions[0];

  useEffect(() => {
    if (step !== "popskills" || state.popskillsThemeIndex <= 0) return;
    if (popskillsQuestions.length > 0) return;
    if (state.popskillsThemeIndex >= popskillsThemeCount) {
      setShowPopskillsConfirm(true);
      return;
    }
    updateState({ popskillsThemeIndex: state.popskillsThemeIndex + 1 });
  }, [
    popskillsQuestions.length,
    popskillsThemeCount,
    state.popskillsThemeIndex,
    step,
  ]);

  useEffect(() => {
    if (!isHydrated) return;
    if (step !== "personality" || state.personalityPage !== 1) return;
    if (didResetFirstPageRef.current) return;

    const firstPageIds = personalityQuestionBank.slice(0, 5).map((q) => q.id);
    const nextAnswers = { ...state.personalityAnswers };
    let changed = false;
    firstPageIds.forEach((id) => {
      if (nextAnswers[id] !== undefined) {
        delete nextAnswers[id];
        changed = true;
      }
    });

    didResetFirstPageRef.current = true;
    if (changed) {
      setState((prev) => ({ ...prev, personalityAnswers: nextAnswers }));
    }
  }, [
    isHydrated,
    step,
    state.personalityPage,
    state.personalityAnswers,
    personalityQuestionBank,
  ]);

  useEffect(() => {
    if (step !== "personality" || state.personalityPage <= 0) return;
    const firstUnansweredIndex = personalityQuestions.findIndex(
      (question) => !state.personalityAnswers[question.id],
    );
    if (firstUnansweredIndex === -1) return;

    const allowedIds = new Set(
      personalityQuestions
        .slice(0, firstUnansweredIndex + 1)
        .map((question) => question.id),
    );

    const nextAnswers = { ...state.personalityAnswers };
    let changed = false;
    personalityQuestions.forEach((question) => {
      if (!allowedIds.has(question.id) && nextAnswers[question.id] !== undefined) {
        delete nextAnswers[question.id];
        changed = true;
      }
    });

    if (changed) {
      setState((prev) => ({ ...prev, personalityAnswers: nextAnswers }));
    }
  }, [step, state.personalityPage, personalityQuestions, state.personalityAnswers]);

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
    if (step === "personality") {
      if (state.personalityPage === 0) return true;
      return personalityQuestions.every((question) => Boolean(state.personalityAnswers[question.id]));
    }
    if (step === "popskills") {
      if (state.popskillsThemeIndex === 0) return true;
      if (!activePopskillsQuestion) return false;
      return isPopskillsAnswered(activePopskillsQuestion);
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
      return Boolean(state.rdvDate && state.rdvTime && state.rdvPhone);
    }
    return true;
  }, [
    activePopskillsQuestion,
    isUploadingCv,
    isPopskillsAnswered,
    personalityQuestions,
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
        const {
          data: { user },
        } = await supabase.auth.getUser();
        const sessionId = user?.id;

        if (sessionId) {
          const { data, error } = await supabase.functions.invoke(
            "compute-personality",
            {
              body: {
                sessionId,
                locale,
                answers: state.personalityAnswers,
              },
            },
          );

          if (!error && data) {
            const result = data as {
              typeCode?: string;
              summaryText?: string;
            };
            updateState({
              personalityType: result.typeCode ?? t.defaultPersonalityType,
              personalitySummary: result.summaryText ?? t.defaultPersonalitySummary,
            });
          } else {
            updateState({
              personalityType: t.defaultPersonalityType,
              personalitySummary: t.defaultPersonalitySummary,
            });
          }
        } else {
          updateState({
            personalityType: t.defaultPersonalityType,
            personalitySummary: t.defaultPersonalitySummary,
          });
        }
      } finally {
        setComputingPersonality(false);
      }
    }

    if (step === "popskills") {
      if (state.popskillsThemeIndex === 0) {
        updateState({
          popskillsThemeIndex: 1,
          popskillsAnswers: {},
        });
        return;
      }
      if (popskillsQuestions.some((question) => !isPopskillsAnswered(question))) {
        return;
      }
      if (state.popskillsThemeIndex < popskillsThemeCount) {
        updateState({ popskillsThemeIndex: state.popskillsThemeIndex + 1 });
        return;
      }
      setShowPopskillsConfirm(true);
      return;
    }

    if (step === "validation") {
      updateState({ completedAt: new Date().toISOString() });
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

    const next = NEXT_STEP[step];
    if (next) goTo(next);
  }

  async function finalizePopskillsAndContinue() {
    const scores = scorePopskills(state.popskillsAnswers);
    updateState({ softSkillScores: scores });
    setAiLoading(true);
    try {
      const response = await fetch("/api/onboarding/ai-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locale,
          scores,
          personalityType: state.personalityType,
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
    goTo("popskills-result");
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
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setCvUploadError(t.cvErrors.unauthenticated);
        return;
      }

      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const path = `${user.id}/${Date.now()}-${safeName}`;
      const { error } = await supabase.storage
        .from("onboarding-cvs")
        .upload(path, file, {
          cacheControl: "3600",
          upsert: false,
          contentType: file.type || "application/octet-stream",
        });

      if (error) {
        const bucketMissing =
          error.message.toLowerCase().includes("bucket not found") ||
          error.message.toLowerCase().includes("not found");
        if (bucketMissing) {
          updateState({
            cvFilePath: `local-test/${safeName}`,
            cvFileName: file.name,
            cvPublicUrl: null,
            cvInsights: DEFAULT_CV_INSIGHTS,
          });
          setCvUploadError(null);
          return;
        }
        setCvUploadError(error.message);
        return;
      }

      const { data: publicData } = supabase.storage
        .from("onboarding-cvs")
        .getPublicUrl(path);

      const { data: extracted, error: extractError } = await supabase.functions.invoke(
        "extract-cv-profile",
        {
          body: {
            cvPath: path,
            cvPublicUrl: publicData.publicUrl,
            locale,
          },
        },
      );

      if (extractError) {
        setCvUploadError(extractError.message);
        return;
      }

      const parsedInsights =
        extracted && typeof extracted === "object" && "technicalSkills" in extracted
          ? (extracted as CvInsights)
          : DEFAULT_CV_INSIGHTS;

      updateState({
        cvFilePath: path,
        cvFileName: file.name,
        cvPublicUrl: publicData.publicUrl,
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
    setDialogSkillsCsv(insights.technicalSkills.join(", "));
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
      const technicalSkills = dialogSkillsCsv.split(",").map((item) => item.trim()).filter(Boolean);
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
    if (step === "personality" && state.personalityPage > 1) {
      updateState({ personalityPage: state.personalityPage - 1 });
      return;
    }
    if (step === "popskills" && state.popskillsThemeIndex > 1) {
      updateState({ popskillsThemeIndex: state.popskillsThemeIndex - 1 });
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
          <div className="h-[436px] w-full max-w-[743px] rounded-3xl bg-white p-10 shadow-[0_20px_60px_rgba(15,23,42,0.18)]">
            <div className="flex h-full flex-col gap-6">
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

              <div className="mt-1 flex items-start justify-between gap-2">
                {t.welcome.steps.map((item, idx) => (
                  <div key={item.index} className="flex min-w-0 flex-1 items-start gap-2">
                    <div className="flex min-w-0 flex-1 flex-col items-center text-center">
                      <div className="relative flex w-full items-center justify-center">
                        {idx > 0 ? (
                          <span className="absolute -left-[52%] top-1/2 h-px w-[52%] -translate-y-1/2 bg-[#CFE3EF]" />
                        ) : null}
                        {idx < t.welcome.steps.length - 1 ? (
                          <span className="absolute -right-[52%] top-1/2 h-px w-[52%] -translate-y-1/2 bg-[#CFE3EF]" />
                        ) : null}
                        <span className="z-10 inline-flex size-8 items-center justify-center rounded-full bg-[linear-gradient(135deg,#14415E_0%,#1A6FA3_100%)] text-white">
                          <span className={`${onest.className} text-[10px] leading-[15px]`}>
                            {item.index}
                          </span>
                        </span>
                      </div>
                      <p className="mt-3 text-sm font-medium leading-[143%] text-[#1E293B]">
                        {item.title}
                      </p>
                      <p className="mt-1 text-xs leading-[134%] text-[#64748B]">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-auto flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => goTo("personality")}
                  className="rounded-full border border-[#E2E8F0] px-6 py-3 text-base font-medium leading-6 text-[#334155]"
                >
                  {t.welcome.skip}
                </button>
                <button
                  type="button"
                  onClick={() => goTo("personality")}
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

      const firstUnansweredIndex = personalityQuestions.findIndex(
        (question) => !state.personalityAnswers[question.id],
      );

      return (
        <div className="flex w-full flex-col gap-4">
          <div className="flex flex-col gap-[10px]">
            {personalityQuestions.map((question, questionIndex) => {
              const isLocked =
                firstUnansweredIndex !== -1 && questionIndex > firstUnansweredIndex;

              return (
                <div
                  key={question.id}
                className={`flex min-h-[96px] flex-col gap-4 rounded-2xl border border-[#E2E8F0] px-3 py-3 transition ${
                    isLocked ? "opacity-45 blur-[0.4px]" : ""
                  }`}
                >
                  <p
                    className={`${urbanist.className} text-[15px] font-medium leading-[145%] text-[#18181B]`}
                  >
                    {question.text}
                  </p>
                  <div className="flex h-8 items-center justify-between">
                    <span
                      className={`${urbanist.className} text-[15px] font-medium leading-[145%] text-[#18181B]`}
                    >
                      {t.likertAgree}
                    </span>
                    <div className="flex items-center gap-5">
                      {Array.from({ length: 7 }, (_, idx) => idx + 1).map((value) => (
                        <button
                          key={value}
                          type="button"
                          disabled={isLocked}
                          onClick={() =>
                            updateState({
                              personalityAnswers: {
                                ...state.personalityAnswers,
                                [question.id]: value,
                              },
                            })
                          }
                          className={`relative rounded-full border-[3px] transition ${
                            state.personalityAnswers[question.id] === value
                              ? "border-[#2399D4] bg-[#2399D4]"
                              : "border-[#CBD5E1] bg-transparent"
                          } ${
                            value === 1 || value === 7
                              ? "size-8"
                              : value === 2 || value === 6
                                ? "size-7"
                                : value === 3 || value === 5
                                  ? "size-6"
                                  : "size-4"
                          }`}
                          aria-label={t.responseAria(value)}
                        >
                          {state.personalityAnswers[question.id] === value ? (
                            <span className="absolute inset-0 m-auto size-2 rounded-full bg-white" />
                          ) : null}
                        </button>
                      ))}
                    </div>
                    <span
                      className={`${urbanist.className} text-[15px] font-medium leading-[145%] text-[#18181B]`}
                    >
                      {t.likertDisagree}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={handleBack}
              className={`${urbanist.className} inline-flex h-[48px] w-[96px] items-center justify-center gap-2 rounded-full border border-[#DEDEE0] bg-white px-4 py-3 text-[15px] font-medium leading-6 text-[#18181B]`}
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
      );
    }

    if (step === "personality-result") {
      return (
        <div className={`${urbanist.className} flex h-[520px] w-full flex-col gap-6`}>
          <h2 className="text-center text-2xl font-bold leading-[134%] text-[#1E293B]">
            {t.personalityResultTitle}
          </h2>
          <div className="flex h-[390px] w-full flex-col gap-5 rounded-3xl bg-[#F8FAFC] p-6">
            <p className="text-center text-base font-semibold leading-[150%] text-[#18181B]">
              {t.personalityResultYourType}
            </p>
            <p className="text-center text-[48px] font-bold leading-[110%] text-[#E600A9]">
              {state.personalityType || t.defaultPersonalityType}
            </p>
            <p className="text-base font-medium leading-[150%] text-[#52525B]">
              {state.personalitySummary || t.defaultPersonalitySummary}
            </p>
          </div>
        </div>
      );
    }

    if (step === "popskills") {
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
                {t.stepPill(2, 6)}
              </span>
              <h2 className="text-2xl font-bold leading-[134%] text-[#18181B]">
                {t.popskillsIntro.title}
              </h2>
              <p className="text-base leading-[150%] text-[#71717A]">
                {t.popskillsIntro.body}
              </p>
            </div>
            </div>
          </div>
        );
      }
      return (
        <div className="mx-auto flex w-full max-w-[740px] flex-col gap-5 rounded-3xl bg-white p-8 shadow-[0_0_1px_rgba(15,23,42,0.15),0_1px_2px_rgba(15,23,42,0.12),0_2px_4px_rgba(15,23,42,0.1)]">
          {activePopskillsQuestion ? (
            <div className="flex flex-1 flex-col gap-4">
              <p className={`${urbanist.className} text-[18px] font-semibold leading-[155%] text-[#18181B]`}>
                {activePopskillsQuestion.text}
              </p>
              {activePopskillsQuestion.questionType === "textarea" ? (
                <div className="flex flex-col gap-2">
                  <label className={`${urbanist.className} text-sm font-medium text-[#52525B]`}>
                    {activePopskillsQuestion.answerLabel ?? t.yourAnswer}
                  </label>
                  <textarea
                    value={state.popskillsAnswers[activePopskillsQuestion.id] ?? ""}
                    onChange={(event) =>
                      updateState({
                        popskillsAnswers: {
                          ...state.popskillsAnswers,
                          [activePopskillsQuestion.id]: event.target.value,
                        },
                      })
                    }
                    placeholder={t.textareaPlaceholder}
                    className={`${urbanist.className} min-h-[180px] w-full rounded-[8px] border border-[#CBD5E1] bg-[#F8FAFC] px-4 py-3 text-sm text-[#18181B] outline-none focus:border-[#2399D4]`}
                  />
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {activePopskillsQuestion.options.map((option, idx) => {
                    const optionValue =
                      activePopskillsQuestion.optionValues?.[idx] ?? String(idx + 1);
                    const checked =
                      state.popskillsAnswers[activePopskillsQuestion.id] === optionValue;
                    return (
                      <label
                        key={`${activePopskillsQuestion.id}-${optionValue}`}
                        className={`flex h-[52px] w-full items-center gap-3 rounded-[8px] border border-t px-4 py-3 transition md:w-[660px] ${checked ? "border-[#14415E]" : "border-[#CBD5E1]"}`}
                      >
                        <input
                          type="radio"
                          checked={checked}
                          onChange={() =>
                            updateState({
                              popskillsAnswers: {
                                ...state.popskillsAnswers,
                                [activePopskillsQuestion.id]: optionValue,
                              },
                            })
                          }
                          className="h-4 w-4 accent-[#14415E]"
                        />
                        <span className={`${urbanist.className} text-[15px] font-medium leading-[150%] tracking-[0%] text-[#18181B]`}>
                          {option}
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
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
        <div className={`${urbanist.className} mx-auto flex h-[548px] w-full max-w-[796px] flex-col gap-6 rounded-3xl bg-white p-10 shadow`}>
          <div className="space-y-1 text-center">
            <h2 className="text-2xl font-bold leading-[134%] text-[#18181B]">
              {t.popskillsResultTitle}
            </h2>
            <p className="text-base font-medium leading-[150%] text-[#52525B]">
              {t.popskillsResultSubtitle}
            </p>
          </div>
          <div className="mx-auto flex h-[296px] w-full max-w-[716px] flex-col gap-3 rounded-3xl bg-[#F8FAFC] p-6">
            {resultItems.map((item) => (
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
          <p className="text-base font-medium leading-[150%] text-[#52525B]">
            {t.popskillsResultBlurb}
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
      return (
        <div className={`${urbanist.className} mx-auto w-full max-w-[760px] rounded-3xl bg-white p-8 shadow-[0_0_1px_rgba(15,23,42,0.15),0_1px_2px_rgba(15,23,42,0.12),0_2px_4px_rgba(15,23,42,0.1)]`}>
          <h2 className="mb-6 text-center text-2xl font-bold leading-[134%] text-[#18181B]">
            {t.competencesReviewTitle}
          </h2>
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
        <div className={`${urbanist.className} mx-auto w-full max-w-[760px] rounded-3xl bg-white p-8`}>
          <div className="mb-6 space-y-2 text-center">
            <h2 className="text-2xl font-bold leading-[134%] text-[#18181B]">{t.formationsListTitle}</h2>
            <p className="text-base font-bold leading-[150%] text-[#475569]">
              {t.formationsListSubtitle}
            </p>
          </div>
          {isLoadingFormations ? (
            <p className="text-center text-sm text-[#64748B]">{t.loadingFormations}</p>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              {(recommendedFormations.length
                ? recommendedFormations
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

      const TIME_SLOTS = [
        "09:00",
        "09:30",
        "10:00",
        "10:30",
        "11:00",
        "11:30",
        "14:00",
        "14:30",
        "15:00",
        "15:30",
        "16:00",
        "16:30",
      ];

      return (
        <div className={`${urbanist.className} w-full`}>
          <div className="flex flex-col gap-8 overflow-hidden rounded-[28px] bg-white p-6 shadow-[0_0_1px_rgba(15,23,42,0.12),0_8px_24px_rgba(15,23,42,0.08)] md:flex-row md:gap-10 md:p-10">
            <div className="flex flex-1 flex-col justify-between gap-8 border-[#E8EFF5] pb-4 md:border-r md:pr-10 md:pb-0">
              <div>
                <div className="mb-6">
                  <Image
                    src="/assets/auth/logos/popskilllogo.svg"
                    alt="PopSkills"
                    width={120}
                    height={32}
                    className="h-8 w-auto"
                  />
                </div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#64748B]">
                  {t.rdvBrandLabel}
                </p>
                <h2 className="mt-2 text-2xl font-bold leading-tight text-[#0F172A]">{t.rdvFormTitle}</h2>
                <div className="mt-6 space-y-3">
                  <div className="flex items-center gap-2 text-sm text-[#334155]">
                    <svg
                      className="size-4 shrink-0 text-[#14415F]"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      aria-hidden
                    >
                      <circle cx="12" cy="12" r="9" />
                      <path d="M12 7v5l3 2" strokeLinecap="round" />
                    </svg>
                    <span>{t.rdvDuration}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-[#334155]">
                    <svg
                      className="size-4 shrink-0 text-[#14415F]"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      aria-hidden
                    >
                      <rect x="2" y="7" width="15" height="10" rx="2" />
                      <path d="M17 11l5-3v8l-5-3" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span>{t.rdvVisio}</span>
                  </div>
                </div>
                <p className="mt-6 text-sm leading-relaxed text-[#475569]">{t.rdvDescription}</p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F1F5F9] pt-4 text-xs">
                <button type="button" className="text-[#0284C7] hover:underline">
                  {t.rdvCookieSettings}
                </button>
                <button type="button" className="text-[#0284C7] hover:underline">
                  {t.rdvReportAbuse}
                </button>
              </div>
            </div>

            <div className="flex flex-1 flex-col gap-5">
              <h3 className="text-lg font-bold text-[#0F172A]">{t.rdvScheduleTitle}</h3>

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => shiftMonth(-1)}
                  className="inline-flex size-9 items-center justify-center rounded-full text-[#14415F] hover:bg-[#F1F5F9]"
                  aria-label={locale === "fr" ? "Mois précédent" : "Previous month"}
                >
                  <svg width="8" height="14" viewBox="0 0 8 14" fill="none" aria-hidden>
                    <path
                      d="M7 1L1 7l6 6"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
                <span className="min-w-0 flex-1 text-center text-base font-semibold capitalize text-[#0F172A]">
                  {monthLabel}
                </span>
                <button
                  type="button"
                  onClick={() => shiftMonth(1)}
                  className="inline-flex size-9 items-center justify-center rounded-full text-[#14415F] hover:bg-[#F1F5F9]"
                  aria-label={locale === "fr" ? "Mois suivant" : "Next month"}
                >
                  <svg width="8" height="14" viewBox="0 0 8 14" fill="none" aria-hidden>
                    <path
                      d="M1 1l6 6-6 6"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>

              <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold uppercase tracking-wide text-[#94A3B8]">
                {t.rdvWeekdays.map((d) => (
                  <span key={d}>{d}</span>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1.5">
                {cells.map((cell, idx) =>
                  cell === null ? (
                    <span key={`empty-${idx}`} className="aspect-square min-h-[2rem]" />
                  ) : (
                    <button
                      key={cell}
                      type="button"
                      onClick={() => selectDay(cell)}
                      className={`flex aspect-square min-h-[2rem] items-center justify-center rounded-full text-sm font-medium transition ${
                        isSelectedDay(cell)
                          ? "bg-[#14415F] text-white shadow-sm"
                          : "text-[#334155] hover:bg-[#E0F2FE]"
                      }`}
                    >
                      {cell}
                    </button>
                  ),
                )}
              </div>

              <label className="flex flex-col gap-1.5 text-sm text-[#334155]">
                <span className="flex items-center gap-2 font-medium text-[#0F172A]">
                  <svg
                    className="size-4 text-[#14415F]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden
                  >
                    <circle cx="12" cy="12" r="10" />
                    <path d="M2 12h20M12 2a15 15 0 0 1 0 20" />
                  </svg>
                  {t.rdvTimezoneLabel}
                </span>
                <select
                  className="h-11 w-full rounded-xl border border-[#CBD5E1] bg-white px-3 text-sm text-[#0F172A]"
                  defaultValue="Europe/Paris"
                >
                  <option value="Europe/Paris">Europe/Paris (CET)</option>
                  <option value="Europe/London">Europe/London (GMT)</option>
                  <option value="UTC">UTC</option>
                </select>
              </label>

              <div>
                <p className="mb-2 text-xs font-medium text-[#64748B]">
                  {locale === "fr" ? "Créneaux" : "Time slots"}
                </p>
                <div className="flex flex-wrap gap-2">
                  {TIME_SLOTS.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => updateState({ rdvTime: slot })}
                      className={`rounded-full border px-3 py-1.5 text-sm font-medium transition ${
                        state.rdvTime === slot
                          ? "border-[#14415F] bg-[#14415F] text-white"
                          : "border-[#CBD5E1] bg-white text-[#334155] hover:border-[#94A3B8]"
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-medium text-[#0F172A]">{t.rdvPhoneLabel}</span>
                <input
                  value={state.rdvPhone}
                  onChange={(event) => updateState({ rdvPhone: event.target.value })}
                  placeholder={t.rdvPhonePlaceholder}
                  className="h-11 rounded-xl border border-[#CBD5E1] px-3 text-sm text-[#0F172A] outline-none ring-[#14415F] focus:ring-2"
                />
              </label>

              <button
                type="button"
                className="self-start rounded-full border border-[#CBD5E1] bg-white px-4 py-2 text-sm font-medium text-[#475569] hover:bg-[#F8FAFC]"
              >
                {t.rdvTroubleshoot}
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (step === "validation") {
      const selectedFormation = FORMATIONS.find((item) => item.id === state.selectedFormationId);
      return (
        <div className="space-y-4">
          <h2 className="text-3xl font-bold text-[#0F172A]">{t.recapTitle}</h2>
          <div className="rounded-2xl border border-[#E2E8F0] p-4 text-sm text-[#334155]">
            <p className="font-semibold text-[#0F172A]">{t.recapPhone}</p>
            <p>
              {state.rdvDate ?? "--"} {t.atTime} {state.rdvTime ?? "--"}
            </p>
            <p>{state.rdvPhone || "--"}</p>
          </div>
          <div className="rounded-2xl border border-[#E2E8F0] p-4 text-sm text-[#334155]">
            <p className="font-semibold text-[#0F172A]">{t.recapFormation}</p>
            <p>{selectedFormation?.title ?? "--"}</p>
          </div>
          <div className="rounded-2xl border border-[#E2E8F0] p-4 text-sm text-[#334155]">
            <p className="font-semibold text-[#0F172A]">{t.recapSkills}</p>
            <p>{state.competences.join(", ") || "--"}</p>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-3">
        <h2 className="text-3xl font-bold text-[#0F172A]">{t.preparationTitle}</h2>
        <p className="text-[#475569]">{t.preparationBody}</p>
      </div>
    );
  }

  return (
    step === "welcome" ? (
      <main className="min-h-screen bg-[#DCE7F1]">
        {content()}
      </main>
    ) : (
    <main className="min-h-screen bg-[#DCE7F1] pb-28">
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
      <div
        className={`flex w-full flex-col items-center ${
          step === "popskills" && state.popskillsThemeIndex > 0
            ? "min-h-[calc(100vh-150px)] justify-center"
            : ""
        }`}
      >
        {step === "personality" && state.personalityPage > 0 ? (
          <div className="h-[55px] w-full bg-white px-8">
            <div className="mx-auto flex h-full w-full max-w-[1440px] items-center justify-center gap-3">
              <div className="h-2 w-[670.4px] rounded-[44739200px] bg-[#E2E8F0]">
                <div
                  className="h-2 rounded-[44739200px] bg-[#2399D4]"
                  style={{ width: `${(state.personalityPage / PERSONALITY_TOTAL_PAGES) * 100}%` }}
                />
              </div>
              <span className={`${urbanist.className} text-sm font-medium leading-[143%] text-[#18181B]`}>
                {t.stepProgress(state.personalityPage, PERSONALITY_TOTAL_PAGES)}
              </span>
            </div>
          </div>
        ) : null}
        {step === "popskills" && state.popskillsThemeIndex > 0 ? (
          <div className="h-[55px] w-full bg-white px-8">
            <div className="mx-auto flex h-full w-full max-w-[1440px] items-center gap-4">
              {popskillsThemeLabels.map((label, index) => {
                const themeNumber = index + 1;
                const isPast = state.popskillsThemeIndex > themeNumber;
                const isCurrent = state.popskillsThemeIndex === themeNumber;
                return (
                  <div key={label} className="flex w-full max-w-[251.4px] flex-1 flex-col gap-1">
                    <div className="h-[3px] w-full rounded-[16777200px] bg-[#E2E8F0]">
                      <div
                        className="h-[3px] rounded-[16777200px]"
                        style={{
                          width: isPast ? "100%" : isCurrent ? "25%" : "0%",
                          background:
                            "linear-gradient(90deg, #14415E 0%, #1A6FA3 100%)",
                        }}
                      />
                    </div>
                    <span
                      className={`${urbanist.className} text-xs font-medium leading-[134%] text-[#334155]`}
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
          className={`w-full ${
            step === "popskills" && state.popskillsThemeIndex > 0
              ? "flex flex-1 items-center justify-center"
              : step === "rdv"
                ? "flex flex-1 items-center justify-center min-h-[calc(100vh-200px)]"
              : (step === "formations" && state.formationsPage === 0)
                ? "flex flex-1 items-center justify-center"
              : ""
          }`}
        >
          <div
            className={`${
              step === "personality" && state.personalityPage > 0
                ? "mt-2"
                : step === "popskills" && state.popskillsThemeIndex > 0
                  ? "mt-0"
                  : (step === "formations" && state.formationsPage === 0) || step === "rdv"
                    ? "mt-0"
                  : "mt-16"
            } mx-auto w-full ${
              step === "popskills" && state.popskillsThemeIndex === 0
                ? "max-w-[796px] border-0 bg-transparent p-0 shadow-none"
                : (step === "formations" && state.formationsPage === 0)
                  ? "max-w-[796px] border-0 bg-transparent p-0 shadow-none"
                  : step === "rdv"
                    ? "max-w-[1140px] w-full border-0 bg-transparent p-0 px-4 shadow-none"
                : step === "personality" && state.personalityPage === 0
                  ? "max-w-[796px] rounded-3xl border border-[#E2E8F0] bg-white p-0 shadow"
                  : step === "personality"
                    ? "max-w-[796px] rounded-3xl border border-[#E2E8F0] bg-white p-10 shadow"
                    : step === "personality-result"
                      ? "max-w-[796px] rounded-3xl border border-[#E2E8F0] bg-white p-10 shadow"
                      : step === "popskills-result"
                        ? "max-w-[796px] border-0 bg-transparent p-0 shadow-none"
                      : step === "popskills"
                        ? "max-w-[796px] border-0 bg-transparent p-0 shadow-none"
                        : step === "competences"
                          ? "max-w-[796px] border-0 bg-transparent p-0 shadow-none"
                          : step === "formations"
                            ? "max-w-[796px] border-0 bg-transparent p-0 shadow-none"
                        : "max-w-3xl rounded-3xl border border-[#E2E8F0] bg-white p-8 shadow"
            }`}
          >
            {content()}
          </div>
        </div>
      </div>
      {!(step === "personality" && state.personalityPage > 0) &&
      !(step === "popskills" && state.popskillsThemeIndex > 0) &&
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
                <input
                  value={dialogSkillText}
                  onChange={(event) => setDialogSkillText(event.target.value)}
                  placeholder={t.dialog.placeholderSkill}
                  className="h-11 w-full rounded-xl border border-[#CBD5E1] px-3"
                />
              ) : null}

              {dialogMode === "skill-edit" ? (
                <textarea
                  value={dialogSkillsCsv}
                  onChange={(event) => setDialogSkillsCsv(event.target.value)}
                  placeholder={t.dialog.placeholderSkillsCsv}
                  className="min-h-[100px] w-full rounded-xl border border-[#CBD5E1] p-3"
                />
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
      {step === "popskills" && state.popskillsThemeIndex === popskillsThemeCount && showPopskillsConfirm ? (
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
                onClick={() => void finalizePopskillsAndContinue()}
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
