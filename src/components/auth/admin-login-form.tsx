"use client";

import { forwardRef, useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginInput } from "@/lib/schemas/auth";

/** Admin login — Figma field specs (469×44, #F8FAFC / #DEDEE0). */
const adminFieldClass =
  "box-border h-[44px] w-full max-w-[469px] rounded-lg border border-[#DEDEE0] bg-[#F8FAFC] px-3 py-3 text-sm font-normal leading-5 tracking-normal text-[#18181B] outline-none transition placeholder:font-normal placeholder:text-[#71717A] focus:border-[#14415F] focus:ring-1 focus:ring-[#14415F]";

/** One masked character: 6×6px, 8px corner radius (Figma). */
const adminPasswordDotClass =
  "inline-block h-[6px] w-[6px] shrink-0 rounded-[8px] bg-[#71717A]";

const adminPasswordShellClass =
  "box-border flex min-h-[44px] w-full max-w-[469px] cursor-text items-center rounded-lg border border-[#DEDEE0] bg-[#F8FAFC] px-3 py-3 outline-none transition focus-visible:border-[#14415F] focus-visible:ring-1 focus-visible:ring-[#14415F]";

type AdminPasswordDotsFieldProps = {
  id: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
};

const AdminPasswordDotsField = forwardRef<HTMLDivElement, AdminPasswordDotsFieldProps>(
  function AdminPasswordDotsField(
    { id, name, value, onChange, onBlur, "aria-invalid": ariaInvalid, "aria-describedby": ariaDescribedBy },
    ref,
  ) {
    const [focused, setFocused] = useState(false);

    const onKeyDown = useCallback(
      (e: React.KeyboardEvent<HTMLDivElement>) => {
        if (e.key === "Backspace") {
          e.preventDefault();
          onChange(value.slice(0, -1));
          return;
        }
        if (e.key === "Enter") return;
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
          onChange(value + e.key);
          e.preventDefault();
        }
      },
      [onChange, value],
    );

    const onPaste = useCallback(
      (e: React.ClipboardEvent<HTMLDivElement>) => {
        const text = e.clipboardData.getData("text");
        if (text) {
          e.preventDefault();
          onChange(value + text);
        }
      },
      [onChange, value],
    );

    const showValueDots = value.length > 0;
    const showPlaceholderDots = value.length === 0 && !focused;
    const showCaret = value.length === 0 && focused;

    return (
      <div
        ref={ref}
        id={id}
        role="textbox"
        tabIndex={0}
        aria-multiline={false}
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedBy}
        data-field={name}
        className={adminPasswordShellClass}
        onKeyDown={onKeyDown}
        onPaste={onPaste}
        onFocus={() => setFocused(true)}
        onBlur={() => {
          setFocused(false);
          onBlur();
        }}
      >
        <div className="flex min-h-[20px] flex-wrap items-center gap-[3px]">
          {showValueDots
            ? Array.from({ length: value.length }, (_, i) => (
                <span key={i} className={adminPasswordDotClass} aria-hidden />
              ))
            : null}
          {showPlaceholderDots
            ? Array.from({ length: 12 }, (_, i) => (
                <span
                  key={`ph-${i}`}
                  className="inline-block h-[6px] w-[6px] shrink-0 rounded-[8px] bg-[#DEDEE0]"
                  aria-hidden
                />
              ))
            : null}
          {showCaret ? (
            <span
              className="inline-block h-4 w-px shrink-0 animate-pulse bg-[#14415F]"
              aria-hidden
            />
          ) : null}
        </div>
      </div>
    );
  },
);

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
    invalidCredentials: string;
  }
> = {
  fr: {
    badge: "Connexion",
    title: "Popskills Admin",
    subtitle: "Entrez vos identifiants pour accéder à votre espace.",
    email: "Email",
    emailPlaceholder: "votre@email.com",
    password: "Mot de passe",
    remember: "Se souvenir de moi",
    forgot: "Mot de passe oublié ?",
    submit: "Se connecter",
    invalidCredentials: "Email ou mot de passe invalide.",
  },
  en: {
    badge: "Login",
    title: "Popskills Admin",
    subtitle: "Enter your credentials to access your space.",
    email: "Email",
    emailPlaceholder: "your@email.com",
    password: "Password",
    remember: "Remember me",
    forgot: "Forgot password?",
    submit: "Sign in",
    invalidCredentials: "Invalid email or password.",
  },
};

