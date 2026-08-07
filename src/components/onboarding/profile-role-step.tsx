"use client";

import Image from "next/image";
import Link from "next/link";
import { Manrope } from "next/font/google";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
});

export type OnboardingProfileKind =
  | "student"
  | "remobilization"
  | "reconversion"
  | "company";

type Locale = "fr" | "en";

const copy: Record<
  Locale,
  {
    badge: string;
    title: string;
    subtitle: string;
    recruitSeparator: string;
    continue: string;
    saving: string;
    error: string;
    options: Record<
      OnboardingProfileKind,
      { title: string; description: string }
    >;
  }
> = {
  fr: {
    badge: "Profil",
    title: "Quel est votre profil ?",
    subtitle: "Sélectionnez celui qui vous correspond le mieux.",
    recruitSeparator: "Vous recrutez ?",
    continue: "Continuer",
    saving: "Enregistrement…",
    error: "Impossible d’enregistrer. Réessayez.",
    options: {
      student: {
        title: "Étudiant",
        description: "En formation ou récemment diplômé",
      },
      remobilization: {
        title: "Talents en remobilisation",
        description: "En recherche d’emploi ou de formation",
      },
      reconversion: {
        title: "Reconversion",
        description: "Changement de voie professionnelle",
      },
      company: {
        title: "Entreprise",
        description:
          "Recrutez les meilleurs talents grâce au matching de soft skills.",
      },
    },
  },
  en: {
    badge: "Profile",
    title: "What best describes you?",
    subtitle: "Pick the option that fits you best.",
    recruitSeparator: "Hiring?",
    continue: "Continue",
    saving: "Saving…",
    error: "Could not save. Please try again.",
    options: {
      student: {
        title: "Student",
        description: "In school or recently graduated",
      },
      remobilization: {
        title: "Talent in remobilization",
        description: "Looking for work or training",
      },
      reconversion: {
        title: "Career change",
        description: "Switching professional paths",
      },
      company: {
        title: "Company",
        description: "Hire the best talent with soft-skills matching.",
      },
    },
  },
};

/** Copy when the user is not logged in yet (e.g. `/rejoindre` → signup). */
const signupFlowCopy: Record<
  Locale,
  { badge: string; subtitle: string; cta: string; loginHint: string; login: string }
> = {
  fr: {
    badge: "Inscription",
    subtitle:
      "Choisissez un profil, puis créez votre compte pour démarrer le bon parcours.",
    cta: "Créer mon compte",
    loginHint: "Déjà un compte ?",
    login: "Connexion",
  },
  en: {
    badge: "Sign up",
    subtitle:
      "Pick a profile, then create your account to start the right path.",
    cta: "Create my account",
    loginHint: "Already have an account?",
    login: "Sign in",
  },
};

const ASSETS = {
  student: "/assets/onboarding/etudiant.svg",
  remobilization: "/assets/onboarding/talents-remobilisation.svg",
  reconversion: "/assets/onboarding/reconversion.svg",
  company: "/assets/onboarding/entreprise-icon.svg",
} as const;

type ProfileRoleStepProps = {
  locale: Locale;
  onContinue: (profile: OnboardingProfileKind) => void;
  /**
   * `authenticated` — save choice to Supabase then `onContinue` (logged-in onboarding).
   * `signup` — same UI; `onContinue` only (navigate to signup; no session write).
   */
  variant?: "authenticated" | "signup";
};

type TopProfileKind = "student" | "remobilization" | "reconversion";

/** Matches SVG icon tints: blue / orange / purple */
const PROFILE_TOP_THEMES: Record<
  TopProfileKind,
  { accent: string; iconCircleSelected: string; glow: string }
> = {
  student: {
    accent: "#2399D4",
    iconCircleSelected:
      "linear-gradient(135deg, #E5F3FF 0%, #C0E3F7 100%)",
    glow: "rgba(35, 153, 212, 0.15)",
  },
  remobilization: {
    accent: "#F99207",
    iconCircleSelected:
      "linear-gradient(135deg, #FFF4E5 0%, #F7D4A8 100%)",
    glow: "rgba(249, 146, 7, 0.15)",
  },
  reconversion: {
    accent: "#9333EA",
    iconCircleSelected:
      "linear-gradient(135deg, #F3E8FF 0%, #DCC0F7 100%)",
    glow: "rgba(147, 51, 234, 0.15)",
  },
};

/** Entreprise: indigo / building — border, glow, icon tile, radio */
const COMPANY_THEME = {
  accent: "#1140FF",
  glow: "rgba(17, 64, 255, 0.15)",
  iconTileSelected:
    "linear-gradient(135deg, #1140FF 0%, #6366F1 100%)",
} as const;

