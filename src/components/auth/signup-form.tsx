"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import {
  signupFieldClass,
  signupGoogleButtonClass,
  signupPrimaryButtonClass,
} from "@/lib/auth-ui";
import { SHOW_GOOGLE_AUTH } from "@/lib/auth-features";
import { signInWithOAuthAndRedirect } from "@/lib/supabase/oauth-browser";
import { createSignupSchema, type SignupInput } from "@/lib/schemas/auth";
import type { OnboardingProfileKind } from "@/components/onboarding/profile-role-step";
import {
  getPostSignupDestination,
  parseSignupProfileQuery,
  roleForProfile,
} from "@/lib/onboarding/post-signup";

type Locale = "fr" | "en";

const copy: Record<
  Locale,
  {
    badge: string;
    title: string;
    subtitle: string;
    lastName: string;
    lastNamePh: string;
    firstName: string;
    firstNamePh: string;
    email: string;
    emailPlaceholder: string;
    password: string;
    passwordPlaceholder: string;
    submit: string;
    separator: string;
    google: string;
    hasAccount: string;
    signIn: string;
    checkEmail: string;
    /** Shown when e-mail confirmation is required on entreprise signup */
    checkEmailCompanyHint: string;
    genericError: string;
    emailRateLimitError: string;
  }
> = {
  fr: {
    badge: "Inscription",
    title: "Créer votre compte",
    subtitle: "Remplissez vos informations pour démarrer.",
    lastName: "Nom",
    lastNamePh: "Votre nom",
    firstName: "Prénom",
    firstNamePh: "Votre prénom",
    email: "Email",
    emailPlaceholder: "votre@email.com",
    password: "Mot de passe",
    passwordPlaceholder: "Au moins 8 caractères",
    submit: "Créer mon compte",
    separator: "ou",
    google: "Continuer avec Google",
    hasAccount: "Déjà un compte ?",
    signIn: "Se connecter",
    checkEmail:
      "Nous vous avons envoyé un e-mail de confirmation. Ouvrez-le et cliquez sur le lien pour activer votre compte — vous serez alors redirigé·e vers la suite.",
    checkEmailCompanyHint:
      "Pour l’espace entreprise, la suite est l’étape « Informations de l’entreprise ». Si vous êtes déjà confirmé, connectez-vous ci-dessous.",
    genericError: "Impossible de créer le compte. Réessayez.",
    emailRateLimitError:
      "Limite d’envoi d’e-mails Supabase atteinte. Réessayez plus tard, ou désactivez la confirmation par e-mail dans Supabase (Authentication).",
  },
  en: {
    badge: "Sign up",
    title: "Create your account",
    subtitle: "Fill in your details to get started.",
    lastName: "Last name",
    lastNamePh: "Your last name",
    firstName: "First name",
    firstNamePh: "Your first name",
    email: "Email",
    emailPlaceholder: "your@email.com",
    password: "Password",
    passwordPlaceholder: "At least 8 characters",
    submit: "Create my account",
    separator: "or",
    google: "Continue with Google",
    hasAccount: "Already have an account?",
    signIn: "Sign in",
    checkEmail:
      "We sent a confirmation email. Open it and click the link to activate your account — you’ll be redirected to continue.",
    checkEmailCompanyHint:
      "For the company path, you’ll continue with “Company information”. Already confirmed? Sign in below.",
    genericError: "Could not create account. Please try again.",
    emailRateLimitError:
      "Supabase email limit reached. Try again later, or disable email confirmation in Supabase (Authentication).",
  },
};

function formatSignupAuthError(
  message: string | undefined,
  t: (typeof copy)["fr"],
): string {
  const m = (message ?? "").toLowerCase();
  if (
    m.includes("email rate limit") ||
    m.includes("over_email_send_rate")
  ) {
    return t.emailRateLimitError;
  }
  return message?.trim() || t.genericError;
}

const labelClass = "text-sm font-medium leading-[143%] text-[#18181B]";

type SignupFormProps = {
  locale: Locale;
  /** Optional `?profile=` from `/rejoindre`; if omitted, user picks role after sign-up on `/onboarding/profile`. */
  profileQuery: string | null;
  className?: string;
};

