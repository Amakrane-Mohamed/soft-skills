import type { SupabaseClient } from "@supabase/supabase-js";

type OAuthOptions = {
  supabase: SupabaseClient;
  provider: "google";
  /**
   * Full callback URL (origin + `/${locale}/auth/callback` + optional query).
   * Must be listed under Supabase → URL Configuration → Redirect URLs.
   */
  redirectTo: string;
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
  onError,
}: OAuthOptions): Promise<void> {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo,
    },
  });

  if (error) {
    onError(error.message);
    return;
  }

  if (data.url) {
    window.location.assign(data.url);
    return;
  }

  onError("Could not start OAuth (no redirect URL). Check Supabase Google provider.");
}
