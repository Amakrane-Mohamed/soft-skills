"use client";

import Link from "next/link";
import { startTransition, useEffect, useState } from "react";

type Locale = "fr" | "en";

const copy: Record<
  Locale,
  { title: string; hint: string; login: string; generic: string }
> = {
  fr: {
    title: "Lien de confirmation invalide ou expiré",
    hint: "Les liens envoyés par e-mail ne sont valables qu’un temps limité et ne fonctionnent qu’une fois. Demandez un nouveau mail depuis la page de connexion, ou inscrivez-vous à nouveau.",
    login: "Se connecter",
    generic: "Une erreur s’est produite lors de la confirmation. Réessayez depuis la page de connexion.",
  },
  en: {
    title: "Confirmation link invalid or expired",
    hint: "Email links only work for a limited time and can only be used once. Request a new email from the login page, or sign up again.",
    login: "Sign in",
    generic: "Something went wrong confirming your account. Try again from the login page.",
  },
};

type AuthHashHandlerProps = {
  locale: Locale;
};

/**
 * Supabase puts OAuth / magic-link / email-confirm errors in the URL **hash**
 * (e.g. #error=...&error_code=otp_expired). The server never sees this — handle it on the client.
 */
export function AuthHashHandler({ locale }: AuthHashHandlerProps) {
  const t = copy[locale];
  const [message, setMessage] = useState<{
    title: string;
    body: string;
  } | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const strings = copy[locale];
    const raw = window.location.hash.replace(/^#/, "");
    if (!raw) return;

    const params = new URLSearchParams(raw);
    const err = params.get("error");
    const code = params.get("error_code");
    const desc = params.get("error_description");

    if (err || code) {
      const isOtp =
        code === "otp_expired" ||
        (desc ?? "").toLowerCase().includes("expired") ||
        (desc ?? "").toLowerCase().includes("invalid");
      startTransition(() => {
        setMessage({
          title: strings.title,
          body: isOtp
            ? strings.hint
            : `${strings.generic}${desc ? ` (${decodeURIComponent(desc.replace(/\+/g, " "))})` : ""}`,
        });
      });
    }

    const path = window.location.pathname + window.location.search;
    window.history.replaceState(null, "", path);
  }, [locale]);

  if (!message) return null;

  return (
    <div
      className="border-b border-amber-200 bg-amber-50 px-4 py-3 text-amber-950"
      role="alert"
    >
      <div className="mx-auto flex max-w-2xl flex-col gap-2 text-sm sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div>
          <p className="font-semibold">{message.title}</p>
          <p className="mt-1 text-amber-900/90">{message.body}</p>
        </div>
        <Link
          href={`/${locale}/auth/login`}
          className="shrink-0 font-medium text-[#14415F] underline underline-offset-2 hover:text-[#0f3550]"
        >
          {t.login}
        </Link>
      </div>
    </div>
  );
}
