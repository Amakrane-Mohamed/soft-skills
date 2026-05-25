"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { isSafeRelativeNextPath } from "@/lib/auth/safe-redirect";
import {
  getPostSignupDestination,
  parseSignupProfileQuery,
  resolveEffectiveOnboardingProfile,
  roleForProfile,
} from "@/lib/onboarding/post-signup";

type Locale = "fr" | "en";

const copy: Record<Locale, { loading: string; error: string }> = {
  fr: {
    loading: "Connexion en cours…",
    error: "Impossible de finaliser la connexion. Retour à la page de connexion…",
  },
  en: {
    loading: "Signing you in…",
    error: "Could not complete sign-in. Redirecting to login…",
  },
};

/**
 * Fallback when the server receives no `code` (e.g. some clients only expose tokens in the hash).
 * Tries `exchangeCodeForSession` with the full URL so PKCE / recovery still works in the browser.
 */
export function AuthCallbackClient({ locale }: { locale: Locale }) {
  const router = useRouter();
  const t = copy[locale];
  const [hint, setHint] = useState(t.loading);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      const supabase = createSupabaseBrowserClient();
      const href = window.location.href;

      const { error: exchangeErr } =
        await supabase.auth.exchangeCodeForSession(href);

      if (cancelled) return;

      if (exchangeErr) {
        setHint(t.error);
        router.replace(`/${locale}/auth/login?auth_error=session`);
        return;
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();

      const params = new URLSearchParams(window.location.search);
      const profileFromQuery = parseSignupProfileQuery(params.get("profile"));

      const effective = resolveEffectiveOnboardingProfile(
        user,
        profileFromQuery,
      );

      if (effective !== null) {
        const meta = user?.user_metadata ?? {};
        const r = roleForProfile(effective);
        if (
          meta.onboarding_profile !== effective ||
          meta.role !== r
        ) {
          await supabase.auth.updateUser({
            data: {
              onboarding_profile: effective,
              role: r,
            },
          });
        }
      }

      const nextParam = params.get("next");
      let safeNext: string | undefined;
      if (nextParam) {
        try {
          const decoded = decodeURIComponent(nextParam);
          if (isSafeRelativeNextPath(locale, decoded)) safeNext = decoded;
        } catch {
          /* ignore */
        }
      }

      const dest = safeNext ?? getPostSignupDestination(locale, effective);
      router.replace(dest);
      router.refresh();
    })();

    return () => {
      cancelled = true;
    };
  }, [locale, router, t.error, t.loading]);

  return (
    <div className="flex min-h-[50vh] w-full max-w-md flex-col items-center justify-center px-6">
      <p className="text-center text-sm text-slate-600">{hint}</p>
    </div>
  );
}
