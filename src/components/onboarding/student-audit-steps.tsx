"use client";

import { Urbanist } from "next/font/google";
import {
  AUDIT_AVAILABILITY,
  AUDIT_CAREER,
  AUDIT_CONFIANCE,
  AUDIT_ENVIRONMENT,
  AUDIT_PROFILE,
  AUDIT_REFERENTIAL,
  AUDIT_SECTORS,
  AUDIT_SOFT_SKILLS,
  AUDIT_TOTAL_STEPS,
  AUDIT_VALUES,
  localizeLabel,
} from "@/lib/assessments/candidate-audit-data";
import { AUDIT_STEP_NUMBER } from "@/lib/onboarding/data";
import type {
  Locale,
  MatchBreakdown,
  MatchExplanation,
  SectorFitSummary,
  SoftSkillScore,
  StudentOnboardingState,
  StudentStepKey,
} from "@/lib/onboarding/types";

import { ONBOARDING_STEP_CARD } from "@/components/onboarding/onboarding-layout";
import { ValuesRankingCards } from "@/components/onboarding/values-ranking-cards";

const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

type AuditCopy = {
  back: string;
  continue: string;
  stepPill: (n: number, total: number) => string;
  questionProgress: (page: number, total: number) => string;
  resultatsTitle: string;
  resultatsSubtitle: string;
  dominantSoftSkills: string;
  compatibleSectors: string;
  recommendedJobs: string;
  globalScore: string;
  whyMatch: string;
  breakdown: {
    softSkills: string;
    values: string;
    environment: string;
    sector: string;
    motivation: string;
    culture: string;
  };
  familyScores: string;
  compatibleEnterprises: string;
  otherSectorLabel: string;
  otherSectorPlaceholder: string;
  valuesPickError: string;
  valuesRankError: string;
  profileRequired: string;
  sectorsRequired: string;
};

type Props = {
  locale: Locale;
  step: StudentStepKey;
  state: StudentOnboardingState;
  copy: AuditCopy;
  sectorFits: SectorFitSummary[];
  softSkillScores: SoftSkillScore[];
  recommendedJobs: string[];
  onUpdate: (patch: Partial<StudentOnboardingState>) => void;
};

function AuditCard({
  stepNum,
  title,
  children,
  copy,
}: {
  stepNum: number;
  title: string;
  children: React.ReactNode;
  copy: AuditCopy;
}) {
  return (
    <div className={`${urbanist.className} ${ONBOARDING_STEP_CARD}`}>
      <div className="space-y-2">
        <span className="inline-flex h-[21px] w-fit items-center rounded-[888px] bg-[#FF30B414] px-3 text-[10px] font-bold uppercase leading-[15px] tracking-[0.6px] text-[#FF30B4]">
          {copy.stepPill(stepNum, AUDIT_TOTAL_STEPS)}
        </span>
        <h2 className="text-2xl font-bold leading-[134%] text-[#18181B]">{title}</h2>
      </div>
      {children}
    </div>
  );
}

function fieldClass() {
  return "box-border h-[44px] w-full rounded-[12px] border border-[#E2E8F0] bg-[#F4F4F5] p-3 text-sm text-[#18181B] outline-none focus:border-[#14415F] focus:ring-2 focus:ring-[#14415F]/20";
}

