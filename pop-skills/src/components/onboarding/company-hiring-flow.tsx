"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Urbanist } from "next/font/google";
import { CompanyOnboardingSplitLayout } from "@/components/onboarding/company-onboarding-split-layout";
import { COMPANY_JOURNEY_TOTAL_STEPS } from "@/lib/onboarding/company-journey-copy";
import type { CompanyProfilePayload } from "@/lib/onboarding/company-types";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { signupPrimaryButtonClass } from "@/lib/auth-ui";

type Locale = "fr" | "en";

const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const SKILL_KEYS = [
  "Communication",
  "Leadership",
  "Travail d'équipe",
  "Gestion du temps",
  "Adaptabilité",
  "Résolution de problèmes",
  "Créativité",
  "Esprit critique",
  "Intelligence émotionnelle",
  "Négociation",
] as const;

type Urgency = "low" | "normal" | "urgent";

const copy: Record<
  Locale,
  {
    stepLabel: (n: number, total: number) => string;
    title: string;
    subtitle: string;
    roles: string;
    rolesPh: string;
    rolesHint: string;
    skills: string;
    skillsHint: string;
    urgency: string;
    urgencyLabels: Record<Urgency, string>;
    description: string;
    descriptionPh: string;
    back: string;
    continue: string;
    saving: string;
  }
> = {
  fr: {
    stepLabel: (n, total) => `ÉTAPE ${n}/${total}`,
    title: "Besoins en recrutement",
    subtitle:
      "Décrivez les postes recherchés et les compétences clés pour un matching optimal avec les candidats.",
    roles: "Postes recherchés",
    rolesPh: "Ex : Développeur web, Chef de projet...",
    rolesHint:
      "Tapez pour rechercher parmi les postes suggérés ou saisissez un poste personnalisé",
    skills: "Compétences recherchées",
    skillsHint:
      "Sélectionnez les soft skills que vous recherchez chez vos candidats",
    urgency: "Niveau d'urgence",
    urgencyLabels: { low: "Faible", normal: "Normal", urgent: "Urgent" },
    description: "Description des besoins",
    descriptionPh:
      "Décrivez vos besoins en recrutement, le contexte des postes à pourvoir...",
    back: "Précédent",
    continue: "Continuer",
    saving: "Enregistrement…",
  },
  en: {
    stepLabel: (n, total) => `STEP ${n}/${total}`,
    title: "Hiring needs",
    subtitle:
      "Describe open roles and key skills to improve candidate matching.",
    roles: "Open roles",
    rolesPh: "e.g. Frontend developer, Product manager...",
    rolesHint: "Type to search suggested roles or enter a custom role",
    skills: "Required skills",
    skillsHint: "Select the soft skills you expect from candidates",
    urgency: "Urgency level",
    urgencyLabels: { low: "Low", normal: "Normal", urgent: "Urgent" },
    description: "Needs description",
    descriptionPh: "Describe your hiring context and expectations...",
    back: "Previous",
    continue: "Continue",
    saving: "Saving…",
  },
};

type Props = {
  locale: Locale;
  initialProfile: CompanyProfilePayload;
};

const STEP_INDEX = 2;

const fieldClass =
  "box-border h-[44px] w-full min-w-0 max-w-none rounded-[12px] border border-[#E2E8F0] bg-[#F4F4F5] p-3 text-sm font-normal leading-5 text-[#18181B] outline-none transition placeholder:text-[#71717A] focus:border-[#14415F] focus:ring-2 focus:ring-[#14415F]/20";
const sectionTitleClass = "mb-1.5 block text-sm font-medium leading-[143%] text-[#18181B]";
const ROLE_SUGGESTIONS = [
  "Data Analyst",
  "Business Analyst",
  "Project Manager",
  "Developer",
  "Product Manager",
] as const;