export function SignupForm({ locale, profileQuery, className }: SignupFormProps) {
  const t = copy[locale];
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [needsEmailConfirmation, setNeedsEmailConfirmation] = useState(false);

  const selectedProfile: OnboardingProfileKind | null = parseSignupProfileQuery(
    profileQuery,
  );
  const companySignup = selectedProfile === "company";

  const form = useForm<SignupInput>({
    resolver: zodResolver(createSignupSchema(locale)),
    defaultValues: {
      lastName: "",
      firstName: "",
      email: "",
      password: "",
    },
    mode: "onBlur",
    reValidateMode: "onChange",
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setSubmitting(true);
    setAuthError(null);
    setNeedsEmailConfirmation(false);

    const origin = window.location.origin;
    const fullName = `${values.firstName} ${values.lastName}`.trim();

    const profileMeta: Record<string, string> =
      selectedProfile !== null
        ? {
            onboarding_profile: selectedProfile,
            role: roleForProfile(selectedProfile),
          }
        : {};

    const callbackUrl =
      selectedProfile !== null
        ? `${origin}/${locale}/auth/callback?profile=${encodeURIComponent(selectedProfile)}`
        : `${origin}/${locale}/auth/callback`;

    const { data, error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: {
        emailRedirectTo: callbackUrl,
        data: {
          full_name: fullName,
          first_name: values.firstName,
          last_name: values.lastName,
          ...profileMeta,
        },
      },
    });

    setSubmitting(false);

    if (error) {
      setAuthError(formatSignupAuthError(error.message, t));
      return;
    }

    if (data.session) {
      router.push(getPostSignupDestination(locale, selectedProfile));
      router.refresh();
      return;
    }

    setNeedsEmailConfirmation(true);
  });

  async function onGoogle() {
    setOauthLoading(true);
    setAuthError(null);
    const origin = window.location.origin;
    const params = new URLSearchParams();
    if (selectedProfile !== null) {
      params.set("profile", selectedProfile);
    }
    const qs = params.toString();
    const redirectTo = `${origin}/${locale}/auth/callback${qs ? `?${qs}` : ""}`;

    await signInWithOAuthAndRedirect({
      supabase,
      provider: "google",
      redirectTo,
      locale,
      onError: (message) => {
        setAuthError(message);
        setOauthLoading(false);
      },
    });
  }

  const cardMax = companySignup ? "max-w-[640px]" : "max-w-[840px]";
  const postSignupPath = getPostSignupDestination(locale, selectedProfile);
  const loginParams = new URLSearchParams();
  loginParams.set("next", postSignupPath);
  if (selectedProfile) loginParams.set("profile", selectedProfile);
  const loginContinueHref = `/${locale}/auth/login?${loginParams.toString()}`;

  if (needsEmailConfirmation) {
    return (
      <div
        className={`w-full ${cardMax} rounded-[40px] border border-[#E8E8EA] bg-white p-5 shadow-[0_8px_30px_rgba(0,0,0,0.06)] sm:p-10 sm:px-11 md:px-12 md:py-16 ${className ?? ""}`}
      >
        <p className="text-center text-base leading-[150%] text-[#14415F]">
          {t.checkEmail}
        </p>
        {companySignup ? (
          <p className="mt-4 text-center text-sm leading-[150%] text-[#52525B]">
            {t.checkEmailCompanyHint}
          </p>
        ) : null}
        <Link
          href={loginContinueHref}
          className="mt-6 block text-center text-sm font-medium text-[#236EA0] hover:underline"
        >
          {t.signIn}
        </Link>
      </div>
    );
  }

  return (
    <div
      className={`w-full ${cardMax} rounded-[40px] border border-[#E8E8EA] bg-white p-5 shadow-[0_8px_30px_rgba(0,0,0,0.06)] sm:p-10 sm:px-11 md:px-12 md:py-16 ${className ?? ""}`}
    >
      <div className="flex w-full min-w-0 flex-col gap-6">
        <header className="flex flex-col gap-4">
          <p className="text-[12px] font-semibold uppercase leading-[134%] tracking-wide text-[#236EA0]">
            {t.badge}
          </p>
          <h1 className="text-[24px] font-bold leading-[134%] text-[#18181B]">
            {t.title}
          </h1>
          <p className="text-base font-normal leading-[150%] text-[#52525B]">
            {t.subtitle}
          </p>
          {selectedProfile ? (
            <p className="rounded-2xl border border-[#D8E8F4] bg-[#F3F9FD] px-4 py-3 text-sm font-medium leading-[150%] text-[#14415F]">
              {selectedProfile === "company"
                ? locale === "fr"
                  ? "Vous créez un compte entreprise."
                  : "You’re creating a company account."
                : selectedProfile === "student"
                  ? locale === "fr"
                    ? "Vous créez un compte étudiant."
                    : "You’re creating a student account."
                  : selectedProfile === "remobilization"
                    ? locale === "fr"
                      ? "Vous créez un compte talent en remobilisation."
                      : "You’re creating a remobilization talent account."
                    : locale === "fr"
                      ? "Vous créez un compte reconversion."
                      : "You’re creating a career-change account."}
            </p>
          ) : null}
        </header>

        <form className="flex w-full min-w-0 flex-col gap-5" onSubmit={onSubmit}>
          {companySignup ? (
            <>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="signup-email" className={labelClass}>
                  {t.email}
                </label>
                <input
                  id="signup-email"
                  {...form.register("email")}
                  type="email"
                  autoComplete="email"
                  className={signupFieldClass}
                  placeholder={t.emailPlaceholder}
                />
                {form.formState.errors.email ? (
                  <p className="text-xs text-red-600">
                    {form.formState.errors.email.message}
                  </p>
                ) : null}
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="flex min-w-0 flex-col gap-1.5">
                  <label htmlFor="signup-last" className={labelClass}>
                    {t.lastName}
                  </label>
                  <input
                    id="signup-last"
                    {...form.register("lastName")}
                    type="text"
                    autoComplete="family-name"
                    className={signupFieldClass}
                    placeholder={t.lastNamePh}
                  />
                  {form.formState.errors.lastName ? (
                    <p className="text-xs text-red-600">
                      {form.formState.errors.lastName.message}
                    </p>
                  ) : null}
                </div>
                <div className="flex min-w-0 flex-col gap-1.5">
                  <label htmlFor="signup-first" className={labelClass}>
                    {t.firstName}
                  </label>
                  <input
                    id="signup-first"
                    {...form.register("firstName")}
                    type="text"
                    autoComplete="given-name"
                    className={signupFieldClass}
                    placeholder={t.firstNamePh}
                  />
                  {form.formState.errors.firstName ? (
                    <p className="text-xs text-red-600">
                      {form.formState.errors.firstName.message}
                    </p>
                  ) : null}
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="flex min-w-0 flex-col gap-1.5">
                  <label htmlFor="signup-last" className={labelClass}>
                    {t.lastName}
                  </label>
                  <input
                    id="signup-last"
                    {...form.register("lastName")}
                    type="text"
                    autoComplete="family-name"
                    className={signupFieldClass}
                    placeholder={t.lastNamePh}
                  />
                  {form.formState.errors.lastName ? (
                    <p className="text-xs text-red-600">
                      {form.formState.errors.lastName.message}
                    </p>
                  ) : null}
                </div>
                <div className="flex min-w-0 flex-col gap-1.5">
                  <label htmlFor="signup-first" className={labelClass}>
                    {t.firstName}
                  </label>
                  <input
                    id="signup-first"
                    {...form.register("firstName")}
                    type="text"
                    autoComplete="given-name"
                    className={signupFieldClass}
                    placeholder={t.firstNamePh}
                  />
                  {form.formState.errors.firstName ? (
                    <p className="text-xs text-red-600">
                      {form.formState.errors.firstName.message}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="signup-email" className={labelClass}>
                  {t.email}
                </label>
                <input
                  id="signup-email"
                  {...form.register("email")}
                  type="email"
                  autoComplete="email"
                  className={signupFieldClass}
                  placeholder={t.emailPlaceholder}
                />
                {form.formState.errors.email ? (
                  <p className="text-xs text-red-600">
                    {form.formState.errors.email.message}
                  </p>
                ) : null}
              </div>
            </>
          )}

          <div className="flex flex-col gap-1.5">
            <label htmlFor="signup-password" className={labelClass}>
              {t.password}
            </label>
            <input
              id="signup-password"
              {...form.register("password")}
              type="password"
              autoComplete="new-password"
              className={signupFieldClass}
              placeholder={t.passwordPlaceholder}
            />
            {form.formState.errors.password ? (
              <p className="text-xs text-red-600">
                {form.formState.errors.password.message}
              </p>
            ) : null}
          </div>

          {authError ? (
            <p className="text-sm text-red-600">{authError}</p>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className={signupPrimaryButtonClass}
          >
            <span className="pointer-events-none select-none">
              {submitting ? "…" : t.submit}
            </span>
          </button>

          <div className="flex items-center gap-3 py-1">
            <div className="h-px min-w-0 flex-1 bg-[#E2E8F0]" />
            <span className="shrink-0 text-xs text-[#71717A]">
              {t.separator}
            </span>
            <div className="h-px min-w-0 flex-1 bg-[#E2E8F0]" />
          </div>
          <button
            type="button"
            disabled={oauthLoading || !SHOW_GOOGLE_AUTH}
            onClick={onGoogle}
            title={
              !SHOW_GOOGLE_AUTH
                ? locale === "fr"
                  ? "Connexion Google à activer dans Supabase"
                  : "Enable Google in Supabase to use this"
                : undefined
            }
            className={signupGoogleButtonClass}
          >
            {!oauthLoading ? (
              <Image
                src="/assets/auth/icons/googleicon.svg"
                alt=""
                width={24}
                height={24}
                className="shrink-0 opacity-100"
              />
            ) : null}
            <span className="truncate">
              {oauthLoading ? "…" : t.google}
            </span>
          </button>
        </form>

        <p className="text-center text-base font-normal leading-[150%] text-[#14415F]">
          {t.hasAccount}{" "}
          <Link
            href={loginContinueHref}
            className="text-sm font-medium text-[#236EA0] hover:underline"
          >
            {t.signIn}
          </Link>
        </p>
      </div>
    </div>
  );
}
