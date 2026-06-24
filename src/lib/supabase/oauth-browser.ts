import type { SupabaseClient } from "@supabase/supabase-js";

/** Map Supabase / authorize-endpoint errors to UI-friendly copy. */
export function formatOAuthStartError(message: string, locale: "fr" | "en" = "fr"): string {
  const lower = message.toLowerCase();
  if (
    lower.includes("provider is not enabled") ||
    lower.includes("unsupported provider")
  ) {
    return locale === "fr"
      ? "La connexion Google n'est pas activée sur ce projet Supabase (Authentication → Providers → Google)."
      : "Google sign-in is not enabled on this Supabase project (Authentication → Providers → Google).";
  }
  return message;
}

type OAuthOptions = {
  supabase: SupabaseClient;
  provider: "google";
  /**
   * Full callback URL (origin + `/${locale}/auth/callback` + optional query).
   * Must be listed under Supabase → URL Configuration → Redirect URLs.
   */
  redirectTo: string;
  locale?: "fr" | "en";
  /**
   * Called if `signInWithOAuth` returns an error (e.g. provider disabled in project).
   */
  onError: (message: string) => void;
};

/**
 * Browser OAuth: Supabase returns `data.url` for the provider consent screen; we must
 * navigate there (see JS reference: signInWithOAuth).
 */
export async function signInWithOAuthAndRedirect({
  supabase,
  provider,
  redirectTo,
  locale = "fr",
  onError,
}: OAuthOptions): Promise<void> {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo,
    },
  });

  if (error) {
    onError(formatOAuthStartError(error.message, locale));
    return;
  }

  if (data.url) {
    window.location.assign(data.url);
    return;
  }

  onError(
    formatOAuthStartError(
      "Could not start OAuth (no redirect URL). Check Supabase Google provider.",
      locale,
    ),
  );
}