type AdminLoginFormProps = {
  locale: Locale;
  nextPath?: string;
  className?: string;
};

export function AdminLoginForm({
  locale,
  nextPath,
  className,
}: AdminLoginFormProps) {
  const t = copy[locale];
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const defaultNext = useMemo(
    () => nextPath ?? `/${locale}/parcours/admin`,
    [locale, nextPath],
  );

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
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: values.email,
        password: values.password,
        rememberMe: values.rememberMe,
        locale,
        next: defaultNext,
      }),
    });
    setSubmitting(false);

    if (!res.ok) {
      setAuthError(t.invalidCredentials);
      return;
    }

    const data = (await res.json()) as { next?: string };
    router.push(data.next ?? defaultNext);
    router.refresh();
  });

  return (
    <div
      className={`box-border flex w-full max-w-[549px] min-h-0 flex-col gap-6 rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:min-h-[476px] sm:p-10 ${className ?? ""}`}
    >
      <header className="flex w-full max-w-[469px] flex-col gap-6">
        <p className="text-[12px] font-semibold uppercase leading-[134%] tracking-normal text-[#14415F]">
          {t.badge}
        </p>
        <h1 className="text-[24px] font-bold leading-[134%] tracking-normal text-[#14415F]">
          {t.title}
        </h1>
        <p className="text-sm font-normal leading-5 tracking-normal text-[#71717A]">
          {t.subtitle}
        </p>
      </header>

      <form
        className="flex w-full max-w-[469px] flex-col gap-6"
        onSubmit={onSubmit}
      >
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="admin-login-email"
            className="text-sm font-medium leading-[143%] text-[#18181B]"
          >
            {t.email}
          </label>
          <input
            id="admin-login-email"
            {...form.register("email")}
            type="email"
            autoComplete="email"
            className={adminFieldClass}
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
            htmlFor="admin-login-password"
            className="text-sm font-medium leading-[143%] text-[#18181B]"
          >
            {t.password}
          </label>
          <Controller
            name="password"
            control={form.control}
            render={({ field, fieldState }) => (
              <AdminPasswordDotsField
                id="admin-login-password"
                ref={field.ref}
                name={field.name}
                value={field.value ?? ""}
                onChange={field.onChange}
                onBlur={field.onBlur}
                aria-invalid={fieldState.invalid}
                aria-describedby={
                  fieldState.error ? "admin-login-password-err" : undefined
                }
              />
            )}
          />
          {form.formState.errors.password ? (
            <p
              id="admin-login-password-err"
              className="text-xs text-red-600"
            >
              {form.formState.errors.password.message}
            </p>
          ) : null}
        </div>

        <div className="flex items-center justify-between gap-2">
          <label className="flex cursor-pointer items-center gap-2 text-sm font-medium leading-[143%] text-[#18181B]">
            <input
              type="checkbox"
              className="size-4 rounded border-[#DEDEE0] text-[#14415F] focus:ring-[#14415F]"
              {...form.register("rememberMe")}
            />
            {t.remember}
          </label>
          <button
            type="button"
            className="text-sm font-medium leading-[143%] text-[#18181B] hover:text-[#14415F]"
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
          className="box-border inline-flex h-[52px] w-full max-w-[469px] shrink-0 select-none items-center justify-center gap-2 rounded-full bg-[#14415F] px-4 py-[14px] text-sm font-semibold text-white antialiased transition hover:bg-[#0f3550] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#14415F]/40 disabled:opacity-60"
        >
          <span className="pointer-events-none select-none text-white">
            {submitting ? "…" : t.submit}
          </span>
        </button>
      </form>
    </div>
  );
}
