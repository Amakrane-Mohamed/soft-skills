"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { authFieldClass } from "@/lib/auth-ui";
import { SHOW_GOOGLE_AUTH } from "@/lib/auth-features";
import { loginSchema, type LoginInput } from "@/lib/schemas/auth";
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
  },
};

type LoginFormProps = {
  locale: Locale;
  /** Server-validated relative path (e.g. /fr/onboarding/profile) */
  nextPath?: string;
  className?: string;
};

export function LoginForm({ locale, nextPath, className }: LoginFormProps) {
  const t = copy[locale];
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: true,
    },
    mode: "onSubmit",
    reValidateMode: "onSubmit",
  });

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

    router.push(nextPath ?? `/${locale}/onboarding/profile`);
    router.refresh();
  });

  async function onGoogle() {
    setOauthLoading(true);
    setAuthError(null);
    const redirectTo = `${window.location.origin}/${locale}/auth/callback`;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo,
      },
    });

    if (error) {
      setAuthError(error.message);
      setOauthLoading(false);
    }
  }

  return (
    <div
      className={`box-border flex min-h-[660px] w-[640px] max-w-full flex-col rounded-3xl border border-[#E2E8F0] bg-white p-10 shadow-sm ${className ?? ""}`}
    >
      <div className="flex w-full max-w-[560px] flex-col gap-6">
        <header className="flex flex-col gap-6">
          <p className="text-[12px] font-semibold uppercase leading-[134%] tracking-normal text-[#236EA0]">
            {t.badge}
          </p>
          <div className="flex flex-col gap-6">
            <h1 className="text-[24px] font-bold leading-[134%] tracking-normal text-[#14415F]">
              {t.title}
            </h1>
            <p className="text-base font-normal leading-[150%] tracking-normal text-[#14415F]">
              {t.subtitle}
            </p>
          </div>
        </header>

        <form className="flex flex-col gap-6" onSubmit={onSubmit}>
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
              className={authFieldClass}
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
            <input
              id="login-password"
              {...form.register("password")}
              type="password"
              autoComplete="current-password"
              className={authFieldClass}
              placeholder="••••••••••••"
            />
            {form.formState.errors.password ? (
              <p className="text-xs text-red-600">
                {form.formState.errors.password.message}
              </p>
            ) : null}
          </div>

          <div className="flex items-center justify-between gap-2">
            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium leading-5 text-[#18181B]">
              <input
                type="checkbox"
                className="size-4 rounded border-[#E2E8F0] text-[#14415F] focus:ring-[#14415F]"
                {...form.register("rememberMe")}
              />
              {t.remember}
            </label>
            <button
              type="button"
              className="text-sm font-medium leading-5 text-[#18181B] hover:text-[#236EA0]"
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
            className="box-border inline-flex h-[52px] w-[560px] max-w-full shrink-0 select-none items-center justify-center rounded-3xl bg-[#14415F] px-4 py-[14px] text-sm font-semibold text-white antialiased transition hover:bg-[#0f3550] focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40 disabled:opacity-60"
          >
            <span className="pointer-events-none select-none text-white">
              {submitting ? "…" : t.submit}
            </span>
          </button>

          {SHOW_GOOGLE_AUTH ? (
            <>
              <div className="flex items-center gap-3">
                <div className="h-px min-w-0 flex-1 bg-[#E2E8F0]" />
                <span className="shrink-0 text-xs text-[#71717A]">
                  {t.separator}
                </span>
                <div className="h-px min-w-0 flex-1 bg-[#E2E8F0]" />
              </div>

              <button
                type="button"
                disabled={oauthLoading}
                onClick={onGoogle}
                className="box-border inline-flex h-[56px] w-[560px] max-w-full shrink-0 items-center justify-center gap-2 rounded-full border border-[#E2E8F0] bg-white px-6 py-4 text-sm font-medium text-[#0A0348] transition hover:bg-[#F8FAFC] disabled:cursor-wait disabled:border-[#E2E8F0] disabled:bg-white"
              >
                {!oauthLoading ? (
                  <span className="inline-flex shrink-0 items-center opacity-100">
                    <Image
                      src="/assets/auth/icons/googleicon.svg"
                      alt=""
                      width={24}
                      height={24}
                      className="opacity-100"
                    />
                  </span>
                ) : null}
                <span className="truncate">{oauthLoading ? "…" : t.google}</span>
              </button>
            </>
          ) : null}
        </form>

        <p className="text-center text-base font-normal leading-[150%] text-[#14415F]">
          {t.noAccount}{" "}
          <Link
            href={`/${locale}/auth/signup`}
            className="text-sm font-medium leading-5 text-[#236EA0] hover:underline"
          >
            {t.signUp}
          </Link>
        </p>
      </div>
    </div>
  );
}