function selectedTopCardStyle(accent: string, glow: string): CSSProperties {
  return {
    boxShadow: `0px 8px 24px 0px ${glow}, 0px 0px 0px 1px ${accent}`,
  };
}

/** 18×18 radio; `accent` = icon color for border + fill when checked */
function RadioDot({
  checked,
  light,
  accent = "#2399D4",
  checkedInnerClassName,
}: {
  checked: boolean;
  light?: boolean;
  accent?: string;
  /** e.g. company row inner dot color */
  checkedInnerClassName?: string;
}) {
  const ring =
    "box-border inline-flex size-[18px] shrink-0 items-center justify-center rounded-full border-2 opacity-100 transition";
  if (light) {
    return (
      <span
        className={`${ring} ${
          checked
            ? "border-white bg-white"
            : "border-white/50 bg-transparent"
        }`}
        aria-hidden
      >
        {checked ? (
          <span
            className={`size-[6px] rounded-full ${checkedInnerClassName ?? "bg-[#1140FF]"}`}
          />
        ) : null}
      </span>
    );
  }
  return (
    <span
      className={ring}
      style={
        checked
          ? {
              borderColor: accent,
              backgroundColor: accent,
            }
          : {
              borderColor: "#CBD5E1",
              backgroundColor: "white",
            }
      }
      aria-hidden
    >
      {checked ? (
        <span className="size-[6px] rounded-full bg-white" />
      ) : null}
    </span>
  );
}

function isProfileKind(v: unknown): v is OnboardingProfileKind {
  return (
    v === "student" ||
    v === "remobilization" ||
    v === "reconversion" ||
    v === "company"
  );
}

