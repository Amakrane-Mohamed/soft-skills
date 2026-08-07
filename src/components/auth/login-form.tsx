"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { SHOW_GOOGLE_AUTH } from "@/lib/auth-features";
import { signInWithOAuthAndRedirect } from "@/lib/supabase/oauth-browser";
import { loginSchema, type LoginInput } from "@/lib/schemas/auth";
import { getPostLoginDestination } from "@/lib/onboarding/post-signup";
import Link from "next/link";

type Locale = "fr" | "en";

const copy: Record<
  Locale,
  {
    badge: string;
    title: string;
    subtitle: string;
    email: string;
    emailPlaceholder: string;
    password: string;
    remember: string;
    forgot: string;
    submit: string;
    separator: string;
    google: string;
    noAccount: string;
    signUp: string;
    invalidCredentials: string;
    oauthSessionError: string;
  }
> = {
  fr: {
    badge: "Connexion",
    title: "Bon retour parmi nous",
    subtitle:
      "Entrez vos identifiants pour accéder à votre espace.",
    email: "Email",
    emailPlaceholder: "votre@email.com",
    password: "Mot de passe",
    remember: "Se souvenir de moi",
    forgot: "Mot de passe oublié ?",
    submit: "Se connecter",
    separator: "ou",
    google: "Continuer avec Google",
    noAccount: "Pas encore de compte ?",
    signUp: "Créer un compte",
    invalidCredentials: "Email ou mot de passe invalide.",
    oauthSessionError:
      "La connexion Google a échoué. Vérifiez la configuration Supabase (Providers → Google, Redirect URLs) puis réessayez.",
  },
  en: {
    badge: "Login",
    title: "Welcome back",
    subtitle: "Enter your credentials to access your space.",
    email: "Email",
    emailPlaceholder: "your@email.com",
    password: "Password",
    remember: "Remember me",
    forgot: "Forgot password?",
    submit: "Sign in",
    separator: "or",
    google: "Continue with Google",
    noAccount: "No account yet?",
    signUp: "Create an account",
    invalidCredentials: "Invalid email or password.",
    oauthSessionError:
      "Google sign-in failed. Check Supabase settings (Providers → Google, Redirect URLs) and try again.",
  },
};

/** Figma — fields 469×44, #F8FAFC / #DEDEE0; card 549×660, rounded-3xl, p-10, gap 24px */
const FIELD_CLASS =
  "box-border h-[44px] w-full max-w-[469px] rounded-lg border border-[#DEDEE0] bg-[#F8FAFC] px-3 py-3 text-sm font-normal leading-5 text-[#18181B] outline-none transition placeholder:text-[#71717A] focus:border-[#14415F] focus:ring-1 focus:ring-[#14415F]";

/** Password shell — inner input transparent so 6×6 placeholder dots (Figma) can sit behind */
const PASSWORD_FIELD_SHELL =
  "relative box-border flex h-[44px] w-full max-w-[469px] items-center rounded-lg border border-[#DEDEE0] bg-[#F8FAFC] px-3 transition focus-within:border-[#14415F] focus-within:ring-1 focus-within:ring-[#14415F]";

const PASSWORD_INPUT_CLASS =
  "relative z-10 h-full w-full min-w-0 border-0 bg-transparent py-3 text-sm font-normal leading-5 text-[#18181B] outline-none ring-0 focus:ring-0";

const PASSWORD_PLACEHOLDER_DOTS = 12;

type LoginFormProps = {
  locale: Locale;
  /** Server-validated relative path (e.g. /fr/onboarding/profile) */
  nextPath?: string;
  /** Optional `?profile=` from rejoindre/signup so “Créer un compte” keeps context */
  profileHint?: string;
  /** Set when OAuth callback could not create a session (`?auth_error=session`). */
  oauthSessionError?: boolean;
  className?: string;
};

