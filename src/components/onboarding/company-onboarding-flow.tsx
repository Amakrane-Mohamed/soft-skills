"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Urbanist } from "next/font/google";
import { CompanyOnboardingSplitLayout } from "@/components/onboarding/company-onboarding-split-layout";
import {
  EMPTY_COMPANY_PROFILE,
  type CompanyProfilePayload,
} from "@/lib/onboarding/company-types";
import { COMPANY_JOURNEY_TOTAL_STEPS } from "@/lib/onboarding/company-journey-copy";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { signupPrimaryButtonClass } from "@/lib/auth-ui";
import { normalizeWebsiteUrl, urlErrorMessage, validateOptionalUrl } from "@/lib/url-validation";

const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

type Locale = "fr" | "en";

const copy: Record<
  Locale,
  {
    stepLabel: (n: number, total: number) => string;
    infoTitle: string;
    infoSubtitle: string;
    companyName: string;
    companyNamePh: string;
    siret: string;
    siretPh: string;
    city: string;
    cityPh: string;
    industry: string;
    industryPh: string;
    size: string;
    sizePh: string;
    website: string;
    websitePh: string;
    websiteHint: string;
    websiteInvalid: string;
    cancel: string;
    continue: string;
    saving: string;
    errorRequired: string;
    errorSave: string;
    sectors: { value: string; label: string }[];
    sizes: { value: string; label: string }[];
  }
> = {
  fr: {
    stepLabel: (n, total) => `ÉTAPE ${n}/${total}`,
    infoTitle: "Informations de l'entreprise",
    infoSubtitle:
      "Ces informations nous permettent de créer votre profil entreprise sur la plateforme PopSkills.",
    companyName: "Nom de l'entreprise",
    companyNamePh: "Ex : Acme Corp",
    siret: "Numéro SIRET",
    siretPh: "Ex : 123 456 789 00012",
    city: "Ville",
    cityPh: "Ex : Paris",
    industry: "Secteur d'activité",
    industryPh: "Choisir un secteur",
    size: "Taille de l'entreprise",
    sizePh: "Choisir la taille",
    website: "Siteweb",
    websitePh: "www.exemple.com",
    websiteHint: "Exemple : www.exemple.com",
    websiteInvalid: "URL invalide. Exemple : www.exemple.com",
    cancel: "Annuler",
    continue: "Continuer",
    saving: "Enregistrement…",
    errorRequired: "Remplissez les champs obligatoires (nom, SIRET, secteur, taille).",
    errorSave: "Enregistrement impossible. Réessayez.",
    sectors: [
      { value: "", label: "Choisir un secteur" },
      { value: "tech", label: "Technologie & numérique" },
      { value: "rh", label: "Ressources humaines / Conseil" },
      { value: "finance", label: "Finance & assurance" },
      { value: "industry", label: "Industrie & production" },
      { value: "retail", label: "Commerce & distribution" },
      { value: "health", label: "Santé & social" },
      { value: "other", label: "Autre" },
    ],
    sizes: [
      { value: "", label: "Choisir la taille" },
      { value: "1-10", label: "1 à 10 employés" },
      { value: "11-50", label: "11 à 50 employés" },
      { value: "51-200", label: "51 à 200 employés" },
      { value: "200+", label: "Plus de 200 employés" },
    ],
  },
  en: {
    stepLabel: (n, total) => `STEP ${n}/${total}`,
    infoTitle: "Company information",
    infoSubtitle:
      "This information is used to create your company profile on PopSkills.",
    companyName: "Company name",
    companyNamePh: "e.g. Acme Corp",
    siret: "SIRET / ID number",
    siretPh: "e.g. 123 456 789 00012",
    city: "City",
    cityPh: "e.g. Paris",
    industry: "Industry",
    industryPh: "Choose a sector",
    size: "Company size",
    sizePh: "Choose size",
    website: "Website",
    websitePh: "www.example.com",
    websiteHint: "Example: www.example.com",
    websiteInvalid: "Invalid URL. Example: www.example.com",
    cancel: "Cancel",
    continue: "Continue",
    saving: "Saving…",
    errorRequired: "Please fill required fields (name, ID, sector, size).",
    errorSave: "Could not save. Please try again.",
    sectors: [
      { value: "", label: "Choose a sector" },
      { value: "tech", label: "Technology & digital" },
      { value: "rh", label: "HR & consulting" },
      { value: "finance", label: "Finance & insurance" },
      { value: "industry", label: "Industry & manufacturing" },
      { value: "retail", label: "Retail & distribution" },
      { value: "health", label: "Health & social" },
      { value: "other", label: "Other" },
    ],
    sizes: [
      { value: "", label: "Choose size" },
      { value: "1-10", label: "1–10 employees" },
      { value: "11-50", label: "11–50 employees" },
      { value: "51-200", label: "51–200 employees" },
      { value: "200+", label: "200+ employees" },
    ],
  },
};