export function StudentAuditSteps({
  locale,
  step,
  state,
  copy,
  sectorFits,
  softSkillScores,
  recommendedJobs,
  onUpdate,
}: Props) {
  const stepNum = AUDIT_STEP_NUMBER[step] ?? 1;

  if (step === "profil") {
    const p = state.candidateProfile;
    return (
      <AuditCard
        stepNum={1}
        title={locale === "en" ? AUDIT_PROFILE.titleEn : AUDIT_PROFILE.titleFr}
        copy={copy}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-[#334155]">
              {locale === "fr" ? "Prénom" : "First name"}
            </span>
            <input
              className={fieldClass()}
              value={p.firstName}
              onChange={(e) =>
                onUpdate({ candidateProfile: { ...p, firstName: e.target.value } })
              }
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-[#334155]">
              {locale === "fr" ? "Nom" : "Last name"}
            </span>
            <input
              className={fieldClass()}
              value={p.lastName}
              onChange={(e) =>
                onUpdate({ candidateProfile: { ...p, lastName: e.target.value } })
              }
            />
          </label>
          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className="text-sm font-medium text-[#334155]">Email</span>
            <input
              type="email"
              className={fieldClass()}
              value={p.email}
              onChange={(e) =>
                onUpdate({ candidateProfile: { ...p, email: e.target.value } })
              }
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-[#334155]">
              {locale === "fr" ? "Téléphone" : "Phone"}
            </span>
            <input
              className={fieldClass()}
              value={p.phone}
              onChange={(e) =>
                onUpdate({ candidateProfile: { ...p, phone: e.target.value } })
              }
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-[#334155]">
              {locale === "fr" ? "Ville" : "City"}
            </span>
            <input
              className={fieldClass()}
              value={p.city}
              onChange={(e) =>
                onUpdate({ candidateProfile: { ...p, city: e.target.value } })
              }
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-[#334155]">
              {locale === "fr" ? "Niveau d'études" : "Education level"}
            </span>
            <select
              className={fieldClass()}
              value={p.educationLevel}
              onChange={(e) =>
                onUpdate({ candidateProfile: { ...p, educationLevel: e.target.value } })
              }
            >
              <option value="">{locale === "fr" ? "Choisir" : "Select"}</option>
              {AUDIT_PROFILE.educationLevels.map((lvl) => (
                <option key={lvl.id} value={lvl.id}>
                  {localizeLabel(lvl, locale)}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className="text-sm font-medium text-[#334155]">
              {locale === "fr" ? "Situation actuelle" : "Current situation"}
            </span>
            <div className="flex flex-wrap gap-2">
              {AUDIT_PROFILE.currentSituations.map((sit) => {
                const active = p.currentSituation === sit.id;
                return (
                  <button
                    key={sit.id}
                    type="button"
                    onClick={() =>
                      onUpdate({ candidateProfile: { ...p, currentSituation: sit.id } })
                    }
                    className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                      active
                        ? "border-[#14415F] bg-[#14415F] text-white"
                        : "border-[#CBD5E1] text-[#334155]"
                    }`}
                  >
                    {localizeLabel(sit, locale)}
                  </button>
                );
              })}
            </div>
          </label>
        </div>
      </AuditCard>
    );
  }

  if (step === "secteurs") {
    return (
      <AuditCard
        stepNum={2}
        title={locale === "en" ? AUDIT_SECTORS.titleEn : AUDIT_SECTORS.titleFr}
        copy={copy}
      >
        <p className="text-base text-[#71717A]">
          {locale === "en" ? AUDIT_SECTORS.subtitleEn : AUDIT_SECTORS.subtitleFr}
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          {AUDIT_SECTORS.sectors.map((sector) => {
            const checked = state.selectedSectors.includes(sector.id);
            return (
              <label
                key={sector.id}
                className={`flex min-h-[48px] cursor-pointer items-center gap-3 rounded-[8px] border px-4 py-3 ${
                  checked ? "border-[#14415F] bg-[#F0F7FB]" : "border-[#CBD5E1]"
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => {
                    const next = checked
                      ? state.selectedSectors.filter((id) => id !== sector.id)
                      : [...state.selectedSectors, sector.id];
                    onUpdate({ selectedSectors: next });
                  }}
                  className="h-4 w-4 accent-[#14415F]"
                />
                <span className="text-sm font-medium text-[#18181B]">
                  {localizeLabel(sector, locale)}
                </span>
              </label>
            );
          })}
        </div>
        {state.selectedSectors.includes("autre") ? (
          <label className="mt-2 flex flex-col gap-2">
            <span className="text-sm font-medium text-[#18181B]">{copy.otherSectorLabel}</span>
            <input
              type="text"
              value={state.otherSectorLabel}
              onChange={(e) => onUpdate({ otherSectorLabel: e.target.value })}
              placeholder={copy.otherSectorPlaceholder}
              className="box-border h-[44px] w-full rounded-[12px] border border-[#E2E8F0] bg-[#F4F4F5] p-3 text-sm text-[#18181B] outline-none focus:border-[#14415F] focus:ring-2 focus:ring-[#14415F]/20"
            />
          </label>
        ) : null}
      </AuditCard>
    );
  }

  if (step === "environnement") {
    const qIndex = Math.min(
      Math.max(0, state.environmentPage),
      AUDIT_ENVIRONMENT.questions.length - 1,
    );
    const q = AUDIT_ENVIRONMENT.questions[qIndex]!;

    return (
      <AuditCard
        stepNum={3}
        title={locale === "en" ? AUDIT_ENVIRONMENT.titleEn : AUDIT_ENVIRONMENT.titleFr}
        copy={copy}
      >
        <p className="text-sm font-medium text-[#71717A]">
          {copy.questionProgress(qIndex + 1, AUDIT_ENVIRONMENT.questions.length)}
        </p>
        <div className="space-y-3">
          <p className="text-base font-semibold text-[#18181B]">
            {locale === "en" ? q.textEn : q.textFr}
          </p>
          <div className="flex flex-col gap-2">
            {q.options.map((opt) => {
              const checked = state.environmentAnswers[q.id] === opt.key;
              return (
                <label
                  key={opt.key}
                  className={`flex min-h-[48px] items-center gap-3 rounded-[8px] border px-4 py-3 ${
                    checked ? "border-[#14415F]" : "border-[#CBD5E1]"
                  }`}
                >
                  <input
                    type="radio"
                    name={q.id}
                    checked={checked}
                    onChange={() =>
                      onUpdate({
                        environmentAnswers: {
                          ...state.environmentAnswers,
                          [q.id]: opt.key!,
                        },
                      })
                    }
                    className="h-4 w-4 accent-[#14415F]"
                  />
                  <span className="text-sm font-medium text-[#18181B]">
                    {localizeLabel(opt, locale)}
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      </AuditCard>
    );
  }

  if (step === "valeurs") {
    const pickPhase = state.valuesPage === 0;
    const orderedValues =
      !pickPhase && state.rankedTopValues.length === state.selectedValues.length
        ? state.rankedTopValues
        : [...state.selectedValues];

    return (
      <AuditCard
        stepNum={4}
        title={locale === "en" ? AUDIT_VALUES.titleEn : AUDIT_VALUES.titleFr}
        copy={copy}
      >
        <p className="text-base text-[#71717A]">
          {pickPhase
            ? locale === "en"
              ? AUDIT_VALUES.pickHintEn
              : AUDIT_VALUES.pickHintFr
            : locale === "en"
              ? AUDIT_VALUES.rankHintEn
              : AUDIT_VALUES.rankHintFr}
        </p>
        {pickPhase ? (
          <p className="text-sm font-semibold text-[#14415F]">
            {state.selectedValues.length}/{AUDIT_VALUES.pickCount}
            {locale === "en" ? " selected" : " sélectionnées"}
          </p>
        ) : null}
        {pickPhase ? (
          <div className="grid gap-2 sm:grid-cols-2">
            {AUDIT_VALUES.values.map((val) => {
              const checked = state.selectedValues.includes(val.id);
              const disabled =
                !checked && state.selectedValues.length >= AUDIT_VALUES.pickCount;
              return (
                <label
                  key={val.id}
                  className={`flex min-h-[44px] items-center gap-3 rounded-[8px] border px-4 py-2 ${
                    checked ? "border-[#14415F] bg-[#F0F7FB]" : "border-[#CBD5E1]"
                  } ${disabled ? "opacity-50" : ""}`}
                >
                  <input
                    type="checkbox"
                    disabled={disabled}
                    checked={checked}
                    onChange={() => {
                      const next = checked
                        ? state.selectedValues.filter((id) => id !== val.id)
                        : [...state.selectedValues, val.id];
                      onUpdate({ selectedValues: next });
                    }}
                    className="h-4 w-4 accent-[#14415F]"
                  />
                  <span className="text-sm font-medium">{localizeLabel(val, locale)}</span>
                </label>
              );
            })}
          </div>
        ) : (
          <ValuesRankingCards
            locale={locale}
            orderedValues={orderedValues}
            onReorder={(rankedTopValues) => onUpdate({ rankedTopValues })}
          />
        )}
      </AuditCard>
    );
  }

  if (step === "auto-evaluation") {
    return (
      <AuditCard
        stepNum={5}
        title={locale === "en" ? AUDIT_SOFT_SKILLS.titleEn : AUDIT_SOFT_SKILLS.titleFr}
        copy={copy}
      >
        <p className="text-sm text-[#71717A]">
          {locale === "en" ? AUDIT_SOFT_SKILLS.subtitleEn : AUDIT_SOFT_SKILLS.subtitleFr}
        </p>
        <div className="flex flex-col gap-4">
          {AUDIT_SOFT_SKILLS.skills.map((skill) => (
            <div key={skill.id} className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-sm font-semibold text-[#18181B]">
                {localizeLabel(skill, locale)}
              </span>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((n) => {
                  const active = state.selfAssessmentScores[skill.id] === n;
                  return (
                    <button
                      key={n}
                      type="button"
                      aria-label={`${localizeLabel(skill, locale)} — ${locale === "en" ? "rating" : "note"} ${n}/5`}
                      aria-pressed={active}
                      onClick={() =>
                        onUpdate({
                          selfAssessmentScores: {
                            ...state.selfAssessmentScores,
                            [skill.id]: n,
                          },
                        })
                      }
                      className={`size-9 rounded-full border text-sm font-semibold ${
                        active
                          ? "border-[#14415F] bg-[#14415F] text-white"
                          : "border-[#CBD5E1] text-[#334155]"
                      }`}
                    >
                      {n}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </AuditCard>
    );
  }

  if (step === "confiance") {
    return (
      <AuditCard
        stepNum={5}
        title={locale === "en" ? AUDIT_CONFIANCE.titleEn : AUDIT_CONFIANCE.titleFr}
        copy={copy}
      >
        <p className="text-sm text-[#71717A]">
          {locale === "en" ? AUDIT_CONFIANCE.subtitleEn : AUDIT_CONFIANCE.subtitleFr}
        </p>
        <div className="flex flex-col gap-4">
          {AUDIT_CONFIANCE.skills.map((skill) => (
            <div key={skill.id} className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-sm font-semibold text-[#18181B]">
                {localizeLabel(skill, locale)}
              </span>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((n) => {
                  const active = state.confianceScores[skill.id] === n;
                  return (
                    <button
                      key={n}
                      type="button"
                      aria-label={`${localizeLabel(skill, locale)} — ${locale === "en" ? "confidence" : "confiance"} ${n}/5`}
                      aria-pressed={active}
                      onClick={() =>
                        onUpdate({
                          confianceScores: {
                            ...state.confianceScores,
                            [skill.id]: n,
                          },
                        })
                      }
                      className={`size-9 rounded-full border text-sm font-semibold ${
                        active
                          ? "border-[#14415F] bg-[#14415F] text-white"
                          : "border-[#CBD5E1] text-[#334155]"
                      }`}
                    >
                      {n}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </AuditCard>
    );
  }

  if (step === "projet") {
    const cp = state.careerProject;
    return (
      <AuditCard
        stepNum={7}
        title={locale === "en" ? AUDIT_CAREER.titleEn : AUDIT_CAREER.titleFr}
        copy={copy}
      >
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-[#334155]">
            {locale === "en" ? AUDIT_CAREER.targetJobLabelEn : AUDIT_CAREER.targetJobLabelFr}
          </span>
          <input
            className={fieldClass()}
            value={cp.targetJob}
            onChange={(e) =>
              onUpdate({ careerProject: { ...cp, targetJob: e.target.value } })
            }
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-[#334155]">
            {locale === "en" ? AUDIT_CAREER.discoverJobLabelEn : AUDIT_CAREER.discoverJobLabelFr}
          </span>
          <input
            className={fieldClass()}
            value={cp.discoverJob}
            onChange={(e) =>
              onUpdate({ careerProject: { ...cp, discoverJob: e.target.value } })
            }
          />
        </label>
        <div className="space-y-2">
          <p className="text-sm font-medium text-[#334155]">
            {locale === "en"
              ? AUDIT_CAREER.expectationsTitleEn
              : AUDIT_CAREER.expectationsTitleFr}
          </p>
          <div className="flex flex-wrap gap-2">
            {AUDIT_CAREER.expectations.map((exp) => {
              const checked = cp.expectations.includes(exp.id);
              return (
                <button
                  key={exp.id}
                  type="button"
                  onClick={() => {
                    const next = checked
                      ? cp.expectations.filter((id) => id !== exp.id)
                      : [...cp.expectations, exp.id];
                    onUpdate({ careerProject: { ...cp, expectations: next } });
                  }}
                  className={`rounded-full border px-4 py-2 text-sm font-medium ${
                    checked
                      ? "border-[#14415F] bg-[#14415F] text-white"
                      : "border-[#CBD5E1] text-[#334155]"
                  }`}
                >
                  {localizeLabel(exp, locale)}
                </button>
              );
            })}
          </div>
        </div>
      </AuditCard>
    );
  }

  if (step === "disponibilite") {
    const av = state.availability;
    return (
      <AuditCard
        stepNum={8}
        title={locale === "en" ? AUDIT_AVAILABILITY.titleEn : AUDIT_AVAILABILITY.titleFr}
        copy={copy}
      >
        <div className="space-y-2">
          <p className="text-sm font-semibold text-[#334155]">
            {locale === "en"
              ? AUDIT_AVAILABILITY.contractsTitleEn
              : AUDIT_AVAILABILITY.contractsTitleFr}
          </p>
          <div className="flex flex-wrap gap-2">
            {AUDIT_AVAILABILITY.contractTypes.map((ct) => {
              const checked = av.contractTypes.includes(ct.id);
              return (
                <button
                  key={ct.id}
                  type="button"
                  onClick={() => {
                    const next = checked
                      ? av.contractTypes.filter((id) => id !== ct.id)
                      : [...av.contractTypes, ct.id];
                    onUpdate({ availability: { ...av, contractTypes: next } });
                  }}
                  className={`rounded-full border px-4 py-2 text-sm font-medium ${
                    checked
                      ? "border-[#14415F] bg-[#14415F] text-white"
                      : "border-[#CBD5E1] text-[#334155]"
                  }`}
                >
                  {localizeLabel(ct, locale)}
                </button>
              );
            })}
          </div>
        </div>
        <div className="space-y-2">
          <p className="text-sm font-semibold text-[#334155]">
            {locale === "en"
              ? AUDIT_AVAILABILITY.mobilityTitleEn
              : AUDIT_AVAILABILITY.mobilityTitleFr}
          </p>
          <div className="flex flex-col gap-2">
            {AUDIT_AVAILABILITY.mobilityOptions.map((mob) => {
              const checked = av.mobility.includes(mob.id);
              return (
                <label
                  key={mob.id}
                  className={`flex min-h-[44px] items-center gap-3 rounded-[8px] border px-4 py-2 ${
                    checked ? "border-[#14415F]" : "border-[#CBD5E1]"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => {
                      const next = checked
                        ? av.mobility.filter((id) => id !== mob.id)
                        : [...av.mobility, mob.id];
                      onUpdate({ availability: { ...av, mobility: next } });
                    }}
                    className="h-4 w-4 accent-[#14415F]"
                  />
                  <span className="text-sm font-medium">{localizeLabel(mob, locale)}</span>
                </label>
              );
            })}
          </div>
        </div>
      </AuditCard>
    );
  }

  if (step === "resultats") {
    const breakdown = state.matchBreakdown;
    const explanations = state.matchExplanations;
    const familyEntries = AUDIT_REFERENTIAL.families
      .map((family) => ({
        id: family.id,
        label: locale === "en" ? family.labelEn : family.labelFr,
        score: state.familyScores[family.id] ?? 0,
      }))
      .filter((f) => f.score > 0)
      .sort((a, b) => b.score - a.score);
    const jobScores =
      state.jobMatchScores.length > 0
        ? state.jobMatchScores
        : recommendedJobs.map((job, i) => ({
            job,
            score: Math.max(50, (breakdown?.global ?? 70) - i * 3),
          }));
    return (
      <AuditCard stepNum={8} title={copy.resultatsTitle} copy={copy}>
        <p className="text-base text-[#71717A]">{copy.resultatsSubtitle}</p>

        {breakdown ? (
          <div className="rounded-2xl bg-[#F0F7FB] p-5">
            <p className="text-sm font-semibold text-[#14415F]">{copy.globalScore}</p>
            <p className="text-4xl font-bold text-[#14415F]">{breakdown.global}/100</p>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <ScoreRow label={copy.breakdown.softSkills} value={breakdown.softSkills} />
              <ScoreRow label={copy.breakdown.values} value={breakdown.values} />
              <ScoreRow label={copy.breakdown.environment} value={breakdown.environment} />
              <ScoreRow label={copy.breakdown.sector} value={breakdown.sector} />
              <ScoreRow label={copy.breakdown.motivation} value={breakdown.motivation} />
              {typeof breakdown.culture === "number" ? (
                <ScoreRow label={copy.breakdown.culture} value={breakdown.culture} />
              ) : null}
            </div>
          </div>
        ) : null}

        {familyEntries.length > 0 ? (
          <div>
            <h3 className="mb-2 text-lg font-semibold text-[#18181B]">{copy.familyScores}</h3>
            <div className="flex flex-col gap-2">
              {familyEntries.map((family) => (
                <div
                  key={family.id}
                  className="flex items-center justify-between rounded-lg border border-[#E2E8F0] px-4 py-2"
                >
                  <span className="text-sm font-medium">{family.label}</span>
                  <span className="text-sm font-bold text-[#14415F]">{family.score}%</span>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {softSkillScores.length > 0 ? (
          <div>
            <h3 className="mb-2 text-lg font-semibold text-[#18181B]">{copy.dominantSoftSkills}</h3>
            <div className="flex flex-col gap-2">
              {softSkillScores.slice(0, 5).map((s) => (
                <div key={s.key} className="flex items-center justify-between rounded-lg border border-[#E2E8F0] px-4 py-2">
                  <span className="text-sm font-medium">{s.label}</span>
                  <span className="text-sm font-bold text-[#14415F]">{s.score}%</span>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {sectorFits.length > 0 ? (
          <div>
            <h3 className="mb-2 text-lg font-semibold text-[#18181B]">{copy.compatibleSectors}</h3>
            <div className="flex flex-col gap-2">
              {sectorFits.slice(0, 3).map((s, i) => (
                <div key={s.sectorId} className="flex items-center justify-between rounded-lg border border-[#E2E8F0] px-4 py-2">
                  <span className="text-sm font-medium">
                    {i + 1}. {s.label}
                  </span>
                  <span className="text-sm font-bold text-[#14415F]">{s.fitPercent}%</span>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {jobScores.length > 0 ? (
          <div>
            <h3 className="mb-2 text-lg font-semibold text-[#18181B]">{copy.recommendedJobs}</h3>
            <div className="flex flex-col gap-2">
              {jobScores.slice(0, 5).map((item) => (
                <div
                  key={item.job}
                  className="flex items-center justify-between rounded-lg border border-[#E2E8F0] px-4 py-2"
                >
                  <span className="text-sm font-medium">{item.job}</span>
                  <span className="text-sm font-bold text-[#14415F]">{item.score}%</span>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {state.compatibleEnterprises.length > 0 ? (
          <div>
            <h3 className="mb-2 text-lg font-semibold text-[#18181B]">{copy.compatibleEnterprises}</h3>
            <div className="flex flex-col gap-3">
              {state.compatibleEnterprises.slice(0, 5).map((ent) => (
                <div
                  key={ent.enterpriseId}
                  className="rounded-xl border border-[#E2E8F0] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-[#18181B]">{ent.companyName}</p>
                      <p className="text-xs text-[#64748B]">
                        {ent.sectorLabel} · {ent.city}
                      </p>
                    </div>
                    <span className="text-sm font-bold text-[#14415F]">{ent.matchPercent}%</span>
                  </div>
                  {ent.explanations.length > 0 ? (
                    <ul className="mt-2 flex flex-col gap-1">
                      {ent.explanations.slice(0, 2).map((exp) => (
                        <li key={exp.key} className="text-xs text-[#334155]">
                          ✔ {locale === "en" ? exp.textEn : exp.textFr}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {explanations.length > 0 ? (
          <div>
            <h3 className="mb-2 text-lg font-semibold text-[#18181B]">{copy.whyMatch}</h3>
            <ul className="flex flex-col gap-2">
              {explanations.map((exp) => (
                <li
                  key={exp.key}
                  className="flex items-start gap-2 text-sm text-[#334155]"
                >
                  <span className="text-[#17C964]">✔</span>
                  {locale === "en" ? exp.textEn : exp.textFr}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </AuditCard>
    );
  }

  return null;
}

function ScoreRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between rounded-lg bg-white px-3 py-2 text-sm">
      <span className="text-[#64748B]">{label}</span>
      <span className="font-semibold text-[#18181B]">{value}%</span>
    </div>
  );
}

export function validateAuditStep(
  step: StudentStepKey,
  state: StudentOnboardingState,
): boolean {
  if (step === "profil") {
    const p = state.candidateProfile;
    return Boolean(
      p.firstName.trim() &&
        p.lastName.trim() &&
        p.email.trim() &&
        p.phone.trim() &&
        p.city.trim() &&
        p.educationLevel &&
        p.currentSituation,
    );
  }
  if (step === "secteurs") {
    const hasAutre = state.selectedSectors.includes("autre");
    return (
      hasAutre
        ? state.selectedSectors.length > 0 && state.otherSectorLabel.trim().length > 0
        : state.selectedSectors.length > 0
    );
  }
  if (step === "confiance") {
    return AUDIT_CONFIANCE.skills.every(
      (s) => typeof state.confianceScores[s.id] === "number",
    );
  }
  if (step === "environnement") {
    const qIndex = Math.min(
      Math.max(0, state.environmentPage),
      AUDIT_ENVIRONMENT.questions.length - 1,
    );
    const q = AUDIT_ENVIRONMENT.questions[qIndex];
    return q ? Boolean(state.environmentAnswers[q.id]) : false;
  }
  if (step === "valeurs") {
    if (state.valuesPage === 0) {
      return state.selectedValues.length === AUDIT_VALUES.pickCount;
    }
    return state.rankedTopValues.length >= AUDIT_VALUES.rankCount || state.selectedValues.length >= AUDIT_VALUES.rankCount;
  }
  if (step === "auto-evaluation") {
    return AUDIT_SOFT_SKILLS.skills.every(
      (s) => typeof state.selfAssessmentScores[s.id] === "number",
    );
  }
  if (step === "projet") {
    return Boolean(
      state.careerProject.targetJob.trim() && state.careerProject.expectations.length > 0,
    );
  }
  if (step === "disponibilite") {
    return (
      state.availability.contractTypes.length > 0 && state.availability.mobility.length > 0
    );
  }
  return true;
}

export type { AuditCopy, MatchBreakdown, MatchExplanation };