export function LoginForm({
  locale,
  nextPath,
  profileHint,
  oauthSessionError,
  className,
}: LoginFormProps) {
  const t = copy[locale];
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(
    oauthSessionError ? t.oauthSessionError : null,
  );
  const [passwordFocused, setPasswordFocused] = useState(false);

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
    mode: "onSubmit",
    reValidateMode: "onSubmit",
  });

  const passwordValue = form.watch("password");
  const passwordRegister = form.register("password");

  const onSubmit = form.handleSubmit(async (values) => {
    setSubmitting(true);
    setAuthError(null);
    const { error } = await supabase.auth.signInWithPassword({
      email: values.email,
      password: values.password,
    });
    setSubmitting(false);

    if (error) {
      setAuthError(t.invalidCredentials);
      return;
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();
    const dest = nextPath ?? getPostLoginDestination(locale, user);
    router.push(dest);
    router.refresh();
  });

  async function onGoogle() {
    setOauthLoading(true);
    setAuthError(null);
    const params = new URLSearchParams();
    if (nextPath) {
      params.set("next", nextPath);
    }
    const query = params.toString();
    const redirectTo = `${window.location.origin}/${locale}/auth/callback${query ? `?${query}` : ""}`;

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

  return (
    <div
      className={`box-border flex w-full max-w-[549px] min-h-0 flex-col rounded-3xl border border-[#E2E2E2] bg-white p-5 shadow-sm sm:min-h-[660px] sm:p-10 ${className ?? ""}`}
    >
      <div className="flex w-full flex-col gap-6">
        <header className="flex max-w-[469px] flex-col gap-2">
          <p className="text-xs font-semibold uppercase leading-[134%] text-[#236EA0]">
            {t.badge}
          </p>
          <h1 className="text-2xl font-bold leading-[134%] text-[#14415F]">
            {t.title}
          </h1>
          <p className="text-base font-normal leading-[150%] text-[#18181B]">
            {t.subtitle}
          </p>
        </header>

        <form className="flex max-w-[469px] flex-col gap-6" onSubmit={onSubmit}>
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="login-email"
              className="text-sm font-medium leading-[143%] text-[#18181B]"
            >
              {t.email}
            </label>
            <input
              id="login-email"
              {...form.register("email")}
              type="email"
              autoComplete="email"
              className={FIELD_CLASS}
              placeholder={t.emailPlaceholder}
            />
            {form.formState.errors.email ? (
              <p className="text-xs text-red-600">
                {form.formState.errors.email.message}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="login-password"
              className="text-sm font-medium leading-[143%] text-[#18181B]"
            >
              {t.password}
            </label>
            <div className={PASSWORD_FIELD_SHELL}>
              <input
                id="login-password"
                {...passwordRegister}
                type="password"
                autoComplete="current-password"
                placeholder=""
                className={PASSWORD_INPUT_CLASS}
                onFocus={() => setPasswordFocused(true)}
                onBlur={(e) => {
                  setPasswordFocused(false);
                  void passwordRegister.onBlur(e);
                }}
              />
              {passwordValue === "" && !passwordFocused ? (
                <span
                  aria-hidden
                  className="pointer-events-none absolute left-3 top-1/2 z-0 flex -translate-y-1/2 gap-[6px]"
                >
                  {Array.from({ length: PASSWORD_PLACEHOLDER_DOTS }, (_, i) => (
                    <span
                      key={i}
                      className="h-[6px] w-[6px] shrink-0 rounded-[8px] bg-[#71717A]"
                    />
                  ))}
                </span>
              ) : null}
            </div>
            {form.formState.errors.password ? (
              <p className="text-xs text-red-600">
                {form.formState.errors.password.message}
              </p>
            ) : null}
          </div>

          <div className="flex items-center justify-between gap-3">
            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium leading-[143%] text-[#18181B]">
              <input
                type="checkbox"
                className="size-4 shrink-0 rounded border border-[#DEDEE0] accent-[#14415F] focus:ring-2 focus:ring-[#14415F]/30"
                {...form.register("rememberMe")}
              />
              {t.remember}
            </label>
            <button
              type="button"
              className="shrink-0 text-sm font-medium leading-[143%] text-[#236EA0] hover:underline"
            >
              {t.forgot}
            </button>
          </div>

          {authError ? (
            <p className="text-sm text-red-600">{authError}</p>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-[52px] w-full max-w-[469px] items-center justify-center gap-2 rounded-3xl bg-[#14415F] px-4 py-[14px] text-sm font-semibold text-white transition hover:bg-[#0f3550] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#14415F]/40 disabled:opacity-60"
          >
            {submitting ? "…" : t.submit}
          </button>

          <div className="flex w-full max-w-[469px] items-center gap-2">
            <div className="h-px min-w-0 flex-1 bg-[#E2E2E2]" />
            <span className="shrink-0 bg-white px-2 text-sm font-medium leading-[143%] text-[#71717A]">
              {t.separator}
            </span>
            <div className="h-px min-w-0 flex-1 bg-[#E2E2E2]" />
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
            className="inline-flex h-14 w-full max-w-[469px] items-center justify-center gap-2 rounded-full border border-[#E2E2E2] bg-white py-4 pl-6 pr-6 text-base font-medium leading-6 text-[#0A0348] transition hover:bg-[#FAFAFA] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {!oauthLoading ? (
              <Image
                src="/assets/auth/icons/googleicon.svg"
                alt=""
                width={24}
                height={24}
                className="shrink-0"
              />
            ) : null}
            <span className="truncate">{oauthLoading ? "…" : t.google}</span>
          </button>
        </form>

        <p className="max-w-[469px] text-center text-sm font-medium leading-5 text-[#18181B]">
          {t.noAccount}{" "}
          <Link
            href={
              profileHint
                ? `/${locale}/auth/signup?profile=${encodeURIComponent(profileHint)}`
                : `/${locale}/auth/signup`
            }
            className="text-[#236EA0] hover:underline"
          >
            {t.signUp}
          </Link>
        </p>
      </div>
    </div>
  );
}