type Props = {
  locale: Locale;
  initialProfile: CompanyProfilePayload;
};

const STEP_INDEX = 0;

const companyFieldClass =
  "box-border h-[44px] w-full min-w-0 max-w-none rounded-[12px] border border-[#E2E8F0] bg-[#F4F4F5] p-3 text-sm font-normal leading-5 text-[#18181B] outline-none transition placeholder:text-[#71717A] focus:border-[#14415F] focus:ring-2 focus:ring-[#14415F]/20";

export function CompanyOnboardingFlow({ locale, initialProfile }: Props) {
  const t = copy[locale];
  const router = useRouter();
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);

  const [companyName, setCompanyName] = useState(initialProfile.companyName);
  const [siret, setSiret] = useState(initialProfile.siret);
  const [city, setCity] = useState(initialProfile.city);
  const [industry, setIndustry] = useState(initialProfile.industry);
  const [size, setSize] = useState(initialProfile.size);
  const [website, setWebsite] = useState(initialProfile.website);
  const [contactEmail] = useState(initialProfile.contactEmail);
  const [phone] = useState(initialProfile.phone);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [websiteError, setWebsiteError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setWebsiteError(null);
    const name = companyName.trim();
    const siretVal = siret.trim();
    if (!name || !siretVal || !industry || !size) {
      setError(t.errorRequired);
      return;
    }
    const urlCheck = validateOptionalUrl(website);
    if (!urlCheck.ok) {
      setWebsiteError(urlErrorMessage(urlCheck, locale));
      return;
    }
    setSaving(true);
    const payload: CompanyProfilePayload = {
      companyName: name,
      siret: siretVal,
      city: city.trim(),
      industry,
      size,
      website: urlCheck.normalized,
      cultureType: initialProfile.cultureType,
      hiringRoles: initialProfile.hiringRoles,
      hiringSoftSkills: initialProfile.hiringSoftSkills,
      hiringUrgency: initialProfile.hiringUrgency,
      hiringDescription: initialProfile.hiringDescription,
      contactEmail: contactEmail.trim(),
      phone: phone.trim(),
      contactFullName: initialProfile.contactFullName,
      addressLine: initialProfile.addressLine,
      logoUrl: initialProfile.logoUrl,
    };
    const { error: upErr } = await supabase.auth.updateUser({
      data: {
        company_profile: payload,
        onboarding_current_path: "/onboarding/entreprise/culture",
      },
    });
    setSaving(false);
    if (upErr) {
      setError(t.errorSave);
      return;
    }
    router.push(`/${locale}/onboarding/entreprise/culture`);
    router.refresh();
  }

  return (
    <CompanyOnboardingSplitLayout locale={locale} activeStepIndex={STEP_INDEX}>
      <form
        onSubmit={handleSubmit}
        className={`${urbanist.className} w-full max-w-[560px] rounded-[28px] border border-[#E8E8EA] bg-white p-6 shadow-[0_8px_30px_rgba(0,0,0,0.06)] sm:p-7`}
      >
        <div className="w-full max-w-[500px]">
        <p className="text-xs font-semibold uppercase leading-[134%] tracking-normal text-[#236EA0]">
          {t.stepLabel(STEP_INDEX + 1, COMPANY_JOURNEY_TOTAL_STEPS)}
        </p>

        <div
          className="mt-3 h-[4px] w-full overflow-hidden rounded-full bg-[#E2E8F0]"
          aria-hidden
        >
          <div
            className="h-full rounded-full"
            style={{
              width: "calc(100% - 435px)",
              background: "linear-gradient(90deg, #14415E 0%, #1A6FA3 100%)",
            }}
          />
        </div>

        <h1 className="mt-5 text-[34px] font-bold leading-[110%] text-[#18181B]">
          {t.infoTitle}
        </h1>
        <p className="mt-2 text-sm leading-[150%] text-[#52525B]">
          {t.infoSubtitle}
        </p>

        <div className="mt-6 flex flex-col gap-3">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#18181B]">
              {t.companyName}{" "}
              <span className="text-red-600" aria-hidden>
                *
              </span>
            </label>
            <input
              required
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder={t.companyNamePh}
              className={companyFieldClass}
              autoComplete="organization"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#18181B]">
                {t.siret}{" "}
                <span className="text-red-600" aria-hidden>
                  *
                </span>
              </label>
              <input
                required
                value={siret}
                onChange={(e) => setSiret(e.target.value)}
                placeholder={t.siretPh}
                className={companyFieldClass}
                inputMode="numeric"
                autoComplete="off"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#18181B]">
                {t.city}
              </label>
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder={t.cityPh}
                className={companyFieldClass}
                autoComplete="address-level2"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#18181B]">
                {t.industry}{" "}
                <span className="text-red-600" aria-hidden>
                  *
                </span>
              </label>
              <select
                required
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className={`${companyFieldClass} appearance-none`}
              >
                {t.sectors.map((opt) => (
                  <option key={opt.value || "empty"} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#18181B]">
                {t.size}{" "}
                <span className="text-red-600" aria-hidden>
                  *
                </span>
              </label>
              <select
                required
                value={size}
                onChange={(e) => setSize(e.target.value)}
                className={`${companyFieldClass} appearance-none`}
              >
                {t.sizes.map((opt) => (
                  <option key={opt.value || "empty"} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#18181B]">
              {t.website}
            </label>
            <input
              type="text"
              inputMode="url"
              value={website}
              onChange={(e) => {
                setWebsite(e.target.value);
                setWebsiteError(null);
              }}
              onBlur={() => {
                const trimmed = website.trim();
                if (!trimmed) {
                  setWebsiteError(null);
                  return;
                }
                const check = validateOptionalUrl(trimmed);
                if (!check.ok) {
                  setWebsiteError(urlErrorMessage(check, locale));
                } else {
                  setWebsite(normalizeWebsiteUrl(trimmed));
                  setWebsiteError(null);
                }
              }}
              placeholder={t.websitePh}
              className={companyFieldClass}
              autoComplete="url"
            />
            <p className="mt-1 text-xs text-[#64748B]">{t.websiteHint}</p>
            {websiteError ? (
              <p className="mt-1 text-xs text-red-600" role="alert">
                {websiteError}
              </p>
            ) : null}
          </div>
        </div>

        {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}

        <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Link
            href={`/${locale}/rejoindre`}
            className="inline-flex h-12 items-center justify-center rounded-full border border-[#E2E8F0] bg-white px-6 text-sm font-semibold text-[#14415F] transition hover:bg-[#F8FAFC]"
          >
            {t.cancel}
          </Link>
          <button
            type="submit"
            disabled={saving}
            className={`${signupPrimaryButtonClass} inline-flex !mt-0 h-[52px] !w-[125px] items-center justify-center gap-2 rounded-full px-4 py-[14px]`}
          >
            <span>{saving ? t.saving : t.continue}</span>
            {!saving ? (
              <span aria-hidden className="text-lg leading-none">
                →
              </span>
            ) : null}
          </button>
        </div>
        </div>
      </form>
    </CompanyOnboardingSplitLayout>
  );
}