export function CompanyHiringFlow({ locale, initialProfile }: Props) {
  const t = copy[locale];
  const router = useRouter();
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);

  const [roles, setRoles] = useState(initialProfile.hiringRoles);
  const [roleInput, setRoleInput] = useState("");
  const [showRoleOptions, setShowRoleOptions] = useState(false);
  const [selectedRoles, setSelectedRoles] = useState<string[]>(
    initialProfile.hiringRoles
      .split(",")
      .map((v) => v.trim())
      .filter(Boolean),
  );
  const [skills, setSkills] = useState<string[]>(initialProfile.hiringSoftSkills);
  const [urgency, setUrgency] = useState<Urgency>(
    (initialProfile.hiringUrgency as Urgency) || "normal",
  );
  const [description, setDescription] = useState(initialProfile.hiringDescription);
  const [saving, setSaving] = useState(false);

  function toggleSkill(skill: string) {
    setSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill],
    );
  }

  function addRole(role: string) {
    const r = role.trim();
    if (!r) return;
    setSelectedRoles((prev) => (prev.includes(r) ? prev : [...prev, r]));
    setRoleInput("");
    setShowRoleOptions(false);
  }

  function removeRole(role: string) {
    setSelectedRoles((prev) => prev.filter((v) => v !== role));
  }

  async function onContinue() {
    setSaving(true);
    await supabase.auth.updateUser({
      data: {
        company_profile: {
          ...initialProfile,
          hiringRoles: selectedRoles.length ? selectedRoles.join(", ") : roles.trim(),
          hiringSoftSkills: skills,
          hiringUrgency: urgency,
          hiringDescription: description.trim(),
        },
        onboarding_current_path: "/onboarding/entreprise/contrat",
      },
    });
    setSaving(false);
    router.push(`/${locale}/onboarding/entreprise/contrat`);
    router.refresh();
  }

  return (
    <CompanyOnboardingSplitLayout
      locale={locale}
      activeStepIndex={STEP_INDEX}
      completedStepIndices={[0, 1]}
    >
      <div
        className={`${urbanist.className} w-full max-w-[660px] rounded-3xl border border-[#E8E8EA] bg-white p-6 shadow-[0_8px_30px_rgba(0,0,0,0.06)]`}
      >
        <div className="w-full">
          <p className="text-xs font-semibold uppercase leading-[134%] tracking-normal text-[#236EA0]">
            {t.stepLabel(STEP_INDEX + 1, COMPANY_JOURNEY_TOTAL_STEPS)}
          </p>
          <div className="mt-3 h-[4px] w-full overflow-hidden rounded-full bg-[#E2E8F0]" aria-hidden>
            <div
              className="h-full rounded-full"
              style={{
                width: `${((STEP_INDEX + 1) / COMPANY_JOURNEY_TOTAL_STEPS) * 100}%`,
                background: "linear-gradient(90deg, #14415E 0%, #1A6FA3 100%)",
              }}
            />
          </div>

          <h1 className="mt-6 text-2xl font-bold leading-[134%] text-[#18181B]">{t.title}</h1>
          <p className="mt-2 text-base leading-[150%] text-[#52525B]">{t.subtitle}</p>

          <div className="mt-6 flex flex-col gap-4">
            <div>
              <label className={sectionTitleClass}>{t.roles}</label>
              <div className="relative">
                <div className={`${fieldClass} flex items-center gap-2 overflow-hidden`}>
                  {selectedRoles.map((r) => (
                    <span
                      key={r}
                      className="inline-flex h-6 items-center gap-1 rounded-xl bg-[#236EA0] px-[6px] py-1 text-xs font-medium text-white"
                    >
                      {r}
                      <button
                        type="button"
                        onClick={() => removeRole(r)}
                        className="text-sm leading-none text-white/90"
                        aria-label="remove role"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                  <input
                    value={roleInput}
                    onChange={(e) => {
                      setRoleInput(e.target.value);
                      setShowRoleOptions(true);
                      setRoles(e.target.value);
                    }}
                    onFocus={() => setShowRoleOptions(true)}
                    onBlur={() => {
                      setTimeout(() => setShowRoleOptions(false), 120);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addRole(roleInput);
                      }
                    }}
                    placeholder={selectedRoles.length ? "" : t.rolesPh}
                    className="h-full flex-1 bg-transparent text-sm outline-none placeholder:text-[#71717A]"
                  />
                </div>
                {showRoleOptions ? (
                  <div className="absolute z-20 mt-1 w-full overflow-hidden rounded-3xl border border-[#E5E7EB] bg-white shadow-lg">
                    {ROLE_SUGGESTIONS.filter((r) =>
                      r.toLowerCase().includes(roleInput.toLowerCase()),
                    ).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => addRole(r)}
                        className="block w-full px-4 py-2 text-left text-base font-normal text-[#18181B] hover:bg-[#F8FAFC]"
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
              <p className="mt-2 text-xs text-[#64748B]">{t.rolesHint}</p>
            </div>

            <div>
              <label className={sectionTitleClass}>
                {t.skills} <span className="text-red-600">*</span>
              </label>
              <p className="mb-2 text-xs text-[#64748B]">{t.skillsHint}</p>
              <div className="flex flex-wrap gap-2">
                {SKILL_KEYS.map((skill) => {
                  const active = skills.includes(skill);
                  return (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => toggleSkill(skill)}
                      className={`inline-flex h-9 items-center justify-center rounded-[888px] border border-[#CBD5E1] px-[15px] text-sm leading-[143%] transition ${
                        active
                          ? "border-[#059669] bg-[#ECFDF3] text-[#047857]"
                          : "bg-white text-[#334155]"
                      }`}
                    >
                      {active ? <span className="mr-1.5 text-sm leading-none">✓</span> : null}
                      {skill}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className={sectionTitleClass}>{t.urgency}</label>
              <div className="inline-flex gap-3">
                {(["low", "normal", "urgent"] as const).map((u) => {
                  const active = urgency === u;
                  return (
                    <button
                      key={u}
                      type="button"
                      onClick={() => setUrgency(u)}
                      className={`inline-flex h-8 w-[90px] items-center justify-center gap-1 rounded-2xl border px-[10px] py-[6px] text-sm font-medium leading-[143%] transition ${
                        active
                          ? "border-[#14415F] bg-[#14415F] text-white"
                          : "border-[#E2E8F0] bg-[#F1F5F9] text-[#14415F]"
                      }`}
                    >
                      {t.urgencyLabels[u]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className={sectionTitleClass}>{t.description}</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={t.descriptionPh}
                className={`${fieldClass} h-[96px] resize-none`}
              />
            </div>
          </div>

          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Link
              href={`/${locale}/onboarding/entreprise/culture`}
              className="inline-flex h-[52px] w-[125px] items-center justify-center gap-2 rounded-full border border-[#DEDEE0] bg-white px-4 py-[14px] text-base font-medium leading-6 text-[#18181B] transition hover:bg-[#F8FAFC]"
            >
              <span aria-hidden className="inline-flex h-4 w-4 items-center justify-center">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M10.5303 2.96967C10.8232 3.26256 10.8232 3.73744 10.5303 4.03033L6.56066 8L10.5303 11.9697C10.8232 12.2626 10.8232 12.7374 10.5303 13.0303C10.2374 13.3232 9.76256 13.3232 9.46967 13.0303L4.96967 8.53033C4.67678 8.23744 4.67678 7.76256 4.96967 7.46967L9.46967 2.96967C9.76256 2.67678 10.2374 2.67678 10.5303 2.96967Z"
                    fill="#18181B"
                  />
                </svg>
              </span>
              {t.back}
            </Link>
            <button
              type="button"
              disabled={saving}
              onClick={onContinue}
              className={`${signupPrimaryButtonClass} inline-flex !mt-0 h-[52px] !w-[125px] items-center justify-center gap-2 rounded-full bg-[#14415F] px-4 py-[14px] text-base font-medium leading-6`}
            >
              <span>{saving ? t.saving : t.continue}</span>
              {!saving ? (
                <span aria-hidden className="inline-flex h-4 w-4 items-center justify-center">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M5.46967 2.96967C5.76256 2.67678 6.23744 2.67678 6.53033 2.96967L11.0303 7.46967C11.3232 7.76256 11.3232 8.23744 11.0303 8.53033L6.53033 13.0303C6.23744 13.3232 5.76256 13.3232 5.46967 13.0303C5.17678 12.7374 5.17678 12.2626 5.46967 11.9697L9.43934 8L5.46967 4.03033C5.17678 3.73744 5.17678 3.26256 5.46967 2.96967Z"
                      fill="white"
                    />
                  </svg>
                </span>
              ) : null}
            </button>
          </div>
        </div>
      </div>
    </CompanyOnboardingSplitLayout>
  );
}