export function ProfileRoleStep({
  locale,
  onContinue,
  variant = "authenticated",
}: ProfileRoleStepProps) {
  const base = copy[locale];
  const signup = signupFlowCopy[locale];
  const t =
    variant === "signup"
      ? {
          ...base,
          badge: signup.badge,
          subtitle: signup.subtitle,
          continue: signup.cta,
        }
      : base;
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const [selected, setSelected] = useState<OnboardingProfileKind | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (variant === "signup") return;
    let cancelled = false;
    void supabase.auth.getUser().then(({ data: { user } }) => {
      if (cancelled || !user) return;
      const raw = user.user_metadata?.onboarding_profile;
      if (isProfileKind(raw)) {
        setSelected(raw);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [supabase, variant]);

  async function handleContinue() {
    if (!selected) return;
    if (variant === "signup") {
      onContinue(selected);
      return;
    }
    setSaving(true);
    setError(null);
    const roleForApp = selected === "company" ? "company" : "student";
    const { error: updateError } = await supabase.auth.updateUser({
      data: {
        onboarding_profile: selected,
        role: roleForApp,
      },
    });
    setSaving(false);
    if (updateError) {
      setError(updateError.message || t.error);
      return;
    }
    onContinue(selected);
  }

  function optionCard(kind: TopProfileKind, iconSrc: string) {
    const isSelected = selected === kind;
    const o = t.options[kind];
    const theme = PROFILE_TOP_THEMES[kind];
    return (
      <label
        className={`flex min-h-[191px] min-w-0 cursor-pointer flex-col items-center rounded-2xl border-2 bg-white px-2 pb-5 pt-5 transition ${
          isSelected ? "" : "border-[#E2E8F0] hover:border-[#CBD5E1]"
        }`}
        style={{
          ...(isSelected
            ? {
                borderColor: theme.accent,
                ...selectedTopCardStyle(theme.accent, theme.glow),
              }
            : {}),
        }}
      >
        <input
          type="radio"
          name="onboarding-profile"
          value={kind}
          checked={isSelected}
          onChange={() => setSelected(kind)}
          className="sr-only"
        />
        <div
          className={`flex size-[52px] shrink-0 items-center justify-center rounded-full transition ${
            isSelected ? "" : "bg-[#F8FAFC]"
          }`}
          style={
            isSelected
              ? { backgroundImage: theme.iconCircleSelected }
              : undefined
          }
        >
          <Image
            src={iconSrc}
            alt=""
            width={24}
            height={24}
            className="opacity-100"
          />
        </div>
        <p className="mt-3 text-center text-sm font-medium leading-[143%] text-[#1E293B]">
          {o.title}
        </p>
        <p className="mt-1 flex-1 text-center text-xs font-normal leading-[134%] text-[#64748B]">
          {o.description}
        </p>
        <div className="mt-3 flex justify-center">
          <RadioDot checked={isSelected} accent={theme.accent} />
        </div>
      </label>
    );
  }

  const companyCardStyle = (selectedCompany: boolean): CSSProperties => ({
    backgroundImage: [
      "linear-gradient(0deg, rgba(2, 17, 100, 0.6), rgba(2, 17, 100, 0.6))",
      "linear-gradient(88.15deg, rgba(255, 95, 204, 0.2) 12.28%, rgba(245, 13, 147, 0.2) 99.52%)",
      "linear-gradient(268.05deg, #F1F9FE 6.76%, #1140FF 88.86%)",
    ].join(", "),
    ...(selectedCompany
      ? {
          ...selectedTopCardStyle(COMPANY_THEME.accent, COMPANY_THEME.glow),
          borderColor: COMPANY_THEME.accent,
        }
      : {}),
  });

  return (
    <div
      className="flex min-h-0 w-full max-w-[640px] flex-col gap-6 rounded-3xl border border-[#E8E8EA] bg-white p-5 opacity-100 shadow-[0_8px_30px_rgba(0,0,0,0.06)] sm:p-10 md:min-h-[627px]"
    >
      <header className="flex flex-col gap-3">
        <p className="text-[12px] font-semibold uppercase leading-[134%] tracking-normal text-[#236EA0]">
          {t.badge}
        </p>
        <h1 className="text-2xl font-bold leading-[134%] tracking-normal text-[#18181B]">
          {t.title}
        </h1>
        <p className="text-base font-normal leading-[150%] tracking-normal text-[#52525B]">
          {t.subtitle}
        </p>
      </header>

      <div
        className="grid grid-cols-1 gap-3 md:grid-cols-3"
        role="radiogroup"
        aria-label={t.title}
      >
        {optionCard("student", ASSETS.student)}
        {optionCard("remobilization", ASSETS.remobilization)}
        {optionCard("reconversion", ASSETS.reconversion)}
      </div>

      <div className="relative flex items-center py-2">
        <div className="h-px min-w-0 flex-1 bg-[#E2E8F0]" />
        <span className="shrink-0 px-4 text-sm font-medium text-[#71717A]">
          {t.recruitSeparator}
        </span>
        <div className="h-px min-w-0 flex-1 bg-[#E2E8F0]" />
      </div>

      <label
        className={`${manrope.className} relative flex min-h-[104px] w-full max-w-[560px] cursor-pointer items-center gap-4 self-center overflow-hidden rounded-2xl border-2 p-6 text-white transition sm:pl-[26px] sm:pr-6 sm:pt-6 sm:pb-6 ${
          selected === "company" ? "" : "border-white/25"
        }`}
        style={companyCardStyle(selected === "company")}
      >
        <input
          type="radio"
          name="onboarding-profile"
          value="company"
          checked={selected === "company"}
          onChange={() => setSelected("company")}
          className="sr-only"
        />
        <div
          className={`flex size-14 shrink-0 items-center justify-center rounded-[14px] transition ${
            selected === "company" ? "" : "bg-[#021164]/85"
          }`}
          style={
            selected === "company"
              ? { backgroundImage: COMPANY_THEME.iconTileSelected }
              : undefined
          }
        >
          <Image
            src={ASSETS.company}
            alt=""
            width={28}
            height={28}
            className="opacity-100"
          />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-base font-bold leading-6 tracking-normal text-white">
            {t.options.company.title}
          </p>
          <p className="mt-1 text-xs font-normal leading-[18px] tracking-normal text-white/90">
            {t.options.company.description}
          </p>
        </div>
        <RadioDot
          checked={selected === "company"}
          accent={COMPANY_THEME.accent}
        />
      </label>

      {error ? (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      ) : null}

      <button
        type="button"
        disabled={!selected || saving}
        onClick={handleContinue}
        className="inline-flex h-[52px] w-full select-none items-center justify-center gap-2 rounded-full bg-[#14415F] px-6 text-sm font-semibold text-white transition hover:bg-[#0f3550] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#14415F]/40 disabled:opacity-50"
      >
        <span>{saving ? t.saving : t.continue}</span>
        {!saving ? (
          <span aria-hidden className="text-lg leading-none">
            →
          </span>
        ) : null}
      </button>

      {variant === "signup" ? (
        <p className="text-center text-sm text-[#64748B]">
          {signup.loginHint}{" "}
          <Link
            href={
              selected
                ? `/${locale}/auth/login?profile=${encodeURIComponent(selected)}&next=${encodeURIComponent(`/${locale}/onboarding/profile`)}`
                : `/${locale}/auth/login?next=${encodeURIComponent(`/${locale}/onboarding/profile`)}`
            }
            className="font-medium text-[#236EA0] hover:underline"
          >
            {signup.login}
          </Link>
        </p>
      ) : null}
    </div>
  );
}
