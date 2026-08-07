"use client";

import { Urbanist } from "next/font/google";
import {
  ENT_PART1,
  ENT_PART2,
  ENT_PART3,
  ENT_PART4,
  ENT_PART5,
  ENT_PART6,
  ENT_PART7,
  ENT_PART8,
  entLabel,
} from "@/lib/assessments/enterprise-audit-data";
import {
  ENTERPRISE_CULTURE_QUESTION_COUNT,
  ENTERPRISE_IDENTIFICATION_QUESTION_COUNT,
  ENTERPRISE_INTEGRATION_QUESTION_COUNT,
  ENTERPRISE_MATCHING_QUESTION_COUNT,
  ENTERPRISE_POPSKILLS_QUESTION_COUNT,
  ENTERPRISE_RECRUITMENT_QUESTION_COUNT,
  ENTERPRISE_TOTAL_PARTS,
  ENTERPRISE_TRAINING_QUESTION_COUNT,
  getEnterpriseQuestionPage,
} from "@/lib/onboarding/enterprise-data";
import type {
  EnterpriseIntelligenceSummary,
  EnterpriseOnboardingState,
  EnterpriseOnboardingStepKey,
  EnterpriseScoreBreakdown,
  Locale,
} from "@/lib/onboarding/types";

import { ONBOARDING_STEP_CARD } from "@/components/onboarding/onboarding-layout";

const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

type Props = {
  locale: Locale;
  step: EnterpriseOnboardingStepKey;
  state: EnterpriseOnboardingState;
  onUpdate: (patch: Partial<EnterpriseOnboardingState>) => void;
  enterpriseScore: EnterpriseScoreBreakdown | null;
  intelligence: EnterpriseIntelligenceSummary | null;
};

function stepPill(locale: Locale, n: number, total: number) {
  return locale === "fr" ? `Étape ${n}/${total}` : `Step ${n}/${total}`;
}

function questionProgress(locale: Locale, current: number, total: number) {
  return locale === "fr" ? `Question ${current}/${total}` : `Question ${current}/${total}`;
}

function QuestionProgress({
  locale,
  current,
  total,
}: {
  locale: Locale;
  current: number;
  total: number;
}) {
  return (
    <p className="text-sm font-medium text-[#71717A]">
      {questionProgress(locale, current, total)}
    </p>
  );
}

function AuditCard({
  stepNum,
  title,
  locale,
  children,
}: {
  stepNum: number;
  title: string;
  locale: Locale;
  children: React.ReactNode;
}) {
  return (
    <div className={`${urbanist.className} ${ONBOARDING_STEP_CARD}`}>
      <div className="space-y-2">
        <span className="inline-flex h-[21px] w-fit items-center rounded-[888px] bg-[#FF30B414] px-3 text-[10px] font-bold uppercase leading-[15px] tracking-[0.6px] text-[#FF30B4]">
          {stepPill(locale, stepNum, ENTERPRISE_TOTAL_PARTS)}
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

function textareaClass() {
  return "box-border min-h-[100px] w-full rounded-[12px] border border-[#E2E8F0] bg-[#F4F4F5] p-3 text-sm text-[#18181B] outline-none focus:border-[#14415F] focus:ring-2 focus:ring-[#14415F]/20";
}

function getSoftSkillLabel(skillId: string, locale: Locale) {
  const skill = ENT_PART4.skills.find((s) => s.id === skillId);
  return skill ? entLabel(skill, locale) : skillId;
}

function ScoreRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between rounded-lg bg-white px-3 py-2 text-sm">
      <span className="text-[#64748B]">{label}</span>
      <span className="font-semibold text-[#18181B]">{value}%</span>
    </div>
  );
}

export function EnterpriseAuditSteps({
  locale,
  step,
  state,
  onUpdate,
  enterpriseScore,
  intelligence,
}: Props) {
  if (step === "identification") {
    const id = state.identification;
    const qPage = Math.min(
      Math.max(0, id.questionPage ?? 0),
      ENTERPRISE_IDENTIFICATION_QUESTION_COUNT - 1,
    );

    return (
      <AuditCard
        stepNum={1}
        title={locale === "en" ? ENT_PART1.titleEn : ENT_PART1.titleFr}
        locale={locale}
      >
        <QuestionProgress
          locale={locale}
          current={qPage + 1}
          total={ENTERPRISE_IDENTIFICATION_QUESTION_COUNT}
        />
        {qPage === 0 ? (
          <label className="flex flex-col gap-1.5">
            <span className="text-base font-semibold text-[#18181B]">
              {locale === "fr" ? "Nom de l'entreprise" : "Company name"}
            </span>
            <input
              className={fieldClass()}
              value={id.companyName}
              onChange={(e) =>
                onUpdate({ identification: { ...id, companyName: e.target.value } })
              }
            />
          </label>
        ) : null}
        {qPage === 1 ? (
          <label className="flex flex-col gap-1.5">
            <span className="text-base font-semibold text-[#18181B]">
              {locale === "fr" ? "Nom du contact" : "Contact name"}
            </span>
            <input
              className={fieldClass()}
              value={id.contactFullName}
              onChange={(e) =>
                onUpdate({ identification: { ...id, contactFullName: e.target.value } })
              }
            />
          </label>
        ) : null}
        {qPage === 2 ? (
          <div className="space-y-3">
            <p className="text-base font-semibold text-[#18181B]">
              {locale === "fr" ? "Fonction" : "Role"}
            </p>
            <div className="flex flex-wrap gap-2">
              {ENT_PART1.functions.map((fn) => {
                const active = id.contactFunction === fn.id;
                return (
                  <button
                    key={fn.id}
                    type="button"
                    onClick={() =>
                      onUpdate({ identification: { ...id, contactFunction: fn.id } })
                    }
                    className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                      active
                        ? "border-[#14415F] bg-[#14415F] text-white"
                        : "border-[#CBD5E1] text-[#334155]"
                    }`}
                  >
                    {entLabel(fn, locale)}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}
        {qPage === 3 ? (
          <label className="flex flex-col gap-1.5">
            <span className="text-base font-semibold text-[#18181B]">Email</span>
            <input
              type="email"
              className={fieldClass()}
              value={id.contactEmail}
              onChange={(e) =>
                onUpdate({ identification: { ...id, contactEmail: e.target.value } })
              }
            />
          </label>
        ) : null}
        {qPage === 4 ? (
          <label className="flex flex-col gap-1.5">
            <span className="text-base font-semibold text-[#18181B]">
              {locale === "fr" ? "Taille" : "Company size"}
            </span>
            <select
              className={fieldClass()}
              value={id.companySize}
              onChange={(e) =>
                onUpdate({ identification: { ...id, companySize: e.target.value } })
              }
            >
              <option value="">{locale === "fr" ? "Choisir" : "Select"}</option>
              {ENT_PART1.sizes.map((size) => (
                <option key={size.id} value={size.id}>
                  {entLabel(size, locale)}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        {qPage === 5 ? (
          <label className="flex flex-col gap-1.5">
            <span className="text-base font-semibold text-[#18181B]">
              {locale === "fr" ? "Ville" : "City"}
            </span>
            <input
              className={fieldClass()}
              value={id.city}
              onChange={(e) =>
                onUpdate({ identification: { ...id, city: e.target.value } })
              }
            />
          </label>
        ) : null}
        {qPage === 6 ? (
          <label className="flex flex-col gap-1.5">
            <span className="text-base font-semibold text-[#18181B]">SIRET</span>
            <input
              className={fieldClass()}
              inputMode="numeric"
              autoComplete="off"
              placeholder={locale === "fr" ? "14 chiffres (ex. 12345678900012)" : "14 digits (e.g. 12345678900012)"}
              value={id.siret}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, "").slice(0, 14);
                const formatted =
                  digits.length > 9
                    ? `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6, 9)} ${digits.slice(9)}`
                    : digits.length > 6
                      ? `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`
                      : digits.length > 3
                        ? `${digits.slice(0, 3)} ${digits.slice(3)}`
                        : digits;
                onUpdate({ identification: { ...id, siret: formatted } });
              }}
            />
            <span className="text-xs text-[#64748B]">
              {locale === "fr"
                ? "Format attendu : 14 chiffres (SIRET français)."
                : "Expected format: 14 digits (French SIRET)."}
            </span>
          </label>
        ) : null}
        {qPage === 7 ? (
          <div className="space-y-3">
            <p className="text-base font-semibold text-[#18181B]">
              {locale === "fr" ? "Secteur d'activité" : "Industry sector"}
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {ENT_PART1.sectors.map((sector) => {
                const checked = id.sectorId === sector.id;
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
                      onChange={() =>
                        onUpdate({
                          identification: {
                            ...id,
                            sectorId: checked ? "" : sector.id,
                          },
                        })
                      }
                      className="h-4 w-4 accent-[#14415F]"
                    />
                    <span className="text-sm font-medium text-[#18181B]">
                      {entLabel(sector, locale)}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        ) : null}
      </AuditCard>
    );
  }

  if (step === "culture") {
    const c = state.culture;
    const qPage = Math.min(
      Math.max(0, c.questionPage ?? 0),
      ENTERPRISE_CULTURE_QUESTION_COUNT - 1,
    );

    return (
      <AuditCard
        stepNum={2}
        title={locale === "en" ? ENT_PART2.titleEn : ENT_PART2.titleFr}
        locale={locale}
      >
        <QuestionProgress
          locale={locale}
          current={qPage + 1}
          total={ENTERPRISE_CULTURE_QUESTION_COUNT}
        />
        {qPage === 0 ? (
          <>
            <p className="text-base text-[#71717A]">
              {locale === "fr"
              ? `Sélectionnez exactement ${ENT_PART2.valuesPickCount} valeurs qui représentent votre entreprise.`
              : `Select exactly ${ENT_PART2.valuesPickCount} values that represent your company.`}
          </p>
          <p className="text-sm font-semibold text-[#14415F]">
            {c.companyValues.length}/{ENT_PART2.valuesPickCount}
            {locale === "en" ? " selected" : " sélectionnées"}
          </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {ENT_PART2.values.map((val) => {
                const checked = c.companyValues.includes(val.id);
                const disabled =
                  !checked && c.companyValues.length >= ENT_PART2.valuesPickCount;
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
                          ? c.companyValues.filter((v) => v !== val.id)
                          : [...c.companyValues, val.id];
                        onUpdate({ culture: { ...c, companyValues: next } });
                      }}
                      className="h-4 w-4 accent-[#14415F]"
                    />
                    <span className="text-sm font-medium">{entLabel(val, locale)}</span>
                  </label>
                );
              })}
            </div>
          </>
        ) : null}
        {qPage === 1 ? (
          <div className="space-y-3">
            <p className="text-base font-semibold text-[#18181B]">
              {locale === "fr" ? "Type d'environnement" : "Work environment"}
            </p>
            <div className="flex flex-col gap-2">
              {ENT_PART2.environmentTypes.map((opt) => {
                const checked = c.environmentType === opt.id;
                return (
                  <label
                    key={opt.id}
                    className={`flex min-h-[48px] items-center gap-3 rounded-[8px] border px-4 py-3 ${
                      checked ? "border-[#14415F]" : "border-[#CBD5E1]"
                    }`}
                  >
                    <input
                      type="radio"
                      name="environmentType"
                      checked={checked}
                      onChange={() =>
                        onUpdate({ culture: { ...c, environmentType: opt.id } })
                      }
                      className="h-4 w-4 accent-[#14415F]"
                    />
                    <span className="text-sm font-medium text-[#18181B]">
                      {entLabel(opt, locale)}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        ) : null}
        {qPage === 2 ? (
          <div className="space-y-3">
            <p className="text-base font-semibold text-[#18181B]">
              {locale === "fr" ? "Mode de management" : "Management style"}
            </p>
            <div className="flex flex-col gap-2">
              {ENT_PART2.managementModes.map((opt) => {
                const checked = c.managementMode === opt.id;
                return (
                  <label
                    key={opt.id}
                    className={`flex min-h-[48px] items-center gap-3 rounded-[8px] border px-4 py-3 ${
                      checked ? "border-[#14415F]" : "border-[#CBD5E1]"
                    }`}
                  >
                    <input
                      type="radio"
                      name="managementMode"
                      checked={checked}
                      onChange={() =>
                        onUpdate({ culture: { ...c, managementMode: opt.id } })
                      }
                      className="h-4 w-4 accent-[#14415F]"
                    />
                    <span className="text-sm font-medium text-[#18181B]">
                      {entLabel(opt, locale)}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        ) : null}
      </AuditCard>
    );
  }

  if (step === "recrutement") {
    const r = state.recruitment;
    const qPage = Math.min(
      Math.max(0, r.questionPage ?? 0),
      ENTERPRISE_RECRUITMENT_QUESTION_COUNT - 1,
    );

    return (
      <AuditCard
        stepNum={3}
        title={locale === "en" ? ENT_PART3.titleEn : ENT_PART3.titleFr}
        locale={locale}
      >
        <QuestionProgress
          locale={locale}
          current={qPage + 1}
          total={ENTERPRISE_RECRUITMENT_QUESTION_COUNT}
        />
        {qPage === 0 ? (
          <div className="space-y-3">
            <p className="text-base font-semibold text-[#18181B]">
              {locale === "fr" ? "Recrutez-vous actuellement ?" : "Are you currently hiring?"}
            </p>
            <div className="flex flex-wrap gap-2">
              {ENT_PART3.currentlyRecruiting.map((opt) => {
                const active = r.currentlyRecruiting === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      onUpdate({ recruitment: { ...r, currentlyRecruiting: opt.id } })
                    }
                    className={`rounded-full border px-4 py-2 text-sm font-medium ${
                      active
                        ? "border-[#14415F] bg-[#14415F] text-white"
                        : "border-[#CBD5E1] text-[#334155]"
                    }`}
                  >
                    {entLabel(opt, locale)}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}
        {qPage === 1 ? (
          <label className="flex flex-col gap-1.5">
            <span className="text-base font-semibold text-[#18181B]">
              {locale === "fr" ? "Profils recherchés" : "Sought profiles"}
            </span>
            <textarea
              className={textareaClass()}
              value={r.soughtProfiles}
              onChange={(e) =>
                onUpdate({ recruitment: { ...r, soughtProfiles: e.target.value } })
              }
            />
          </label>
        ) : null}
        {qPage === 2 ? (
          <div className="space-y-3">
            <p className="text-base font-semibold text-[#18181B]">
              {locale === "fr" ? "Difficultés de recrutement" : "Recruitment challenges"}
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {ENT_PART3.difficulties.map((opt) => {
                const checked = r.difficulties.includes(opt.id);
                return (
                  <label
                    key={opt.id}
                    className={`flex min-h-[44px] items-center gap-3 rounded-[8px] border px-4 py-2 ${
                      checked ? "border-[#14415F] bg-[#F0F7FB]" : "border-[#CBD5E1]"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => {
                        const next = checked
                          ? r.difficulties.filter((id) => id !== opt.id)
                          : [...r.difficulties, opt.id];
                        onUpdate({ recruitment: { ...r, difficulties: next } });
                      }}
                      className="h-4 w-4 accent-[#14415F]"
                    />
                    <span className="text-sm font-medium">{entLabel(opt, locale)}</span>
                  </label>
                );
              })}
            </div>
          </div>
        ) : null}
        {qPage === 3 ? (
          <div className="space-y-3">
            <p className="text-base font-semibold text-[#18181B]">
              {locale === "fr" ? "Raisons d'échec passées" : "Past failure reasons"}
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {ENT_PART3.failureReasons.map((opt) => {
                const checked = r.failureReasons.includes(opt.id);
                return (
                  <label
                    key={opt.id}
                    className={`flex min-h-[44px] items-center gap-3 rounded-[8px] border px-4 py-2 ${
                      checked ? "border-[#14415F] bg-[#F0F7FB]" : "border-[#CBD5E1]"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => {
                        const next = checked
                          ? r.failureReasons.filter((id) => id !== opt.id)
                          : [...r.failureReasons, opt.id];
                        onUpdate({ recruitment: { ...r, failureReasons: next } });
                      }}
                      className="h-4 w-4 accent-[#14415F]"
                    />
                    <span className="text-sm font-medium">{entLabel(opt, locale)}</span>
                  </label>
                );
              })}
            </div>
          </div>
        ) : null}
      </AuditCard>
    );
  }

  if (step === "soft-skills") {
    const ss = state.softSkills;
    const pickPhase = ss.softSkillsPage === 0;
    const orderedSkills =
      !pickPhase && ss.rankedPrioritySoftSkills.length === ss.selectedSoftSkills.length
        ? ss.rankedPrioritySoftSkills
        : [...ss.selectedSoftSkills];

    function moveSkill(fromIndex: number, toIndex: number) {
      if (toIndex < 0 || toIndex >= orderedSkills.length) return;
      const next = [...orderedSkills];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      onUpdate({ softSkills: { ...ss, rankedPrioritySoftSkills: next } });
    }

    return (
      <AuditCard
        stepNum={4}
        title={locale === "en" ? ENT_PART4.titleEn : ENT_PART4.titleFr}
        locale={locale}
      >
        <QuestionProgress locale={locale} current={pickPhase ? 1 : 2} total={2} />
        <p className="text-base text-[#71717A]">
          {pickPhase
            ? locale === "fr"
              ? `Sélectionnez ${ENT_PART4.pickCount} soft-skills recherchées.`
              : `Select ${ENT_PART4.pickCount} sought soft skills.`
            : locale === "fr"
              ? `Classez vos ${ENT_PART4.rankCount} soft-skills prioritaires.`
              : `Rank your top ${ENT_PART4.rankCount} priority soft skills.`}
        </p>
        {pickPhase ? (
          <p className="text-sm font-semibold text-[#14415F]">
            {ss.selectedSoftSkills.length}/{ENT_PART4.pickCount}
            {locale === "en" ? " selected" : " sélectionnées"}
          </p>
        ) : null}
        {pickPhase ? (
          <div className="grid gap-2 sm:grid-cols-2">
            {ENT_PART4.skills.map((skill) => {
              const checked = ss.selectedSoftSkills.includes(skill.id);
              const disabled =
                !checked && ss.selectedSoftSkills.length >= ENT_PART4.pickCount;
              return (
                <label
                  key={skill.id}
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
                        ? ss.selectedSoftSkills.filter((id) => id !== skill.id)
                        : [...ss.selectedSoftSkills, skill.id];
                      onUpdate({ softSkills: { ...ss, selectedSoftSkills: next } });
                    }}
                    className="h-4 w-4 accent-[#14415F]"
                  />
                  <span className="text-sm font-medium">{entLabel(skill, locale)}</span>
                </label>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {orderedSkills.map((skillId, index) => (
              <div
                key={skillId}
                className="flex items-center justify-between rounded-[8px] border border-[#CBD5E1] px-4 py-3"
              >
                <span className="text-sm font-medium">
                  {index + 1}. {getSoftSkillLabel(skillId, locale)}
                </span>
                <div className="flex gap-1">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => moveSkill(index, index - 1)}
                    className="rounded border px-2 py-1 text-xs disabled:opacity-30"
                    aria-label={locale === "fr" ? "Monter" : "Move up"}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    disabled={index >= orderedSkills.length - 1}
                    onClick={() => moveSkill(index, index + 1)}
                    className="rounded border px-2 py-1 text-xs disabled:opacity-30"
                    aria-label={locale === "fr" ? "Descendre" : "Move down"}
                  >
                    ↓
                  </button>
                </div>
              </div>
            ))}
            <p className="text-xs text-[#64748B]">
              {locale === "fr"
                ? `Les ${ENT_PART4.rankCount} premières soft-skills comptent comme priorités.`
                : `The first ${ENT_PART4.rankCount} soft skills count as priorities.`}
            </p>
          </div>
        )}
      </AuditCard>
    );
  }

  if (step === "matching") {
    const m = state.matching;
    const qPage = Math.min(
      Math.max(0, m.questionPage ?? 0),
      ENTERPRISE_MATCHING_QUESTION_COUNT - 1,
    );

    return (
      <AuditCard
        stepNum={5}
        title={locale === "en" ? ENT_PART5.titleEn : ENT_PART5.titleFr}
        locale={locale}
      >
        <QuestionProgress
          locale={locale}
          current={qPage + 1}
          total={ENTERPRISE_MATCHING_QUESTION_COUNT}
        />
        {qPage === 0 ? (
          <div className="space-y-3">
            <p className="text-base font-semibold text-[#18181B]">
              {locale === "fr" ? "Priorité au recrutement" : "Recruitment priority"}
            </p>
            <div className="flex flex-col gap-2">
              {ENT_PART5.recruitmentPriority.map((opt) => {
                const checked = m.recruitmentPriority === opt.id;
                return (
                  <label
                    key={opt.id}
                    className={`flex min-h-[48px] items-center gap-3 rounded-[8px] border px-4 py-3 ${
                      checked ? "border-[#14415F]" : "border-[#CBD5E1]"
                    }`}
                  >
                    <input
                      type="radio"
                      name="recruitmentPriority"
                      checked={checked}
                      onChange={() =>
                        onUpdate({ matching: { ...m, recruitmentPriority: opt.id } })
                      }
                      className="h-4 w-4 accent-[#14415F]"
                    />
                    <span className="text-sm font-medium text-[#18181B]">
                      {entLabel(opt, locale)}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        ) : null}
        {qPage === 1 ? (
          <div className="space-y-3">
            <p className="text-base font-semibold text-[#18181B]">
              {locale === "fr"
                ? "Prêt à recruter sur les soft-skills ?"
                : "Ready to hire based on soft skills?"}
            </p>
            <div className="flex flex-col gap-2">
              {ENT_PART5.softSkillsHireReadiness.map((opt) => {
                const checked = m.softSkillsHireReadiness === opt.id;
                return (
                  <label
                    key={opt.id}
                    className={`flex min-h-[48px] items-center gap-3 rounded-[8px] border px-4 py-3 ${
                      checked ? "border-[#14415F]" : "border-[#CBD5E1]"
                    }`}
                  >
                    <input
                      type="radio"
                      name="softSkillsHireReadiness"
                      checked={checked}
                      onChange={() =>
                        onUpdate({ matching: { ...m, softSkillsHireReadiness: opt.id } })
                      }
                      className="h-4 w-4 accent-[#14415F]"
                    />
                    <span className="text-sm font-medium text-[#18181B]">
                      {entLabel(opt, locale)}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        ) : null}
        {qPage === 2 ? (
          <div className="space-y-3">
            <p className="text-base font-semibold text-[#18181B]">
              {locale === "fr" ? "Ouverture aux profils" : "Profile openness"}
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {ENT_PART5.profileOpenness.map((opt) => {
                const checked = m.profileOpenness.includes(opt.id);
                return (
                  <label
                    key={opt.id}
                    className={`flex min-h-[44px] items-center gap-3 rounded-[8px] border px-4 py-2 ${
                      checked ? "border-[#14415F] bg-[#F0F7FB]" : "border-[#CBD5E1]"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => {
                        const next = checked
                          ? m.profileOpenness.filter((id) => id !== opt.id)
                          : [...m.profileOpenness, opt.id];
                        onUpdate({ matching: { ...m, profileOpenness: next } });
                      }}
                      className="h-4 w-4 accent-[#14415F]"
                    />
                    <span className="text-sm font-medium">{entLabel(opt, locale)}</span>
                  </label>
                );
              })}
            </div>
          </div>
        ) : null}
      </AuditCard>
    );
  }

  if (step === "formation") {
    const t = state.training;
    const qPage = Math.min(
      Math.max(0, t.questionPage ?? 0),
      ENTERPRISE_TRAINING_QUESTION_COUNT - 1,
    );

    return (
      <AuditCard
        stepNum={6}
        title={locale === "en" ? ENT_PART6.titleEn : ENT_PART6.titleFr}
        locale={locale}
      >
        <QuestionProgress
          locale={locale}
          current={qPage + 1}
          total={ENTERPRISE_TRAINING_QUESTION_COUNT}
        />
        {qPage === 0 ? (
          <div className="space-y-3">
            <p className="text-base font-semibold text-[#18181B]">
              {locale === "fr"
                ? "Formez-vous aux soft-skills ?"
                : "Do you train on soft skills?"}
            </p>
            <div className="flex flex-col gap-2">
              {ENT_PART6.trainsSoftSkills.map((opt) => {
                const checked = t.trainsSoftSkills === opt.id;
                return (
                  <label
                    key={opt.id}
                    className={`flex min-h-[48px] items-center gap-3 rounded-[8px] border px-4 py-3 ${
                      checked ? "border-[#14415F]" : "border-[#CBD5E1]"
                    }`}
                  >
                    <input
                      type="radio"
                      name="trainsSoftSkills"
                      checked={checked}
                      onChange={() =>
                        onUpdate({ training: { ...t, trainsSoftSkills: opt.id } })
                      }
                      className="h-4 w-4 accent-[#14415F]"
                    />
                    <span className="text-sm font-medium text-[#18181B]">
                      {entLabel(opt, locale)}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        ) : null}
        {qPage === 1 ? (
          <div className="space-y-3">
            <p className="text-base font-semibold text-[#18181B]">
              {locale === "fr" ? "Thématiques de formation" : "Training topics"}
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {ENT_PART6.trainingTopics.map((opt) => {
                const checked = t.trainingTopics.includes(opt.id);
                return (
                  <label
                    key={opt.id}
                    className={`flex min-h-[44px] items-center gap-3 rounded-[8px] border px-4 py-2 ${
                      checked ? "border-[#14415F] bg-[#F0F7FB]" : "border-[#CBD5E1]"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => {
                        const next = checked
                          ? t.trainingTopics.filter((id) => id !== opt.id)
                          : [...t.trainingTopics, opt.id];
                        onUpdate({ training: { ...t, trainingTopics: next } });
                      }}
                      className="h-4 w-4 accent-[#14415F]"
                    />
                    <span className="text-sm font-medium">{entLabel(opt, locale)}</span>
                  </label>
                );
              })}
            </div>
          </div>
        ) : null}
        {qPage === 2 ? (
          <div className="space-y-3">
            <p className="text-base font-semibold text-[#18181B]">
              {locale === "fr" ? "Priorité RH" : "HR priority"}
            </p>
            <div className="flex flex-col gap-2">
              {ENT_PART6.hrPriorities.map((opt) => {
                const checked = t.hrPriority === opt.id;
                return (
                  <label
                    key={opt.id}
                    className={`flex min-h-[48px] items-center gap-3 rounded-[8px] border px-4 py-3 ${
                      checked ? "border-[#14415F]" : "border-[#CBD5E1]"
                    }`}
                  >
                    <input
                      type="radio"
                      name="hrPriority"
                      checked={checked}
                      onChange={() =>
                        onUpdate({ training: { ...t, hrPriority: opt.id } })
                      }
                      className="h-4 w-4 accent-[#14415F]"
                    />
                    <span className="text-sm font-medium text-[#18181B]">
                      {entLabel(opt, locale)}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        ) : null}
      </AuditCard>
    );
  }

  if (step === "integration") {
    const i = state.integration;
    const qPage = Math.min(
      Math.max(0, i.questionPage ?? 0),
      ENTERPRISE_INTEGRATION_QUESTION_COUNT - 1,
    );

    return (
      <AuditCard
        stepNum={7}
        title={locale === "en" ? ENT_PART7.titleEn : ENT_PART7.titleFr}
        locale={locale}
      >
        <QuestionProgress
          locale={locale}
          current={qPage + 1}
          total={ENTERPRISE_INTEGRATION_QUESTION_COUNT}
        />
        {qPage === 0 ? (
          <div className="space-y-3">
            <p className="text-base font-semibold text-[#18181B]">
              {locale === "fr" ? "Capacité d'accueil" : "Welcome capacity"}
            </p>
            <div className="flex flex-col gap-2">
              {ENT_PART7.welcomeCapacity.map((opt) => {
                const checked = i.welcomeCapacity === opt.id;
                return (
                  <label
                    key={opt.id}
                    className={`flex min-h-[48px] items-center gap-3 rounded-[8px] border px-4 py-3 ${
                      checked ? "border-[#14415F]" : "border-[#CBD5E1]"
                    }`}
                  >
                    <input
                      type="radio"
                      name="welcomeCapacity"
                      checked={checked}
                      onChange={() =>
                        onUpdate({ integration: { ...i, welcomeCapacity: opt.id } })
                      }
                      className="h-4 w-4 accent-[#14415F]"
                    />
                    <span className="text-sm font-medium text-[#18181B]">
                      {entLabel(opt, locale)}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        ) : null}
        {qPage === 1 ? (
          <div className="space-y-3">
            <p className="text-base font-semibold text-[#18181B]">
              {locale === "fr" ? "Capacité de supervision" : "Supervision capacity"}
            </p>
            <div className="flex flex-col gap-2">
              {ENT_PART7.supervisionCapacity.map((opt) => {
                const checked = i.supervisionCapacity === opt.id;
                return (
                  <label
                    key={opt.id}
                    className={`flex min-h-[48px] items-center gap-3 rounded-[8px] border px-4 py-3 ${
                      checked ? "border-[#14415F]" : "border-[#CBD5E1]"
                    }`}
                  >
                    <input
                      type="radio"
                      name="supervisionCapacity"
                      checked={checked}
                      onChange={() =>
                        onUpdate({ integration: { ...i, supervisionCapacity: opt.id } })
                      }
                      className="h-4 w-4 accent-[#14415F]"
                    />
                    <span className="text-sm font-medium text-[#18181B]">
                      {entLabel(opt, locale)}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        ) : null}
        {qPage === 2 ? (
          <div className="space-y-3">
            <p className="text-base font-semibold text-[#18181B]">
              {locale === "fr" ? "Types de contrats visés" : "Target contract types"}
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {ENT_PART7.successOutcomes.map((opt) => {
                const checked = i.successOutcomes.includes(opt.id);
                return (
                  <label
                    key={opt.id}
                    className={`flex min-h-[44px] items-center gap-3 rounded-[8px] border px-4 py-2 ${
                      checked ? "border-[#14415F] bg-[#F0F7FB]" : "border-[#CBD5E1]"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => {
                        const next = checked
                          ? i.successOutcomes.filter((id) => id !== opt.id)
                          : [...i.successOutcomes, opt.id];
                        onUpdate({ integration: { ...i, successOutcomes: next } });
                      }}
                      className="h-4 w-4 accent-[#14415F]"
                    />
                    <span className="text-sm font-medium">{entLabel(opt, locale)}</span>
                  </label>
                );
              })}
            </div>
          </div>
        ) : null}
      </AuditCard>
    );
  }

  if (step === "popskills") {
    const p = state.popskills;
    const qPage = Math.min(
      Math.max(0, p.questionPage ?? 0),
      ENTERPRISE_POPSKILLS_QUESTION_COUNT - 1,
    );

    return (
      <AuditCard
        stepNum={8}
        title={locale === "en" ? ENT_PART8.titleEn : ENT_PART8.titleFr}
        locale={locale}
      >
        <QuestionProgress
          locale={locale}
          current={qPage + 1}
          total={ENTERPRISE_POPSKILLS_QUESTION_COUNT}
        />
        {qPage === 0 ? (
          <div className="space-y-3">
            <p className="text-base font-semibold text-[#18181B]">
              {locale === "fr" ? "Vos intérêts Pop'Skills" : "Your Pop'Skills interests"}
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {ENT_PART8.interests.map((opt) => {
                const checked = p.interests.includes(opt.id);
                return (
                  <label
                    key={opt.id}
                    className={`flex min-h-[44px] items-center gap-3 rounded-[8px] border px-4 py-2 ${
                      checked ? "border-[#14415F] bg-[#F0F7FB]" : "border-[#CBD5E1]"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => {
                        const next = checked
                          ? p.interests.filter((id) => id !== opt.id)
                          : [...p.interests, opt.id];
                        onUpdate({ popskills: { ...p, interests: next } });
                      }}
                      className="h-4 w-4 accent-[#14415F]"
                    />
                    <span className="text-sm font-medium">{entLabel(opt, locale)}</span>
                  </label>
                );
              })}
            </div>
          </div>
        ) : null}
        {qPage === 1 ? (
          <div className="space-y-3">
            <p className="text-base font-semibold text-[#18181B]">
              {locale === "fr"
                ? "Souhaitez-vous obtenir votre score entreprise ?"
                : "Would you like your company score?"}
            </p>
            <div className="flex flex-wrap gap-2">
              {ENT_PART8.wantsScore.map((opt) => {
                const active =
                  p.wantsEnterpriseScore === null
                    ? false
                    : opt.id === "oui"
                      ? p.wantsEnterpriseScore === true
                      : p.wantsEnterpriseScore === false;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      onUpdate({
                        popskills: { ...p, wantsEnterpriseScore: opt.id === "oui" },
                      })
                    }
                    className={`rounded-full border px-4 py-2 text-sm font-medium ${
                      active
                        ? "border-[#14415F] bg-[#14415F] text-white"
                        : "border-[#CBD5E1] text-[#334155]"
                    }`}
                  >
                    {entLabel(opt, locale)}
                  </button>
                );
              })}
            </div>
            {p.wantsEnterpriseScore === null ? (
              <p className="text-xs text-[#64748B]">
                {locale === "fr" ? "Choisissez Oui ou Non pour continuer." : "Choose Yes or No to continue."}
              </p>
            ) : null}
          </div>
        ) : null}
      </AuditCard>
    );
  }

  if (step === "resultats") {
    const breakdownLabels = {
      culture: locale === "fr" ? "Culture" : "Culture",
      softSkillsMaturity: locale === "fr" ? "Maturité soft-skills" : "Soft-skills maturity",
      integrationCapacity: locale === "fr" ? "Capacité d'intégration" : "Integration capacity",
      talentOpenness: locale === "fr" ? "Ouverture aux talents" : "Talent openness",
      trainingEngagement: locale === "fr" ? "Engagement formation" : "Training engagement",
      global: locale === "fr" ? "Score global" : "Global score",
    };

    return (
      <AuditCard
        stepNum={8}
        title={locale === "fr" ? "Vos résultats" : "Your results"}
        locale={locale}
      >
        <p className="text-base text-[#71717A]">
          {locale === "fr"
            ? "Voici le diagnostic de votre entreprise basé sur vos réponses."
            : "Here is your company diagnostic based on your answers."}
        </p>

        {enterpriseScore ? (
          <div className="rounded-2xl bg-[#F0F7FB] p-5">
            <p className="text-sm font-semibold text-[#14415F]">
              {breakdownLabels.global}
            </p>
            <p className="text-4xl font-bold text-[#14415F]">{enterpriseScore.global}/100</p>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <ScoreRow label={breakdownLabels.culture} value={enterpriseScore.culture} />
              <ScoreRow
                label={breakdownLabels.softSkillsMaturity}
                value={enterpriseScore.softSkillsMaturity}
              />
              <ScoreRow
                label={breakdownLabels.integrationCapacity}
                value={enterpriseScore.integrationCapacity}
              />
              <ScoreRow
                label={breakdownLabels.talentOpenness}
                value={enterpriseScore.talentOpenness}
              />
              <ScoreRow
                label={breakdownLabels.trainingEngagement}
                value={enterpriseScore.trainingEngagement}
              />
            </div>
          </div>
        ) : null}

        {intelligence ? (
          <>
            {intelligence.recommendedFormations.length > 0 ? (
              <div>
                <h3 className="mb-2 text-lg font-semibold text-[#18181B]">
                  {locale === "fr" ? "Formations recommandées" : "Recommended training"}
                </h3>
                <ul className="list-inside list-disc text-sm text-[#334155]">
                  {intelligence.recommendedFormations.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            {intelligence.sourcingSectors.length > 0 ? (
              <div>
                <h3 className="mb-2 text-lg font-semibold text-[#18181B]">
                  {locale === "fr" ? "Secteurs de sourcing" : "Sourcing sectors"}
                </h3>
                <ul className="list-inside list-disc text-sm text-[#334155]">
                  {intelligence.sourcingSectors.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            {intelligence.turnoverRisks.length > 0 ? (
              <div>
                <h3 className="mb-2 text-lg font-semibold text-[#18181B]">
                  {locale === "fr" ? "Risques de turn-over" : "Turnover risks"}
                </h3>
                <ul className="list-inside list-disc text-sm text-[#334155]">
                  {intelligence.turnoverRisks.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            {intelligence.hrPriorityActions.length > 0 ? (
              <div>
                <h3 className="mb-2 text-lg font-semibold text-[#18181B]">
                  {locale === "fr" ? "Actions RH prioritaires" : "Priority HR actions"}
                </h3>
                <ul className="list-inside list-disc text-sm text-[#334155]">
                  {intelligence.hrPriorityActions.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ) : null}
          </>
        ) : null}
      </AuditCard>
    );
  }

  return null;
}

export function validateEnterpriseStep(
  step: EnterpriseOnboardingStepKey,
  state: EnterpriseOnboardingState,
): boolean {
  const qPage = getEnterpriseQuestionPage(step, state);

  if (step === "identification") {
    const id = state.identification;
    switch (qPage) {
      case 0:
        return Boolean(id.companyName.trim());
      case 1:
        return Boolean(id.contactFullName.trim());
      case 2:
        return Boolean(id.contactFunction);
      case 3:
        return Boolean(id.contactEmail.trim());
      case 4:
        return Boolean(id.companySize);
      case 5:
        return Boolean(id.city.trim());
      case 6: {
        const digits = id.siret.replace(/\s+/g, "");
        return /^\d{14}$/.test(digits);
      }
      case 7:
        return Boolean(id.sectorId);
      default:
        return false;
    }
  }
  if (step === "culture") {
    const c = state.culture;
    if (qPage === 0) return c.companyValues.length === ENT_PART2.valuesPickCount;
    if (qPage === 1) return Boolean(c.environmentType);
    if (qPage === 2) return Boolean(c.managementMode);
    return false;
  }
  if (step === "recrutement") {
    const r = state.recruitment;
    if (qPage === 0) return Boolean(r.currentlyRecruiting);
    if (qPage === 1) return Boolean(r.soughtProfiles.trim());
    if (qPage === 2) return r.difficulties.length > 0;
    if (qPage === 3) return r.failureReasons.length > 0;
    return false;
  }
  if (step === "soft-skills") {
    const ss = state.softSkills;
    if (ss.softSkillsPage === 0) {
      return ss.selectedSoftSkills.length === ENT_PART4.pickCount;
    }
    const ranked =
      ss.rankedPrioritySoftSkills.length === ss.selectedSoftSkills.length
        ? ss.rankedPrioritySoftSkills
        : ss.selectedSoftSkills;
    return ranked.length >= ENT_PART4.rankCount;
  }
  if (step === "matching") {
    const m = state.matching;
    if (qPage === 0) return Boolean(m.recruitmentPriority);
    if (qPage === 1) return Boolean(m.softSkillsHireReadiness);
    if (qPage === 2) return m.profileOpenness.length > 0;
    return false;
  }
  if (step === "formation") {
    const t = state.training;
    if (qPage === 0) return Boolean(t.trainsSoftSkills);
    if (qPage === 1) return t.trainingTopics.length > 0;
    if (qPage === 2) return Boolean(t.hrPriority);
    return false;
  }
  if (step === "integration") {
    const i = state.integration;
    if (qPage === 0) return Boolean(i.welcomeCapacity);
    if (qPage === 1) return Boolean(i.supervisionCapacity);
    if (qPage === 2) return i.successOutcomes.length > 0;
    return false;
  }
  if (step === "popskills") {
    const p = state.popskills;
    if (qPage === 0) return p.interests.length > 0;
    if (qPage === 1) return p.wantsEnterpriseScore !== null;
    return false;
  }
  return true;
}
